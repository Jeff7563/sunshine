use axum::{
    extract::{Extension, State},
    Json,
};

use crate::{
    models::auth::{AuthResponse, LoginRequest, RegisterRequest, RefreshTokenRequest, UserInfo},
    state::AppState,
    utils::{
        error::AppError,
        jwt::{hash_password, JwtManager, Claims},
    },
};

/// **POST /api/auth/register**
/// 
/// สร้างบัญชีผู้ใช้ใหม่
/// - รับ username, email, password
/// - ตรวจสอบความถูกต้องของข้อมูล
/// - Hash password ด้วย bcrypt
/// - สร้าง JWT tokens (access + refresh)
/// - คืนค่า tokens และข้อมูลผู้ใช้
pub async fn register(
    State(state): State<AppState>,
    Json(payload): Json<RegisterRequest>,
) -> Result<Json<AuthResponse>, AppError> {
    // ตรวจสอบว่าข้อมูลครบถ้วน
    if payload.username.is_empty() || payload.email.is_empty() || payload.password.is_empty() {
        return Err(AppError::BadRequest("All fields are required".to_string()));
    }

    // ตรวจสอบความยาว password ขั้นต่ำ 8 ตัวอักษร
    if payload.password.len() < 8 {
        return Err(AppError::BadRequest("Password must be at least 8 characters".to_string()));
    }

    // Hash password ด้วย bcrypt (cost factor 10-12)
    let _password_hash = hash_password(&payload.password)
        .map_err(|_| AppError::InternalError("Failed to hash password".to_string()))?;

    // TODO: บันทึกผู้ใช้ลง database
    // ตอนนี้ใช้ข้อมูล mock
    let user_id = 1i64;
    
    // สร้าง JWT tokens (access token อายุ 24 ชม., refresh token อายุ 7 วัน)
    let jwt_manager = JwtManager::new(state.jwt_secret);
    let access_token = jwt_manager
        .create_token(user_id, &payload.email)
        .map_err(|_| AppError::InternalError("Failed to create token".to_string()))?;
    
    let refresh_token = jwt_manager
        .create_refresh_token(user_id, &payload.email)
        .map_err(|_| AppError::InternalError("Failed to create refresh token".to_string()))?;

    let user_info = UserInfo {
        id: user_id,
        username: payload.username,
        email: payload.email,
    };

    Ok(Json(AuthResponse::new(access_token, refresh_token, user_info)))
}

/// **POST /api/auth/login**
/// 
/// เข้าสู่ระบบด้วย email และ password
/// - ตรวจสอบ email/password กับข้อมูลใน database
/// - ถ้าถูกต้อง สร้าง JWT tokens ใหม่
/// - คืนค่า tokens และข้อมูลผู้ใช้
/// - แยก error: ไม่พบผู้ใช้งาน (404) vs รหัสผ่านผิด (401)
pub async fn login(
    State(state): State<AppState>,
    Json(payload): Json<LoginRequest>,
) -> Result<Json<AuthResponse>, AppError> {
    // ตรวจสอบว่ามี email และ password
    if payload.email.is_empty() || payload.password.is_empty() {
        return Err(AppError::BadRequest("Email and password are required".to_string()));
    }

    // TODO: ดึงข้อมูลผู้ใช้จาก database ด้วย email
    // SELECT * FROM users WHERE email = ?
    
    // ตอนนี้ใช้ mock data สำหรับทดสอบ
    // สร้าง mock user: email="test@example.com", password="password123"
    let mock_users = vec![
        ("test@example.com", "password123", "testuser", 1i64),
        ("admin@example.com", "admin123", "admin", 2i64),
    ];

    // หา user ด้วย email
    let user_data = mock_users.iter()
        .find(|(email, _, _, _)| email == &payload.email.as_str());

    // ถ้าไม่เจอ email ในระบบ ส่ง 404 Not Found
    let (_, mock_password, username, user_id) = user_data
        .ok_or_else(|| AppError::NotFound("ไม่พบผู้ใช้งานนี้ในระบบ (User not found)".to_string()))?;

    // ตรวจสอบ password
    // ในการใช้งานจริง จะเทียบกับ password_hash ที่เก็บใน database
    let is_valid = &payload.password == mock_password;

    // ถ้า password ผิด ส่ง 401 Unauthorized
    if !is_valid {
        return Err(AppError::Unauthorized("รหัสผ่านไม่ถูกต้อง (Invalid password)".to_string()));
    }

    // ✅ Login สำเร็จ - สร้าง JWT tokens
    let jwt_manager = JwtManager::new(state.jwt_secret);
    let access_token = jwt_manager
        .create_token(*user_id, &payload.email)
        .map_err(|_| AppError::InternalError("Failed to create token".to_string()))?;
    
    let refresh_token = jwt_manager
        .create_refresh_token(*user_id, &payload.email)
        .map_err(|_| AppError::InternalError("Failed to create refresh token".to_string()))?;

    let user_info = UserInfo {
        id: *user_id,
        username: username.to_string(),
        email: payload.email,
    };

    Ok(Json(AuthResponse::new(access_token, refresh_token, user_info)))
}

