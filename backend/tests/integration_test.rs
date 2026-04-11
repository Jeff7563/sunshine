// Integration tests

use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use tower::ServiceExt;

// Note: uncomment when ready to test
/*
#[tokio::test]
async fn test_health_check() {
    let app = backend::routes::create_routes();

    let response = app
        .oneshot(Request::builder().uri("/health").body(Body::empty()).unwrap())
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
}
*/
