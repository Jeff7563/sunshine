// Configuration module - จัดการการตั้งค่าจาก environment variables

use serde::Deserialize;

/// โครงสร้างหลักสำหรับการตั้งค่าทั้งหมด
#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    pub server: ServerConfig,
    pub database: DatabaseConfig,
    #[serde(default = "default_jwt_secret")]
    pub jwt_secret: String,
}

fn default_jwt_secret() -> String {
    "change-this-secret-in-production".to_string()
}

/// การตั้งค่า Server
/// อ่านจาก: SERVER__HOST, SERVER__PORT
#[derive(Debug, Clone, Deserialize)]
pub struct ServerConfig {
    pub host: String,
    pub port: u16,
}

/// การตั้งค่า Database
/// อ่านจาก: DATABASE__URL, DATABASE__MAX_CONNECTIONS, DATABASE__DB_TYPE
#[derive(Debug, Clone, Deserialize)]
pub struct DatabaseConfig {
    pub url: String,
    pub max_connections: u32,
    #[serde(default = "default_db_type")]
    pub db_type: String, // "postgres" หรือ "mysql"
}

fn default_db_type() -> String {
    "postgres".to_string()
}

impl Config {
    /// โหลดการตั้งค่าจาก environment variables
    /// ใช้รูปแบบ: SERVER__HOST, DATABASE__URL, JWT_SECRET
    pub fn from_env() -> Result<Self, config::ConfigError> {
        config::Config::builder()
            .add_source(config::Environment::default().separator("__"))
            .build()?
            .try_deserialize()
    }
}

impl Default for Config {
    fn default() -> Self {
        Self {
            server: ServerConfig {
                host: "127.0.0.1".to_string(),
                port: 3000,
            },
            database: DatabaseConfig {
                url: "postgres://localhost/sunshine".to_string(),
                max_connections: 5,
                db_type: "postgres".to_string(),
            },
            jwt_secret: default_jwt_secret(),
        }
    }
}