/// **POST /api/auth/refresh**
/// 
/// อัพเดต access token ด้วย refresh token
/// - รับ refresh token เก่า
/// - ตรวจสอบว่า refresh token ยังไม่หมดอายุ
/// - สร้าง access token และ refresh token ใหม่
/// - ใช้เมื่อ access token หมดอายุแต่ refresh token ยังใช้ได้อยู่
pub async fn refresh_token(
    State(state): State<AppState>,
    Json(payload): Json<RefreshTokenRequest>,
) -> Result<Json<AuthResponse>, AppError> {
    let jwt_manager = JwtManager::new(state.jwt_secret.clone());
    
    // ตรวจสอบ refresh token และดึง claims ออกมา
    let claims = jwt_manager
        .verify_token(&payload.refresh_token)
        .map_err(|_| AppError::BadRequest("Invalid refresh token".to_string()))?;

    // แปลง user_id จาก string เป็น i64
    let user_id: i64 = claims.sub.parse()
        .map_err(|_| AppError::InternalError("Invalid user ID".to_string()))?;

    // สร้าง tokens ใหม่ทั้งคู่ (access + refresh)
    let jwt_manager = JwtManager::new(state.jwt_secret);
    let access_token = jwt_manager
        .create_token(user_id, &claims.email)
        .map_err(|_| AppError::InternalError("Failed to create token".to_string()))?;
    
    let new_refresh_token = jwt_manager
        .create_refresh_token(user_id, &claims.email)
        .map_err(|_| AppError::InternalError("Failed to create refresh token".to_string()))?;

    let user_info = UserInfo {
        id: user_id,
        username: "testuser".to_string(),
        email: claims.email,
    };

    Ok(Json(AuthResponse::new(access_token, new_refresh_token, user_info)))
}

/// **GET /api/auth/me** [Protected]
/// 
/// ดึงข้อมูลผู้ใช้ปัจจุบัน (user ที่ login อยู่)
/// - ต้องส่ง Access token ใน Authorization header
/// - Middleware จะตรวจสอบ token แล้วใส่ claims ไว้ใน Extension
/// - ดึงข้อมูล user จาก claims.sub (user_id)
pub async fn me(
    Extension(claims): Extension<Claims>,
) -> Result<Json<UserInfo>, AppError> {
    // แปลง user_id จาก string เป็น i64
    let user_id: i64 = claims.sub.parse()
        .map_err(|_| AppError::InternalError("Invalid user ID".to_string()))?;

    // TODO: ดึงข้อมูล user จาก database
    let user_info = UserInfo {
        id: user_id,
        username: "testuser".to_string(),
        email: claims.email,
    };

    Ok(Json(user_info))
}
