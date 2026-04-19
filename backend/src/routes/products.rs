use axum::{
    extract::{Multipart, Path, Query, State},
    http::StatusCode,
    response::Json,
};
use serde::Deserialize;
use sqlx::PgPool;
use std::path::PathBuf;
use uuid::Uuid;

use crate::{
    auth::AuthUser,
    models::{ApiError, CreateProduct, Product, UpdateProduct},
};

#[derive(Deserialize)]
pub struct ProductQuery {
    pub category: Option<String>,
    pub search: Option<String>,
    pub limit: Option<i64>,
    pub offset: Option<i64>,
}

pub async fn list_products(
    State(pool): State<PgPool>,
    Query(params): Query<ProductQuery>,
) -> Result<Json<Vec<Product>>, (StatusCode, Json<ApiError>)> {
    let limit = params.limit.unwrap_or(50);
    let offset = params.offset.unwrap_or(0);

    let products = match (&params.category, &params.search) {
        (Some(cat), Some(search)) => {
            let like = format!("%{}%", search);
            sqlx::query_as::<_, Product>(
                "SELECT * FROM products WHERE category = $1 AND (name ILIKE $2 OR description ILIKE $3) ORDER BY created_at DESC LIMIT $4 OFFSET $5",
            )
            .bind(cat).bind(&like).bind(&like).bind(limit).bind(offset)
            .fetch_all(&pool).await
        }
        (Some(cat), None) => {
            sqlx::query_as::<_, Product>(
                "SELECT * FROM products WHERE category = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",
            )
            .bind(cat).bind(limit).bind(offset)
            .fetch_all(&pool).await
        }
        (None, Some(search)) => {
            let like = format!("%{}%", search);
            sqlx::query_as::<_, Product>(
                "SELECT * FROM products WHERE name ILIKE $1 OR description ILIKE $2 ORDER BY created_at DESC LIMIT $3 OFFSET $4",
            )
            .bind(&like).bind(&like).bind(limit).bind(offset)
            .fetch_all(&pool).await
        }
        (None, None) => {
            sqlx::query_as::<_, Product>(
                "SELECT * FROM products ORDER BY created_at DESC LIMIT $1 OFFSET $2",
            )
            .bind(limit).bind(offset)
            .fetch_all(&pool).await
        }
    };

    products
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))
}

pub async fn get_product(
    State(pool): State<PgPool>,
    Path(id): Path<String>,
) -> Result<Json<Product>, (StatusCode, Json<ApiError>)> {
    sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
        .bind(&id)
        .fetch_optional(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?
        .ok_or_else(|| (StatusCode::NOT_FOUND, Json(ApiError::new("Product not found"))))
        .map(Json)
}

pub async fn create_product(
    State(pool): State<PgPool>,
    _auth: AuthUser,
    Json(body): Json<CreateProduct>,
) -> Result<(StatusCode, Json<Product>), (StatusCode, Json<ApiError>)> {
    let id = Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();

    sqlx::query(
        "INSERT INTO products (id, name, description, price, stock, category, image_url, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
    )
    .bind(&id)
    .bind(&body.name)
    .bind(&body.description)
    .bind(body.price)
    .bind(body.stock)
    .bind(&body.category)
    .bind(&body.image_url)
    .bind(&now)
    .bind(&now)
    .execute(&pool)
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    let product = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
        .bind(&id)
        .fetch_one(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    Ok((StatusCode::CREATED, Json(product)))
}

pub async fn update_product(
    State(pool): State<PgPool>,
    _auth: AuthUser,
    Path(id): Path<String>,
    Json(body): Json<UpdateProduct>,
) -> Result<Json<Product>, (StatusCode, Json<ApiError>)> {
    let existing = sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
        .bind(&id)
        .fetch_optional(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?
        .ok_or_else(|| (StatusCode::NOT_FOUND, Json(ApiError::new("Product not found"))))?;

    let now = chrono::Utc::now().to_rfc3339();
    sqlx::query(
        "UPDATE products SET name=$1, description=$2, price=$3, stock=$4, category=$5, image_url=$6, updated_at=$7 WHERE id=$8",
    )
    .bind(body.name.unwrap_or(existing.name))
    .bind(body.description.unwrap_or(existing.description))
    .bind(body.price.unwrap_or(existing.price))
    .bind(body.stock.unwrap_or(existing.stock))
    .bind(body.category.unwrap_or(existing.category))
    .bind(body.image_url.or(existing.image_url))
    .bind(&now)
    .bind(&id)
    .execute(&pool)
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    sqlx::query_as::<_, Product>("SELECT * FROM products WHERE id = $1")
        .bind(&id)
        .fetch_one(&pool)
        .await
        .map(Json)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))
}

pub async fn delete_product(
    State(pool): State<PgPool>,
    _auth: AuthUser,
    Path(id): Path<String>,
) -> Result<StatusCode, (StatusCode, Json<ApiError>)> {
    let result = sqlx::query("DELETE FROM products WHERE id = $1")
        .bind(&id)
        .execute(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    if result.rows_affected() == 0 {
        return Err((StatusCode::NOT_FOUND, Json(ApiError::new("Product not found"))));
    }

    Ok(StatusCode::NO_CONTENT)
}

pub async fn upload_image(
    _auth: AuthUser,
    mut multipart: Multipart,
) -> Result<Json<serde_json::Value>, (StatusCode, Json<ApiError>)> {
    while let Some(field) = multipart.next_field().await.map_err(|e| {
        (StatusCode::BAD_REQUEST, Json(ApiError::new(e.to_string())))
    })? {
        let file_name = field.file_name().unwrap_or("upload").to_string();
        let ext = PathBuf::from(&file_name)
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("bin")
            .to_string();

        let unique_name = format!("{}.{}", Uuid::new_v4(), ext);
        let path = format!("uploads/{}", unique_name);

        let data = field.bytes().await.map_err(|e| {
            (StatusCode::BAD_REQUEST, Json(ApiError::new(e.to_string())))
        })?;

        tokio::fs::write(&path, &data).await.map_err(|e| {
            (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string())))
        })?;

        let url = format!("/uploads/{}", unique_name);
        return Ok(Json(serde_json::json!({ "url": url })));
    }

    Err((StatusCode::BAD_REQUEST, Json(ApiError::new("No file provided"))))
}

pub async fn list_categories(
    State(pool): State<PgPool>,
) -> Result<Json<Vec<String>>, (StatusCode, Json<ApiError>)> {
    let rows: Vec<(String,)> = sqlx::query_as("SELECT DISTINCT category FROM products ORDER BY category")
        .fetch_all(&pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    Ok(Json(rows.into_iter().map(|(c,)| c).collect()))
}
