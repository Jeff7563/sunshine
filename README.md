# Sunshine API - Golang Gin Backend

Backend API ด้วย Golang Gin framework พร้อม JWT Authentication และ MySQL/PostgreSQL

## Features

- ✅ JWT Authentication (HS256)
- ✅ User Registration & Login  
- ✅ Password Hashing (bcrypt)
- ✅ MySQL / PostgreSQL Database
- ✅ RESTful API
- ✅ Clean Architecture Pattern
- ✅ Docker Compose
- ✅ phpMyAdmin + pgAdmin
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

## Quick Start

### Prerequisites
- Go 1.21+
- Docker Desktop

### 1. Start Databases with Docker Compose

```powershell
# Start MySQL, PostgreSQL, phpMyAdmin, pgAdmin
docker-compose up -d

# ตรวจสอบสถานะ
docker-compose ps
```

**Access URLs:**
- **MySQL**: `localhost:3306` (user: `sun`, pass: `sun`)
- **phpMyAdmin**: http://localhost:8080
- **PostgreSQL**: `localhost:5432` (user: `sun`, pass: `sun`)
- **pgAdmin**: http://localhost:8081 (email: `sun@sun.com`, pass: `sun`)

### 2. Setup Backend

```powershell
cd backend

# ติดตั้ง MySQL driver
go get github.com/go-sql-driver/mysql

# ติดตั้ง dependencies
go mod download

# รัน API server
go run main.go
```

Server จะรันที่: `http://localhost:3000`

### 3. ทดสอบ API

```powershell
# Health check
curl http://localhost:3000/health

# Register
curl -X POST http://localhost:3000/auth/register `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"test@example.com\",\"password\":\"password123\"}'

# Login
curl -X POST http://localhost:3000/auth/login `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"test@example.com\",\"password\":\"password123\"}'

# Get current user (ใช้ token ที่ได้)
curl http://localhost:3000/me `
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/health` | Health check | ❌ |
| POST | `/auth/register` | Register new user | ❌ |
| POST | `/auth/login` | Login user | ❌ |
| GET | `/me` | Get current user | ✅ |

## 🗄️ Database Options

### Option 1: MySQL บน Kubernetes (แนะนำ)
```powershell
cd k8s
.\deploy.ps1
```

`.env` configuration:
```env
DATABASE_URL=mysql://sun:sun@localhost:30306/sunshine
```

### Option 2: PostgreSQL (Docker)
```powershell
docker run -d --name postgres `
  -e POSTGRES_USER=sun `
  -e POSTGRES_PASSWORD=sun `
  -e POSTGRES_DB=sunshine `
  -p 5432:5432 `
  postgres:16-alpine
```

`.env` configuration:
```env
DATABASE_URL=postgres://sun:sun@localhost:5432/sunshine
```

## 🛠️ Development

### Hot Reload ด้วย Air

```powershell
# ติดตั้ง air
go install github.com/air-verse/air@latest

# รัน
cd backend
air
```

### Build

```powershell
cd backend
go build -o sunshine.exe
.\sunshine.exe
```

## 🐳 Docker

```powershell
cd backend
docker build -t sunshine-api .
docker run -p 3000:3000 --env-file .env sunshine-api
```

## 📚 เอกสารเพิ่มเติม

- [Backend README](backend/README.md) - API documentation ฉบับเต็ม
- [Kubernetes Setup](k8s/README.md) - คู่มือ deploy MySQL + phpMyAdmin

---

**Made with ❤️ using Golang & Gin**
