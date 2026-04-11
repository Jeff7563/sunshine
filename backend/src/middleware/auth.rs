use axum::{
    extract::{Request, State},
    http::{header, StatusCode},
    middleware::Next,
    response::{IntoResponse, Response},
    Json,
};
use serde_json::json;

use crate::{state::AppState, utils::jwt::JwtManager};

/// Middleware สำหรับตรวจสอบ JWT token
pub async fn auth_middleware(
    State(state): State<AppState>,
    mut req: Request,
    next: Next,
) -> Response {
    // ดึง Authorization header
    let auth_header = req
        .headers()
        .get(header::AUTHORIZATION)
        .and_then(|h| h.to_str().ok());

    let token = match auth_header {
        Some(header) if header.starts_with("Bearer ") => &header[7..],
        _ => {
            return (
                StatusCode::UNAUTHORIZED,
                Json(json!({ "error": "Missing or invalid Authorization header" })),
            )
                .into_response();
        }
    };

    // ตรวจสอบ token
    let jwt_manager = JwtManager::new(state.jwt_secret);
    
    match jwt_manager.verify_token(token) {
        Ok(claims) => {
            // เก็บ user info ใน request extensions
            req.extensions_mut().insert(claims);
            next.run(req).await
        }
        Err(_) => (
            StatusCode::UNAUTHORIZED,
            Json(json!({ "error": "Invalid or expired token" })),
        )
            .into_response(),
    }
}

/// Optional auth middleware (ไม่บังคับต้องมี token)
pub async fn optional_auth_middleware(
    State(state): State<AppState>,
    mut req: Request,
    next: Next,
) -> Response {
    let auth_header = req
        .headers()
        .get(header::AUTHORIZATION)
        .and_then(|h| h.to_str().ok());

    if let Some(header) = auth_header {
        if header.starts_with("Bearer ") {
            let token = &header[7..];
            let jwt_manager = JwtManager::new(state.jwt_secret);
            
            if let Ok(claims) = jwt_manager.verify_token(token) {
                req.extensions_mut().insert(claims);
            }
        }
    }

    next.run(req).await
}
