// Application state - เก็บข้อมูลที่ต้องแชร์ระหว่าง handlers

use crate::config::Config;

/// Application state ที่จะถูกส่งไปให้ทุก handler ผ่าน `State` extractor
/// เก็บข้อมูลที่ต้องใช้บ่อยๆ เช่น JWT secret, database pool, เป็นต้น
#[derive(Clone)]
pub struct AppState {
    pub jwt_secret: String,
    // pub db_pool: DatabasePool,  // เพิ่มตอนพร้อมใช้ database
}

impl AppState {
    /// สร้าง AppState จาก Config
    pub fn new(config: &Config) -> Self {
        Self {
            jwt_secret: config.jwt_secret.clone(),
        }
    }
}
