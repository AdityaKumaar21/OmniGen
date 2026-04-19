use axum::{extract::State, http::StatusCode, response::Json};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    auth::{create_user_jwt, AuthenticatedUser},
    models::{ApiError, AuthResponse, LoginRequest, RegisterRequest, UserResponse},
};

pub async fn register(
    State(pool): State<PgPool>,
    Json(body): Json<RegisterRequest>,
) -> Result<Json<AuthResponse>, (StatusCode, Json<ApiError>)> {
    if body.name.trim().is_empty() || body.email.trim().is_empty() || body.password.len() < 6 {
        return Err((
            StatusCode::UNPROCESSABLE_ENTITY,
            Json(ApiError::new("Name and email are required, password must be at least 6 characters")),
        ));
    }

    let existing: Option<(String,)> =
        sqlx::query_as("SELECT id FROM users WHERE email = $1")
            .bind(&body.email)
            .fetch_optional(&pool)
            .await
            .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    if existing.is_some() {
        return Err((StatusCode::CONFLICT, Json(ApiError::new("Email already registered"))));
    }

    let id = Uuid::new_v4().to_string();
    let hash = bcrypt::hash(&body.password, bcrypt::DEFAULT_COST)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;
    let now = chrono::Utc::now().to_rfc3339();

    sqlx::query(
        "INSERT INTO users (id, name, email, password_hash, created_at) VALUES ($1, $2, $3, $4, $5)",
    )
    .bind(&id)
    .bind(&body.name)
    .bind(&body.email)
    .bind(&hash)
    .bind(&now)
    .execute(&pool)
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    let token = create_user_jwt(&id, &body.email, &body.name)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    Ok(Json(AuthResponse {
        token,
        user: UserResponse { id, name: body.name, email: body.email },
    }))
}

pub async fn login(
    State(pool): State<PgPool>,
    Json(body): Json<LoginRequest>,
) -> Result<Json<AuthResponse>, (StatusCode, Json<ApiError>)> {
    let user: Option<(String, String, String, String)> =
        sqlx::query_as("SELECT id, name, email, password_hash FROM users WHERE email = $1")
            .bind(&body.email)
            .fetch_optional(&pool)
            .await
            .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    let (id, name, email, hash) = user.ok_or_else(|| {
        (StatusCode::UNAUTHORIZED, Json(ApiError::new("Invalid email or password")))
    })?;

    let valid = bcrypt::verify(&body.password, &hash)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    if !valid {
        return Err((StatusCode::UNAUTHORIZED, Json(ApiError::new("Invalid email or password"))));
    }

    let token = create_user_jwt(&id, &email, &name)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    Ok(Json(AuthResponse { token, user: UserResponse { id, name, email } }))
}

pub async fn me(
    AuthenticatedUser(claims): AuthenticatedUser,
) -> Json<UserResponse> {
    Json(UserResponse {
        id: claims.sub,
        name: claims.name,
        email: claims.email,
    })
}
