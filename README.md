# Sunshine - ระบบจัดการมอเตอร์ไซค์

Go (Gin) + Next.js + PostgreSQL/MySQL พร้อม CI/CD

---

## 🌐 Services & Ports

| Service | URL | Login |
|---------|-----|-------|
| **Backend API** | http://10.10.10.68:3008 | - |
| **Frontend** | http://10.10.10.68:3009 | - |
| **Grafana** | http://10.10.10.68:3010 | admin / admin123 |
| **Prometheus** | http://10.10.10.68:9090 | - |
| **phpMyAdmin** | http://10.10.10.68:8080 | - |
| **pgAdmin** | http://10.10.10.68:8081 | sun@sun.com / sun |
| **PostgreSQL** | 10.10.10.68:55432 | sun / sun |
| **MySQL** | 10.10.10.68:3306 | sun / sun |

---

## 🗄️ Database

**PostgreSQL** - `sunshine` (ข้อมูลหลัก)
- Motorcycles, sales, stock, menus, insurance, premiums

**MySQL** - `intranet` (Authentication)
- Account management

---

## 🚀 Quick Deploy

```bash
cd /home/ukhbox/sunshine/docker

# Start all
docker network create sunshine 2>/dev/null || true
docker compose -f docker-compose.infra.yml up -d
docker compose -f docker-compose.backend.yml up -d
docker compose -f docker-compose.frontend.yml up -d

# Check status
docker ps | grep sunshine
```

---

## 📡 API Endpoints

📄 **Full Documentation**: [backend/API.md](backend/API.md)  
📮 **Postman Collection**: [backend/Sunshine-API.postman_collection.json](backend/Sunshine-API.postman_collection.json)

```
POST /auth/login          # Login
GET  /me                  # User info
GET  /motorcycles         # Motorcycles CRUD
GET  /motorcycles/brands  # Brands, types, grades, colors, models
GET  /premiums            # Premiums CRUD
GET  /sales               # Sales CRUD
GET  /stock/items         # Stock management
GET  /health              # Health check
GET  /metrics             # Prometheus metrics
```

---

## 🏗️ Architecture

```
sunshine/
├── backend/          # Go + Gin API
│   ├── entities/     # Models
│   ├── handlers/     # Controllers
│   ├── repositories/ # Data access
│   ├── services/     # Business logic (JWT)
│   └── middleware/   # Auth, CORS, Metrics
├── frontend/         # Next.js
└── docker/           # Docker Compose files
```

**Flow**: HTTP → Middleware → Handler → Repository → Database

---

## ⚙️ Environment Variables

```env
DATABASE_URL=postgres://sun:sun@sunshine-postgres:5432/sunshine?sslmode=disable
ACCOUNT_DATABASE_URL=sun:sun@tcp(sunshine-mysql:3306)/intranet
JWT_SECRET=your-secret-key-min-32-characters-long!!
PORT=3008
```

---

## 🔄 CI/CD

Push to `main` → Auto deploy:

```
build:backend + build:frontend → deploy
```

Pipeline จะ build image → push registry → deploy to server (3008, 3009)

---

## 🧪 Development

```bash
# Local run
cd backend
go run main.go

# Docker
docker build -t sunshine-backend .
docker run -p 3008:3008 --env-file .env sunshine-backend
```

---

## 📋 Useful Commands

```bash
# Docker
docker compose up -d                      # Start
docker compose down                       # Stop
docker compose logs -f backend            # Logs
docker compose restart backend            # Restart

# Database
docker exec sunshine-postgres psql -U sun -d sunshine -c "\dt"
docker exec sunshine-mysql mysql -u sun -psun intranet -e "SHOW TABLES;"
```

---

## 🔐 Security (Production)

- เปลี่ยน JWT_SECRET และ passwords
- Enable HTTPS
- จำกัด network exposure
- Enable auth ใน Prometheus/Grafana
# Sunshine - ระบบจัดการมอเตอร์ไซค์

ระบบจัดการมอเตอร์ไซค์ครบวงจร พัฒนาด้วย Go (Gin) + Next.js พร้อม CI/CD บน GitLab

---

## Services & Ports

| Service | URL | รายละเอียด |
|---------|-----|------------|
| **Backend API** | http://10.10.10.68:3008 | Go + Gin |
| **Frontend** | http://10.10.10.68:3009 | Next.js |
| **Grafana** | http://10.10.10.68:3010 | admin / admin123 |
| **Prometheus** | http://10.10.10.68:9090 | Metrics |
| **phpMyAdmin** | http://10.10.10.68:8080 | MySQL GUI |
| **pgAdmin** | http://10.10.10.68:8081 | sun@sun.com / sun |
| **MySQL** | 10.10.10.68:3306 | sun / sun |
| **PostgreSQL** | 10.10.10.68:55432 | sun / sun |

---

## Database

**PostgreSQL** (`sunshine` database) — ข้อมูลหลักของระบบ
- motorcycles, brands, types, grades, colors, models
- sell, stock_items, branches, warehouses
- menus, user_menus, insurance

**MySQL** (`intranet` database) — ข้อมูล account/auth
- account (ข้อมูลพนักงาน)

---

## CI/CD

Push code ไป branch `main` → **GitLab Pipeline** รันอัตโนมัติ:

```
build:backend   ──┐
                   ├──► deploy (infra → backend → frontend)
build:frontend  ──┘

deploy:infra  (manual)
```

**Pipeline จะ:**
1. Build Docker image backend + frontend
2. Push image ไป GitLab Registry
3. rsync ไฟล์ไป server
4. Start infra (mysql, postgres, grafana, prometheus)
5. Deploy backend port 3008
6. Deploy frontend port 3009
7. แสดง health check + DB tables + logs

