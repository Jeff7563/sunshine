// นำเข้า modules ต่างๆ ของแอปพลิเคชัน
mod config;        // การตั้งค่าจาก environment variables
mod db;            // การเชื่อมต่อ database
mod handlers;      // ตัวจัดการ HTTP requests
mod middleware;    // middleware สำหรับ request processing
mod models;        // โครงสร้างข้อมูล
mod routes;        // กำหนด API routes
mod services;      // business logic layer
mod state;         // application state ที่แชร์ระหว่าง handlers
mod utils;         // ฟังก์ชันช่วยต่างๆ

use axum::middleware::from_fn;
use tower_http::trace::TraceLayer;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    // โหลดไฟล์ .env เพื่ออ่าน environment variables
    dotenvy::dotenv().ok();

    // ตั้งค่าระบบ logging และ tracing
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "backend=debug,tower_http=debug".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    // โหลดการตั้งค่าจาก environment variables
    // ถ้าโหลดไม่ได้จะใช้ค่า default
    let config = config::Config::from_env()
        .unwrap_or_else(|e| {
            tracing::warn!("Failed to load config from env: {}, using defaults", e);
            config::Config::default()
        });
    
    tracing::info!("Starting server at {}:{}", config.server.host, config.server.port);
    tracing::info!("JWT Secret loaded from config");

    // เมื่อพร้อมใช้ database ให้ uncomment
    // let pool = db::create_pool(&config.database).await?;
    // tracing::info!("Database connected");

    // สร้าง application state ที่จะแชร์ข้อมูล (เช่น JWT secret) ให้กับ handlers
    let app_state = state::AppState::new(&config);

    // สร้าง application พร้อม routes และ middleware layers
    let app = routes::create_routes(app_state)
        .layer(from_fn(middleware::log_request))  // log ทุก request/response
        .layer(TraceLayer::new_for_http());        // HTTP tracing

    // สร้าง server address และ bind port
    let addr = format!("{}:{}", config.server.host, config.server.port);
    let listener = tokio::net::TcpListener::bind(&addr).await?;
    
    tracing::info!("🚀 Server listening on {}", addr);

    // รัน server (blocking จนกว่าจะมี signal หยุด)
    axum::serve(listener, app).await?;

    Ok(())
}   