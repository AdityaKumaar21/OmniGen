use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::Json,
};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    auth::AuthUser,
    models::{ApiError, CreateOrder, Order, OrderItemDetail, OrderWithItems, Product},
};

pub async fn create_order(
    State(pool): State<PgPool>,
    Json(body): Json<CreateOrder>,
) -> Result<(StatusCode, Json<OrderWithItems>), (StatusCode, Json<ApiError>)> {
    if body.items.is_empty() {
        return Err((StatusCode::BAD_REQUEST, Json(ApiError::new("Order must have at least one item"))));
    }

    let mut total = 0.0f64;
    let mut resolved_items: Vec<(String, String, i64, f64)> = vec![];

    for item in &body.items {
        let product = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
            .bind(&item.product_id)
            .fetch_optional(&pool)
            .await
            .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?
            .ok_or_else(|| (StatusCode::NOT_FOUND, Json(ApiError::new(format!("Product {} not found", item.product_id)))))?;

        if product.stock < item.quantity {
            return Err((
                StatusCode::BAD_REQUEST,
                Json(ApiError::new(format!("Insufficient stock for '{}'", product.name))),
            ));
        }

        total += product.price * item.quantity as f64;
        resolved_items.push((product.id, product.name, item.quantity, product.price));
    }

    let order_id = Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();

    sqlx::query(
        "INSERT INTO orders (id, customer_name, customer_email, customer_address, total, status, created_at) VALUES ($1, $2, $3, $4, $5, 'pending', $6)",
    )
    .bind(&order_id)
    .bind(&body.customer_name)
    .bind(&body.customer_email)
    .bind(&body.customer_address)
    .bind(total)
    .bind(&now)
    .execute(&pool)
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    let mut item_details = vec![];
    for (product_id, product_name, quantity, unit_price) in &resolved_items {
        let item_id = Uuid::new_v4().to_string();
        sqlx::query(
            "INSERT INTO order_items (id, order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4, $5)",
        )
        .bind(&item_id)
        .bind(&order_id)
        .bind(product_id)
        .bind(quantity)
        .bind(unit_price)
        .execute(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

        sqlx::query("UPDATE products SET stock = stock - $1 WHERE id = $2")
            .bind(quantity)
            .bind(product_id)
            .execute(&pool)
            .await
            .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

        item_details.push(OrderItemDetail {
            id: item_id,
            product_id: product_id.clone(),
            product_name: product_name.clone(),
            quantity: *quantity,
            unit_price: *unit_price,
        });
    }

    let order = sqlx::query_as::<_, Order>("SELECT * FROM orders WHERE id = $1")
        .bind(&order_id)
        .fetch_one(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    Ok((StatusCode::CREATED, Json(OrderWithItems { order, items: item_details })))
}

pub async fn list_orders(
    State(pool): State<PgPool>,
    _auth: AuthUser,
) -> Result<Json<Vec<Order>>, (StatusCode, Json<ApiError>)> {
    sqlx::query_as::<_, Order>("SELECT * FROM orders ORDER BY created_at DESC")
        .fetch_all(&pool)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))
}

pub async fn get_order(
    State(pool): State<PgPool>,
    _auth: AuthUser,
    Path(id): Path<String>,
) -> Result<Json<OrderWithItems>, (StatusCode, Json<ApiError>)> {
    let order = sqlx::query_as::<_, Order>("SELECT * FROM orders WHERE id = $1")
        .bind(&id)
        .fetch_optional(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?
        .ok_or_else(|| (StatusCode::NOT_FOUND, Json(ApiError::new("Order not found"))))?;

    let items = sqlx::query_as::<_, OrderItemDetail>(
        "SELECT oi.id, oi.product_id, p.name as product_name, oi.quantity, oi.unit_price FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = $1",
    )
    .bind(&id)
    .fetch_all(&pool)
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    Ok(Json(OrderWithItems { order, items }))
}

pub async fn update_order_status(
    State(pool): State<PgPool>,
    _auth: AuthUser,
    Path(id): Path<String>,
    Json(body): Json<serde_json::Value>,
) -> Result<Json<Order>, (StatusCode, Json<ApiError>)> {
    let status = body["status"].as_str().ok_or_else(|| {
        (StatusCode::BAD_REQUEST, Json(ApiError::new("status field required")))
    })?;

    sqlx::query("UPDATE orders SET status = $1 WHERE id = $2")
        .bind(status)
        .bind(&id)
        .execute(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    sqlx::query_as::<_, Order>("SELECT * FROM orders WHERE id = $1")
        .bind(&id)
        .fetch_optional(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?
        .ok_or_else(|| (StatusCode::NOT_FOUND, Json(ApiError::new("Order not found"))))
        .map(Json)
}
