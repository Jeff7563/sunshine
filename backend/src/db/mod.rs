// Database module - รองรับทั้ง PostgreSQL และ MySQL

use sqlx::{PgPool, MySqlPool, postgres::PgPoolOptions, mysql::MySqlPoolOptions};
use crate::config::DatabaseConfig;

pub enum DatabasePool {
    Postgres(PgPool),
    MySql(MySqlPool),
}

pub async fn create_pool(config: &DatabaseConfig) -> Result<DatabasePool, sqlx::Error> {
    match config.db_type.as_str() {
        "postgres" | "postgresql" => {
            let pool = PgPoolOptions::new()
                .max_connections(config.max_connections)
                .connect(&config.url)
                .await?;
            Ok(DatabasePool::Postgres(pool))
        }
        "mysql" => {
            let pool = MySqlPoolOptions::new()
                .max_connections(config.max_connections)
                .connect(&config.url)
                .await?;
            Ok(DatabasePool::MySql(pool))
        }
        _ => Err(sqlx::Error::Configuration(
            format!("Unsupported database type: {}", config.db_type).into()
        )),
    }
}
