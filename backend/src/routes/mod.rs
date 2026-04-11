// Routes module - API endpoint definitions

use axum::{Router, routing::{get, post}, middleware::from_fn_with_state};
use crate::{handlers, middleware, state::AppState};

pub fn create_routes(state: AppState) -> Router {
    let protected = Router::new()
        .route("/api/auth/me", get(handlers::auth::me))
        .layer(from_fn_with_state(state.clone(), middleware::auth_middleware));
    
    Router::new()
        .route("/", get(handlers::health::health_check))
        .route("/health", get(handlers::health::health_check))
        // Auth routes (public)
        .route("/api/auth/register", post(handlers::auth::register))
        .route("/api/auth/login", post(handlers::auth::login))
        .route("/api/auth/refresh", post(handlers::auth::refresh_token))
        .merge(protected)
        .with_state(state)
        // TODO: Add more routes here
        // .nest("/api/users", user_routes())
}

