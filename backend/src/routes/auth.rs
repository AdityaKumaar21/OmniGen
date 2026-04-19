use axum::{
    extract::State,
    http::StatusCode,
    response::Json,
};
use sqlx::PgPool;

use crate::{
    auth::create_jwt,
    models::{Admin, ApiError, LoginRequest, LoginResponse},
};

pub async fn login(
    State(pool): State<PgPool>,
    Json(body): Json<LoginRequest>,
) -> Result<Json<LoginResponse>, (StatusCode, Json<ApiError>)> {
    let admin = sqlx::query_as::<_, Admin>(
        "SELECT * FROM admins WHERE email = $1",
    )
    .bind(&body.email)
    .fetch_optional(&pool)
    .await
    .map_err(|e| {
        (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string())))
    })?
    .ok_or_else(|| {
        (StatusCode::UNAUTHORIZED, Json(ApiError::new("Invalid email or password")))
    })?;

    let valid = bcrypt::verify(&body.password, &admin.password_hash).unwrap_or(false);
    if !valid {
        return Err((StatusCode::UNAUTHORIZED, Json(ApiError::new("Invalid email or password"))));
    }

    let token = create_jwt(&admin.id, &admin.email).map_err(|e| {
        (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string())))
    })?;

    Ok(Json(LoginResponse { token, email: admin.email }))
}