---

## โครงสร้างโปรเจกต์

```
sunshine/
├── backend/          # Go + Gin API
│   ├── entities/     # Database models
│   ├── handlers/     # HTTP handlers
│   ├── repositories/ # Database queries
│   ├── services/     # Business logic (JWT)
│   └── middleware/   # Auth, CORS, Prometheus
├── frontend/         # Next.js
│   ├── app/          # Pages + API routes
│   └── lib/          # Services, types, config
└── docker/           # Docker Compose files
    ├── docker-compose.backend.yml
    ├── docker-compose.frontend.yml
    └── docker-compose.infra.yml
```

---

## Quick Deploy (manual)

```bash
cd /home/ukhbox/sunshine/docker

# Start infra
docker network create sunshine 2>/dev/null || true
docker compose -f docker-compose.infra.yml up -d

# Start backend
docker compose -f docker-compose.backend.yml up -d

# Start frontend
docker compose -f docker-compose.frontend.yml up -d

# Check status
docker ps | grep sunshine
```

---

## API Endpoints หลัก

```
POST /auth/login          # Login
POST /auth/logout         # Logout
GET  /me                  # User info
GET  /health              # Health check
GET  /metrics             # Prometheus metrics

GET  /motorcycles         # รายการมอเตอร์ไซค์
GET  /motorcycles/brands  # ยี่ห้อ
GET  /motorcycles/types   # ประเภท
GET  /sales               # การขาย
GET  /stock/items         # Stock
GET  /menus/me            # เมนูของ user
```

---

## Environment Variables (Backend)

```env
DATABASE_URL=postgres://sun:sun@sunshine-postgres:5432/sunshine?sslmode=disable
ACCOUNT_DATABASE_URL=sun:sun@tcp(sunshine-mysql:3306)/intranet
JWT_SECRET=your-secret-key-min-32-characters-long!!
PORT=3008
```

- ✅ **PostgreSQL** Database (with optional MySQL support)
- ✅ **RESTful API** with Clean Architecture
- ✅ **Docker Compose** - One-command deployment
- ✅ **Prometheus Metrics** - Full observability
- ✅ **Grafana Dashboard** - Pre-configured monitoring
- ✅ **pgAdmin + phpMyAdmin** - Database management
- ✅ **Account Management API**

## 📦 Quick Start with Docker Compose

### Windows
```powershell
.\deploy-docker.ps1
```

### Linux/Mac
```bash
chmod +x deploy-docker.sh
./deploy-docker.sh
```

**หรือ manual:**
```bash
docker compose up -d --build
```

## 🌐 Access Services

| Service | URL | Credentials |
|---------|-----|-------------|
| **Backend API** | http://10.10.10.68:3008 | - |
| **Grafana Dashboard** | http://10.10.10.68:3001 | admin / admin123 |
| **Prometheus** | http://10.10.10.68:9090 | - |
| **pgAdmin** | http://10.10.10.68:8081 | sun@sun.com / sun |
| **PostgreSQL** | 10.10.10.68:5432 | sun / sun |

## 📊 Monitoring & Observability

### Grafana Dashboard
เปิด http://10.10.10.68:3001 เพื่อดู real-time monitoring:
- Request Rate & Response Time (p95, p99)
- Error Rate %
- Memory & CPU Usage
- Database Connection Pool
- Active Backend Instances

Dashboard จะถูก import อัตโนมัติเมื่อรัน Docker Compose

### Prometheus Metrics
Backend expose metrics ที่ `/metrics` endpoint:
- HTTP request metrics (rate, duration, status codes)
- Database connection pool metrics
- Go runtime metrics (memory, goroutines, GC)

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
- **MySQL**: `10.10.10.68:3306` (user: `sun`, pass: `sun`)
- **phpMyAdmin**: http://10.10.10.68:8080
- **PostgreSQL**: `10.10.10.68:5432` (user: `sun`, pass: `sun`)
- **pgAdmin**: http://10.10.10.68:8081 (email: `sun@sun.com`, pass: `sun`)


### JWT Features
- **Token Expiration**: 24 ชั่วโมง
- **Server-side Revocation**: token ที่ logout จะใช้งานไม่ได้ทันที
- **Single SesConfiguration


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

---

## Documentation

- **[Docker Deployment Guide](DOCKER_DEPLOYMENT.md)** - Complete deployment guide with monitoring

## 🛠️ Development

### Run Locally (without Docker)
```bash
cd backend
cp .env.example .env
# แก้ไข .env ตามต้องการ
go run main.go
```

### Build Binary
```bash
cd backend
go build -o sunshine-backend .
./sunshine-backend
```

## 🔧 Configuration

แก้ไข `docker-compose.yml` หรือ `backend/.env`:
```env
DATABASE_URL=postgres://sun:sun@postgres:5432/sunshine
JWT_SECRET=your-secret-key-min-32-characters-long!!
PORT=3000
```

## 📋 Useful Commands

```bash
# Docker Compose
docker compose up -d              # Start all services
docker compose down               # Stop all services
docker compose logs -f backend    # View logs
docker compose restart backend    # Restart backend
docker compose ps                 # View status

# Backend only
docker compose up -d postgres     # Start DB only
cd backend && go run main.go      # Run backend locally
```

## 🔐 Security Notes

**สำหรับ Production:**
- เปลี่ยน JWT_SECRET และ passwords ทั้งหมด
- เปิดใช้งาน HTTPS
- จำกัด network exposure
- ใช้ secrets management
- Enable authentication ใน Prometheus/Grafana

---

**Made with ❤️ ง่วงมาก Golang & Gin**
