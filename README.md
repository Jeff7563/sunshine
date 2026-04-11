# Sunshine API - Golang Gin Backend

Backend API ด้วย Golang Gin framework พร้อม JWT Authentication และ MySQL/PostgreSQL

## Features

- ✅ JWT Authentication (HS256) พร้อม Token Revocation
- ✅ Single Session Per User (ป้องกันการล็อกอินหลายเครื่อง)
- ✅ User Registration & Login  
- ✅ Password Hashing (bcrypt)
- ✅ MySQL / PostgreSQL Database
- ✅ RESTful API
- ✅ Clean Architecture Pattern
- ✅ Docker Compose
- ✅ phpMyAdmin + pgAdmin
- ✅ Environment Configuration
- ✅ Account Management API

## โครงสร้างโปรเจกต์ (Architecture)

```
sunshine/backend/
├── main.go                      # จุดเริ่มต้นของ application - ตั้งค่า routes และ server
├── .env                         # ตัวแปร environment (DATABASE_URL, JWT_SECRET, PORT)
├── go.mod                       # Go dependencies
│
├── config/                      # Configuration Layer
│   └── config.go               # โหลดค่า config จาก .env และ environment variables
│
├── database/                    # Database Layer
│   └── database.go             # เชื่อมต่อ MySQL พร้อม parseTime=true
│
├── entities/                    # Domain Entities + DTOs
│   ├── user.go                 # User entity - ข้อมูลผู้ใช้สำหรับ authentication
│   ├── account.go              # Account entity - ข้อมูลพนักงานครบ 30+ ฟิลด์
│   └── auth.go                 # DTOs สำหรับ authentication
│                               # - RegisterRequest, LoginRequest
│                               # - UserResponse, AuthResponse, SessionResponse
│                               # - ErrorResponse
│
├── repositories/                # Data Access Layer
│   └── account_repository.go   # จัดการข้อมูลในฐานข้อมูล
│       ├── UserRepository      # - Create, FindByUsername, FindByID
│       │                       # - HashPassword, CheckPassword (bcrypt + plain text)
│       └── AccountRepository   # - GetAllAccounts, GetAccountByID
│
├── services/                    # Business Logic Layer
│   └── jwt_service.go          # JWT Service พร้อมระบบ revocation
│                               # - GenerateToken (single session per user)
│                               # - ValidateToken (ตรวจสอบ revocation + active session)
│                               # - RefreshToken, RevokeToken
│                               # - In-memory revocation store
│
├── middleware/                  # HTTP Middlewares
│   └── auth.go                 # AuthMiddleware - ตรวจสอบ JWT token
│                               # เซ็ต user_id, username, issued_at, expires_at
│
└── handlers/                    # HTTP Handlers (Controllers)
    ├── auth.go                 # Authentication endpoints
    │                           # - Register, Login, Logout
    │                           # - Me, Session, Refresh
    └── account.go              # Account managemen + DTOs
   - `User` - ข้อมูลผู้ใช้ (ID, Username, PasswordHash, CreatedAt)
   - `Account` - ข้อมูลพนักงานครบถ้วน 30+ ฟิลด์ (AccID, AccUser, AccPass, AccFname, ...)
   - `auth.go` - DTOs สำหรับ API (RegisterRequest, LoginRequest, AuthResponse, SessionResponse)

2. **Repositories** (`repositories/`) - จัดการการเข้าถึงฐานข้อมูล
   - `UserRepository` - จัดการข้อมูล authentication (ใช้ตาราง account)
     - Create, FindByUsername, FindByID
     - รองรับ bcrypt hashing + plain text password (backward compatible)
   - `AccountRepository` - จัดการข้อมูลพนักงาน
     - GetAllAccounts, GetAccountByID

3. **Services** (`services/`) - Business logic ของระบบ
   - `JWTService` - จัดการ JWT authentication แบบครบวงจร
     - สร้าง token พร้อม random token ID (JTI)
     - **Single session per user** - login ใหม่จะยกเลิก session เก่าอัตโนมัติ
     - **Token revocation** - เก็บรายการ token ที่ยกเลิกแล้ว (in-memory)
     - ValidateToken ตรวจสอบ: signature, expiration, revocation, active session
     - RefreshToken - ออก token ใหม่และยกเลิกเก่า

4. **Handlers** (`handlers/`) - HTTP request handlers
   - `AuthHandler` - endpoints สำหรับ authentication
     - Register, Login - สร้างบัญชีและเข้าสู่ระบบ
     - Logout - ยกเลิก token ปัจจุบัน
     - Session - ดูข้อมูล session ปัจจุบัน
     - Refresh - ต่ออายุ token
     - Me - ดูข้อมูลผู้ใช้ปัจจุบัน
   - `AccountHandler` - endpoints สำหรับจัดการข้อมูลพนักงาน
     - GetAllAccounts - รายการพนักงานทั้งหมด
     - GetAccountByID - ข้อมูลพนักงานตาม ID

5. **Middleware** (`middleware/`) - HTTP middlewares
   - `AuthMiddleware` - ตรวจสอบ JWT token ก่อนเข้า protected routes
     - ดึง token จาก Authorization header
     - ตรวจสอบความถูกต้องผ่าน JWTService
     - เซ็ต user_id, username, issued_at, expires_at ลง context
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

**Access URLs:**
- **MySQL**: `localhost:3306` (user: `sun`, pass: `sun`)
- **phpMyAdmin**: http://localhost:8080
- **PostgreSQL**: `localhost:5432` (user: `sun`, pass: `sun`)
- **pgAdmin**: http://localhost:8081 (email: `sun@sun.com`, pass: `sun`)


### JWT Features
- ✅ **Token Expiration**: 24 ชั่วโมง
- ✅ **Server-side Revocation**: token ที่ logout จะใช้งานไม่ได้ทันที
- ✅ **Single SesConfiguration


**หมายเหตุ**: ระบบรองรับทั้งรหัสผ่านแบบ plain text (ข้อมูลเก่า) และ bcrypt hash (ข้อมูลใหม่)H "Authorization: Bearer YOUR_TOKEN"
```

### JWT Authentication
- **Algorithm**: HS256 (HMAC with SHA-256)
- **Token ID**: Random 16-byte hex string (ป้องกัน collision)
- **Claims**: UserID, Username, IssuedAt, ExpiresAt, TokenID

### Token Revocation (Server-side)
- เก็บรายการ token ที่ถูกยกเลิกใน **in-memory store**
- ตรวจสอบทุกครั้งที่มีการใช้ token
- ลบ token ที่หมดอายุออกจาก revocation list อัตโนมัติ

### Single Session Per User
- ผู้ใช้แต่ละคนมีได้แค่ **1 active session**
- เมื่อ login ใหม่ → token เก่าจะถูกยกเลิกทันที
- ป้องกันการใช้งานหลายเครื่องพร้อมกัน

### Password Security
- **Bcrypt hashing** สำหรับรหัสผ่านใหม่ (cost factor = 14)
- **Backward compatible** - รองรับ plain text password สำหรับข้อมูลเก่า
- แนะนำให้อัปเกรด schema: `ALTER TABLE account MODIFY AccPass VARCHAR(255);`

### Mutex Protection
- ใช้ `sync.RWMutex` ป้องกัน race condition ใน revocation store
- Thread-safe สำหรับการใช้งาน concurrent

**Made with ❤️ using Golang & Gin**
