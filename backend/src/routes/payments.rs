use axum::{http::StatusCode, response::Json};
use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::Sha256;
use std::env;

use crate::models::ApiError;

type HmacSha256 = Hmac<Sha256>;

#[derive(Deserialize)]
pub struct CreateOrderRequest {
    pub amount: i64, // in smallest currency unit (paise for INR, cents for USD)
    pub currency: String,
    pub receipt: Option<String>,
    pub customer_name: String,
    pub customer_email: String,
}

#[derive(Serialize)]
pub struct CreateOrderResponse {
    pub razorpay_order_id: String,
    pub amount: i64,
    pub currency: String,
    pub key_id: String,
}

#[derive(Deserialize)]
pub struct VerifyPaymentRequest {
    pub razorpay_order_id: String,
    pub razorpay_payment_id: String,
    pub razorpay_signature: String,
}

#[derive(Serialize)]
pub struct VerifyPaymentResponse {
    pub verified: bool,
}

pub async fn create_order(
    Json(body): Json<CreateOrderRequest>,
) -> Result<Json<CreateOrderResponse>, (StatusCode, Json<ApiError>)> {
    let key_id = env::var("RAZORPAY_KEY_ID").map_err(|_| {
        (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new("RAZORPAY_KEY_ID not configured")))
    })?;
    let key_secret = env::var("RAZORPAY_KEY_SECRET").map_err(|_| {
        (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new("RAZORPAY_KEY_SECRET not configured")))
    })?;

    let client = reqwest::Client::new();

    let res = client
        .post("https://api.razorpay.com/v1/orders")
        .basic_auth(&key_id, Some(&key_secret))
        .json(&serde_json::json!({
            "amount": body.amount,
            "currency": body.currency,
            "receipt": body.receipt.unwrap_or_else(|| uuid::Uuid::new_v4().to_string()),
            "notes": {
                "customer_name": body.customer_name,
                "customer_email": body.customer_email,
            }
        }))
        .send()
        .await
        .map_err(|e| (StatusCode::BAD_GATEWAY, Json(ApiError::new(e.to_string()))))?;

    if !res.status().is_success() {
        let err = res.text().await.unwrap_or_default();
        return Err((StatusCode::BAD_GATEWAY, Json(ApiError::new(format!("Razorpay error: {}", err)))));
    }

    let data: serde_json::Value = res
        .json()
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new(e.to_string()))))?;

    let razorpay_order_id = data["id"]
        .as_str()
        .ok_or_else(|| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new("Missing order id from Razorpay"))))?
        .to_string();

    let amount = data["amount"].as_i64().unwrap_or(body.amount);
    let currency = data["currency"].as_str().unwrap_or(&body.currency).to_string();

    Ok(Json(CreateOrderResponse { razorpay_order_id, amount, currency, key_id }))
}

pub async fn verify_payment(
    Json(body): Json<VerifyPaymentRequest>,
) -> Result<Json<VerifyPaymentResponse>, (StatusCode, Json<ApiError>)> {
    let key_secret = env::var("RAZORPAY_KEY_SECRET").map_err(|_| {
        (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new("RAZORPAY_KEY_SECRET not configured")))
    })?;

    let payload = format!("{}|{}", body.razorpay_order_id, body.razorpay_payment_id);

    let mut mac = HmacSha256::new_from_slice(key_secret.as_bytes())
        .map_err(|_| (StatusCode::INTERNAL_SERVER_ERROR, Json(ApiError::new("HMAC init failed"))))?;

    mac.update(payload.as_bytes());
    let generated = hex::encode(mac.finalize().into_bytes());

    let verified = generated == body.razorpay_signature;
    Ok(Json(VerifyPaymentResponse { verified }))
}
