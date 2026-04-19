mod auth;
mod models;
mod routes;

use axum::{
    routing::{delete, get, post, put},
    Router,
};
use sqlx::postgres::PgPoolOptions;
use std::env;
use tower_http::{
    cors::{Any, CorsLayer},
    services::ServeDir,
};
use uuid::Uuid;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenv::dotenv().ok();

    let database_url = env::var("DATABASE_URL")
        .expect("DATABASE_URL must be set in .env");
    let port = env::var("PORT").unwrap_or_else(|_| "8080".into());

    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&database_url)
        .await?;

    for stmt in include_str!("../migrations/001_init.sql")
        .split(';')
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        sqlx::query(stmt).execute(&pool).await?;
    }

    seed_admin(&pool).await?;
    seed_products(&pool).await?;

    tokio::fs::create_dir_all("uploads").await?;

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let app = Router::new()
        .route("/api/products", get(routes::products::list_products))
        .route("/api/products/categories", get(routes::products::list_categories))
        .route("/api/products/:id", get(routes::products::get_product))
        .route("/api/orders", post(routes::orders::create_order))
        .route("/api/payments/create-order", post(routes::payments::create_order))
        .route("/api/payments/verify", post(routes::payments::verify_payment))
        .route("/api/auth/register", post(routes::user_auth::register))
        .route("/api/auth/login", post(routes::user_auth::login))
        .route("/api/auth/me", get(routes::user_auth::me))
        .route("/api/admin/login", post(routes::auth::login))
        .route("/api/admin/products", post(routes::products::create_product))
        .route("/api/admin/products/:id", put(routes::products::update_product))
        .route("/api/admin/products/:id", delete(routes::products::delete_product))
        .route("/api/admin/upload", post(routes::products::upload_image))
        .route("/api/admin/orders", get(routes::orders::list_orders))
        .route("/api/admin/orders/:id", get(routes::orders::get_order))
        .route("/api/admin/orders/:id/status", put(routes::orders::update_order_status))
        .nest_service("/uploads", ServeDir::new("uploads"))
        .layer(cors)
        .with_state(pool);

    let addr = format!("0.0.0.0:{}", port);
    println!("Backend running on http://{}", addr);

    let listener = tokio::net::TcpListener::bind(&addr).await?;
    axum::serve(listener, app).await?;

    Ok(())
}

async fn seed_products(pool: &sqlx::PgPool) -> anyhow::Result<()> {
    let count: (i64,) = sqlx::query_as("SELECT COUNT(*) FROM products")
        .fetch_one(pool)
        .await?;

    if count.0 > 0 {
        return Ok(());
    }

    let now = chrono::Utc::now().to_rfc3339();

    let products = vec![
        (Uuid::new_v4().to_string(), "Wireless Noise-Cancelling Headphones", "Premium over-ear headphones with 30-hour battery life, active noise cancellation, and crystal-clear audio. Perfect for work and travel.", 149.99f64, 42i64, "Electronics", Some("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600")),
        (Uuid::new_v4().to_string(), "Mechanical Keyboard", "Compact 75% layout mechanical keyboard with RGB backlighting, tactile brown switches, and aluminium frame. Built for speed and comfort.", 89.99, 28, "Electronics", Some("https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600")),
        (Uuid::new_v4().to_string(), "Minimalist Leather Wallet", "Slim genuine leather bifold wallet. Holds up to 8 cards plus cash. Available in black and tan.", 34.99, 75, "Accessories", Some("https://images.unsplash.com/photo-1627123424574-724758594e93?w=600")),
        (Uuid::new_v4().to_string(), "Stainless Steel Water Bottle", "Vacuum-insulated 32oz bottle keeps drinks cold for 24 hours or hot for 12. BPA-free, leak-proof lid included.", 29.99, 120, "Kitchen", Some("https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600")),
        (Uuid::new_v4().to_string(), "Ultralight Running Shoes", "Breathable mesh upper, cushioned midsole, and grippy outsole designed for long-distance running. Available in multiple colours.", 119.99, 35, "Footwear", Some("https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600")),
        (Uuid::new_v4().to_string(), "Ceramic Pour-Over Coffee Set", "Handcrafted ceramic dripper with matching carafe. Brews 600ml. Includes pack of 50 paper filters.", 54.99, 18, "Kitchen", Some("https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600")),
        (Uuid::new_v4().to_string(), "Canvas Backpack 20L", "Durable waxed canvas backpack with laptop sleeve (fits up to 15\"), multiple pockets, and padded straps. Perfect for daily commute.", 79.99, 50, "Accessories", Some("https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600")),
        (Uuid::new_v4().to_string(), "Desk Lamp with USB Charging", "Adjustable LED desk lamp with 5 brightness levels, colour temperature control, and built-in USB-A + USB-C ports.", 44.99, 33, "Electronics", Some("https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600")),
        (Uuid::new_v4().to_string(), "Yoga Mat Pro", "6mm thick non-slip yoga mat with alignment lines. Made from eco-friendly natural rubber. Includes carry strap.", 59.99, 60, "Fitness", Some("https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600")),
        (Uuid::new_v4().to_string(), "Hardcover Notebook A5", "200-page dotted grid notebook with lay-flat binding, ribbon bookmark, and elastic closure. Acid-free 120gsm paper.", 18.99, 200, "Stationery", Some("https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600")),
        (Uuid::new_v4().to_string(), "Wireless Charging Pad", "10W fast wireless charger compatible with all Qi-enabled devices. Slim design with LED indicator. Cable included.", 24.99, 88, "Electronics", Some("https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600")),
        (Uuid::new_v4().to_string(), "Merino Wool Crew Neck Sweater", "100% merino wool sweater. Naturally temperature-regulating, odour-resistant, and machine washable. Classic fit.", 99.99, 40, "Clothing", Some("https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600")),
    ];

    for (id, name, description, price, stock, category, image_url) in &products {
        sqlx::query(
            "INSERT INTO products (id, name, description, price, stock, category, image_url, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
        )
        .bind(id)
        .bind(name)
        .bind(description)
        .bind(price)
        .bind(stock)
        .bind(category)
        .bind(image_url)
        .bind(&now)
        .bind(&now)
        .execute(pool)
        .await?;
    }

    println!("Seeded {} products", products.len());
    Ok(())
}

async fn seed_admin(pool: &sqlx::PgPool) -> anyhow::Result<()> {
    let email = env::var("ADMIN_EMAIL").unwrap_or_else(|_| "admin@omnigen.com".into());
    let password = env::var("ADMIN_PASSWORD").expect("ADMIN_PASSWORD must be set in .env");

    let existing: Option<(String,)> = sqlx::query_as("SELECT id FROM admins WHERE email = $1")
        .bind(&email)
        .fetch_optional(pool)
        .await?;

    if existing.is_none() {
        let id = Uuid::new_v4().to_string();
        let hash = bcrypt::hash(&password, bcrypt::DEFAULT_COST)?;
        let now = chrono::Utc::now().to_rfc3339();
        sqlx::query("INSERT INTO admins (id, email, password_hash, created_at) VALUES ($1, $2, $3, $4)")
            .bind(id)
            .bind(&email)
            .bind(hash)
            .bind(&now)
            .execute(pool)
            .await?;
        println!("Admin seeded: {}", email);
    }

    Ok(())
}
