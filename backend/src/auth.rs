use axum::{
    extract::FromRequestParts,
    http::{request::Parts, StatusCode},
    response::{IntoResponse, Json, Response},
};
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use std::env;

use crate::models::{ApiError, Claims, UserClaims};

// ── Admin auth ──────────────────────────────────────────────────────────────

pub struct AuthUser(pub Claims);

#[axum::async_trait]
impl<S> FromRequestParts<S> for AuthUser
where
    S: Send + Sync,
{
    type Rejection = Response;

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        let token = extract_bearer(parts)?;
        let secret = env::var("JWT_SECRET").expect("JWT_SECRET must be set in .env");
        let token_data = decode::<Claims>(
            token,
            &DecodingKey::from_secret(secret.as_bytes()),
            &Validation::default(),
        )
        .map_err(|_| {
            (StatusCode::UNAUTHORIZED, Json(ApiError::new("Invalid or expired token")))
                .into_response()
        })?;
        Ok(AuthUser(token_data.claims))
    }
}

pub fn create_jwt(admin_id: &str, email: &str) -> anyhow::Result<String> {
    let secret = env::var("JWT_SECRET").expect("JWT_SECRET must be set in .env");
    let exp = chrono::Utc::now()
        .checked_add_signed(chrono::Duration::hours(24))
        .unwrap()
        .timestamp() as usize;
    let claims = Claims { sub: admin_id.to_string(), email: email.to_string(), exp };
    Ok(encode(&Header::default(), &claims, &EncodingKey::from_secret(secret.as_bytes()))?)
}

// ── User auth ───────────────────────────────────────────────────────────────

pub struct AuthenticatedUser(pub UserClaims);

#[axum::async_trait]
impl<S> FromRequestParts<S> for AuthenticatedUser
where
    S: Send + Sync,
{
    type Rejection = Response;

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        let token = extract_bearer(parts)?;
        let secret = env::var("JWT_SECRET").expect("JWT_SECRET must be set in .env");
        let token_data = decode::<UserClaims>(
            token,
            &DecodingKey::from_secret(secret.as_bytes()),
            &Validation::default(),
        )
        .map_err(|_| {
            (StatusCode::UNAUTHORIZED, Json(ApiError::new("Invalid or expired token")))
                .into_response()
        })?;
        if token_data.claims.role != "user" {
            return Err((StatusCode::FORBIDDEN, Json(ApiError::new("Forbidden"))).into_response());
        }
        Ok(AuthenticatedUser(token_data.claims))
    }
}

pub fn create_user_jwt(user_id: &str, email: &str, name: &str) -> anyhow::Result<String> {
    let secret = env::var("JWT_SECRET").expect("JWT_SECRET must be set in .env");
    let exp = chrono::Utc::now()
        .checked_add_signed(chrono::Duration::hours(24 * 7))
        .unwrap()
        .timestamp() as usize;
    let claims = UserClaims {
        sub: user_id.to_string(),
        email: email.to_string(),
        name: name.to_string(),
        role: "user".to_string(),
        exp,
    };
    Ok(encode(&Header::default(), &claims, &EncodingKey::from_secret(secret.as_bytes()))?)
}

// ── Shared helper ───────────────────────────────────────────────────────────

fn extract_bearer(parts: &Parts) -> Result<&str, Response> {
    let header = parts
        .headers
        .get("Authorization")
        .and_then(|v| v.to_str().ok())
        .ok_or_else(|| {
            (StatusCode::UNAUTHORIZED, Json(ApiError::new("Missing Authorization header")))
                .into_response()
        })?;
    header.strip_prefix("Bearer ").ok_or_else(|| {
        (StatusCode::UNAUTHORIZED, Json(ApiError::new("Invalid Authorization format")))
            .into_response()
    })
}
