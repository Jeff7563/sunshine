# Sunshine API

Backend API ด้วย **Golang Gin** พร้อม JWT Authentication และ PostgreSQL

## 🚀 Features

- ✅ JWT Authentication (HS256)
- ✅ User Registration & Login
- ✅ Password Hashing (bcrypt)
- ✅ PostgreSQL Database
- ✅ RESTful API
- ✅ Middleware Authentication

## 📁 โครงสร้างโปรเจกต์

```
sunshine/
├── backend/             # Golang Gin API
│   ├── config/         # Configuration loader
│   ├── database/       # PostgreSQL connection
│   ├── handlers/       # API handlers
│   ├── middleware/     # JWT middleware
│   ├── models/         # Data models
│   ├── main.go         # Entry point
│   ├── go.mod          # Go dependencies
│   ├── .env            # Environment variables
│   └── README.md       # API documentation
└── README.md
```

## 🔧 เทคโนโลยีที่ใช้

- **Golang 1.23**: Programming language
- **Gin**: Web framework
- **PostgreSQL**: Database
- **JWT**: Authentication
- **Bcrypt**: Password hashing

## ⚡ Quick Start

### Prerequisites

- Go 1.21+
- PostgreSQL (Docker recommended)

### 1. Clone & Setup

```bash
git clone https://gitlab.com/dt.ungkuiheng/sunshine.git
cd sunshine/backend
```

### 2. Start PostgreSQL

```bash
docker run -d \
  --name postgres \
  -e POSTGRES_USER=sun \
  -e POSTGRES_PASSWORD=sun \
  -e POSTGRES_DB=sunshine \
  -p 5432:5432 \
  postgres:16-alpine
```

Windows PowerShell:
```powershell
docker run -d --name postgres -e POSTGRES_USER=sun -e POSTGRES_PASSWORD=sun -e POSTGRES_DB=sunshine -p 5432:5432 postgres:16-alpine
```

### 3. Run API

```bash
go run main.go
```

Server จะรันที่: `http://localhost:3000`

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/health` | Health check | ❌ |
| POST | `/auth/register` | Register new user | ❌ |
| POST | `/auth/login` | Login user | ❌ |
| GET | `/me` | Get current user | ✅ |

## 🧪 ทดสอบ API

```bash
# Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get current user (ใช้ token ที่ได้จาก login)
curl http://localhost:3000/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📚 เอกสารเพิ่มเติม

- [Backend README](backend/README.md) - API documentation ฉบับเต็ม

## 🛠️ Development

```bash
# Install air for hot reload
go install github.com/air-verse/air@latest

# Run in development mode
cd backend
air
```

## 📦 Build

```bash
cd backend
go build -o sunshine.exe
./sunshine.exe
```

## 🐳 Docker

```bash
cd backend
docker build -t sunshine-api .
docker run -p 3000:3000 --env-file .env sunshine-api
```

---

**Made with ❤️ using Golang & Gin**

