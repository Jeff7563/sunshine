use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use std::time::{SystemTime, UNIX_EPOCH};

/// JWT Claims - ข้อมูลที่เก็บไว้ใน JWT token
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Claims {
    pub sub: String,       // Subject - user_id
    pub email: String,     // Email ของผู้ใช้
    pub exp: usize,        // Expiry time - เวลาหมดอายุ (Unix timestamp)
    pub iat: usize,        // Issued at - เวลาสร้าง (Unix timestamp)
}

impl Claims {
    /// สร้าง Claims ใหม่พร้อมกำหนดเวลาหมดอายุ
    pub fn new(user_id: String, email: String, expiry_hours: u64) -> Self {
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs() as usize;

        Self {
            sub: user_id,
            email,
            iat: now,
            exp: now + (expiry_hours * 3600) as usize,  // แปลงชั่วโมงเป็นวินาที
        }
    }
}

/// JWT Manager - จัดการการสร้างและตรวจสอบ JWT tokens
pub struct JwtManager {
    secret: String,  // Secret key สำหรับ sign tokens (จาก .env)
}

impl JwtManager {
    pub fn new(secret: String) -> Self {
        Self { secret }
    }

    /// สร้าง JWT token ด้วย HS256 algorithm
    pub fn create_token(&self, user_id: i64, email: &str) -> Result<String, jsonwebtoken::errors::Error> {
        let claims = Claims::new(user_id.to_string(), email.to_string(), 24); // 24 ชั่วโมง
        
        let header = Header::new(Algorithm::HS256);
        
        encode(
            &header,
            &claims,
            &EncodingKey::from_secret(self.secret.as_bytes()),
        )
    }

    /// ตรวจสอบและ decode JWT token (HS256)
    pub fn verify_token(&self, token: &str) -> Result<Claims, jsonwebtoken::errors::Error> {
        let validation = Validation::new(Algorithm::HS256);
        
        let token_data = decode::<Claims>(
            token,
            &DecodingKey::from_secret(self.secret.as_bytes()),
            &validation,
        )?;

        Ok(token_data.claims)
    }

    /// สร้าง refresh token (อายุ 7 วัน) ด้วย HS256 algorithm
    pub fn create_refresh_token(&self, user_id: i64, email: &str) -> Result<String, jsonwebtoken::errors::Error> {
        let claims = Claims::new(user_id.to_string(), email.to_string(), 24 * 7); // 7 วัน
        
        let header = Header::new(Algorithm::HS256);
        
        encode(
            &header,
            &claims,
            &EncodingKey::from_secret(self.secret.as_bytes()),
        )
    }
}

/// Hash password ด้วย bcrypt algorithm
/// - ใช้ DEFAULT_COST (10-12 rounds)
/// - คืนค่า hash ที่บันทึกลง database
pub fn hash_password(password: &str) -> Result<String, bcrypt::BcryptError> {
    bcrypt::hash(password, bcrypt::DEFAULT_COST)
}

/// ตรวจสอบ password ที่ user ป้อนกับ hash ใน database
/// - คืนค่า true ถ้าตรงกัน, false ถ้าไม่ตรง
pub fn verify_password(password: &str, hash: &str) -> Result<bool, bcrypt::BcryptError> {
    bcrypt::verify(password, hash)
}
