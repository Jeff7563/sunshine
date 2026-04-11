# Sunshine API - Golang Gin Backend

Backend API ด้วย Golang Gin framework พร้อม JWT Authentication และ PostgreSQL

## Features

- ✅ JWT Authentication (HS256)
- ✅ User Registration & Login
- ✅ Password Hashing (bcrypt)
- ✅ PostgreSQL Database
- ✅ RESTful API
- ✅ Clean Architecture Pattern
- ✅ Environment Configuration

## โครงสร้างโปรเจกต์ (Architecture)

```
sunshine/backend/
├── main.go                    # จุดเริ่มต้นของ application
├── .env                       # ตัวแปร environment
├── go.mod                     # Go dependencies
│
├── config/                    # Configuration
│   └── config.go             # โหลดค่า config จาก .env
│
├── database/                  # Database Layer
│   └── database.go           # เชื่อมต่อ PostgreSQL และสร้าง schema
│
├── entities/                  # Domain Entities (โครงสร้างข้อมูลหลัก)
│   └── user.go               # User entity - โครงสร้างผู้ใช้ในระบบ
│
├── types/                     # DTOs (Data Transfer Objects)
│   └── auth.go               # Request/Response types สำหรับ API
│                             # - RegisterRequest, LoginRequest
│                             # - UserResponse, AuthResponse, ErrorResponse
│
├── repositories/              # Data Access Layer
│   └── user_repository.go    # จัดการข้อมูล User ในฐานข้อมูล
│                             # - Create, FindByEmail, FindByID
│                             # - HashPassword, CheckPassword
│
├── services/                  # Business Logic Layer
│   └── jwt_service.go        # จัดการ JWT tokens
│                             # - GenerateToken, ValidateToken, RefreshToken
│
├── middleware/                # HTTP Middlewares
│   └── auth.go               # ตรวจสอบ JWT token จาก header
│
└── handlers/                  # HTTP Handlers (Controllers)
    └── auth.go               # จัดการ API endpoints
                              # - Register, Login, Me
```

## สถาปัตยกรรม (Architecture)

### Layers (ชั้นต่างๆ)

1. **Entities** (`entities/`) - โครงสร้างข้อมูลหลักของระบบ
   - `User` - ข้อมูลผู้ใช้ (ID, Email, Password, CreatedAt)

2. **Types** (`types/`) - โครงสร้างข้อมูลสำหรับรับส่งข้อมูล
   - Request DTOs: `RegisterRequest`, `LoginRequest`
   - Response DTOs: `UserResponse`, `AuthResponse`, `ErrorResponse`

3. **Repositories** (`repositories/`) - จัดการการเข้าถึงฐานข้อมูล
   - `UserRepository` - CRUD operations สำหรับ User
   - แยก data access logic ออกจาก business logic

4. **Services** (`services/`) - Business logic ของระบบ
   - `JWTService` - จัดการ JWT authentication
   - `AuthService` (ในอนาคต) - จัดการ business logic ที่ซับซ้อน

5. **Handlers** (`handlers/`) - HTTP request handlers
   - `AuthHandler` - จัดการ API endpoints สำหรับ authentication
   - รับ request → เรียก service/repository → ส่ง response

6. **Middleware** (`middleware/`) - HTTP middlewares
   - `AuthMiddleware` - ตรวจสอบ JWT token ก่อนเข้า protected routes

## Data Flow (การไหลของข้อมูล)

```
HTTP Request
    ↓
Middleware (JWT validation)
    ↓
Handler (รับ request)
    ↓
Service (business logic)
    ↓
Repository (database access)
    ↓
Database
```
