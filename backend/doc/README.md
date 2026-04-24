# Sunshine Backend API

REST API สำหรับระบบจัดการมอเตอร์ไซค์ สร้างด้วย **Go + Gin Framework**

## Documentation

- **[../SYSTEM-OVERVIEW.md](../SYSTEM-OVERVIEW.md)** - High-level system overview and design decisions
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - สถาปัตยกรรมและการทำงานของ backend แบบละเอียด
- **[API-ENDPOINTS.md](API-ENDPOINTS.md)** - เอกสารอธิบาย API endpoints ทุกเส้นอย่างละเอียด
- **[SECURITY-REDIS-JWT.md](SECURITY-REDIS-JWT.md)** - ระบบ JWT authentication และ Redis session
- **[shared/REQUEST_EXAMPLES.md](shared/REQUEST_EXAMPLES.md)** - ตัวอย่างการใช้ common request/response types

## Quick Start

### 1. ติดตั้ง Dependencies
```bash
go mod tidy
```

### 2. ตั้งค่า Environment Variables
สร้างไฟล์ `.env`:
```env
DATABASE_URL=postgres://sun:sun@localhost:5432/sunshine?sslmode=disable
ACCOUNT_DATABASE_URL=sun:sun@tcp(localhost:3306)/intranet
REDIS_URL=redis://localhost:6379/0
JWT_SECRET=your-secret-key-minimum-32-characters-long
PORT=3008
```

### 3. เริ่ม Infrastructure (PostgreSQL, MySQL, Redis)
```bash
cd ../docker
docker compose -f docker-compose.infra.yml up -d
```

### 4. รัน Backend
```bash
go run main.go
```

Backend จะเริ่มที่ `http://localhost:3008`

## Architecture

```text
Client → Middleware → Handler → Service → Repository → Database
         (CORS)        (HTTP)     (Logic)   (Data)      (PostgreSQL/MySQL/Redis)
         (Auth)
         (Permission)
```

**Layers:**
- **Handler**: รับ HTTP request, ส่ง response
- **Service**: Business logic ซับซ้อน
- **Repository**: Data access, CRUD operations
- **Middleware**: Authentication, Authorization, CORS, Rate limiting

ดูรายละเอียดเพิ่มเติมใน [ARCHITECTURE.md](ARCHITECTURE.md)

## Project Structure

```
backend/
├── main.go                  # Entry point
├── config/                  # Configuration
├── database/                # Database connections & migrations
├── dto/                     # Data Transfer Objects (Request/Response)
├── entities/                # GORM models (Database tables)
├── handlers/                # HTTP handlers (Controllers)
├── middleware/              # Middleware (Auth, CORS, Permission)
├── repositories/            # Data access layer
├── routes/                  # Route registration
├── services/                # Business logic
├── shared/                  # Common utilities & helpers
├── test/                    # Tests
└── tools/                   # Development tools
```

## Key Features

### 1. Multi-Database Support
- **PostgreSQL**: Business data (motorcycles, premiums, stock, menus)
- **MySQL**: Account source (users, authentication)
- **Redis**: JWT session store (active/revoked tokens)

### 2. JWT Authentication
- Token-based authentication
- Redis session management
- Automatic token revocation on logout
- Refresh token support

### 3. Menu-Based Permissions
- ACL (Access Control List) ตามเมนู
- 7 action types: `view`, `create`, `update`, `delete`, `export`, `print`, `approve`
- Database-driven (100% from `mn_menus` table)

### 4. Standardized Response Handling
ใช้ `shared.Respond*()` helpers:
```go
shared.RespondOK(c, data)
shared.RespondError(c, statusCode, message)
shared.RespondBadRequest(c, err)
shared.RespondNotFound(c, message)
shared.RespondUnauthorized(c, message)
shared.RespondForbidden(c, message)
shared.RespondWithPagination(c, data, pagination)
```

### 5. Common Request/Response Types
- `PaginationRequest`, `SearchRequest`, `IDsRequest`
- `ErrorResponse`, `SuccessResponse`, `DataResponse`
- `GetPaginationParams()`, `CalculatePagination()`

## API Endpoints

### Authentication
```
POST   /auth/login          # Login
POST   /auth/refresh        # Refresh token
POST   /auth/logout         # Logout (revoke token)
GET    /me                  # Current user info
GET    /auth/session        # Session info
```

### Accounts
```
GET    /accounts            # List accounts
GET    /accounts/:id        # Get account by ID
PUT    /accounts/:id/profile # Update profile
PUT    /accounts/:id/role   # Update role (admin only)
```

### Menus & Permissions
```
GET    /menus/me            # Current user menus
GET    /menus/check/:code   # Check menu access
POST   /menus/seed          # Seed default menus

GET    /permissions/menus           # List all menus (admin)
POST   /permissions/menus           # Create menu (admin)
PUT    /permissions/menus/:id       # Update menu (admin)
DELETE /permissions/menus/:id       # Delete menu (admin)
GET    /permissions/accounts        # List account permissions (admin)
POST   /permissions/accounts/permissions # Set permissions (admin)
```

### Motorcycles
```
GET    /motorcycles         # List all
GET    /motorcycles/:id     # Get by ID
POST   /motorcycles         # Create
PUT    /motorcycles/:id     # Update
DELETE /motorcycles/:id     # Delete

# Master Data
GET/POST/PUT/DELETE /motorcycles/brands
GET/POST/PUT/DELETE /motorcycles/types
GET/POST/PUT/DELETE /motorcycles/models
GET/POST/PUT/DELETE /motorcycles/grades
GET/POST/PUT/DELETE /motorcycles/colers
```

### Other Modules
```
/premiums           # Premium management
/products/types     # Product types
/sales              # Sales
/stock/branches     # Branch management
/stock/warehouses   # Warehouse management
/stock/items        # Stock items
```

### System
```
GET    /health             # Health check
```

## Authentication Flow

1. **Login**: `POST /auth/login` → รับ JWT token
2. **Protected Routes**: ส่ง `Authorization: Bearer {token}` ใน header
3. **Token Validation**: ตรวจสอบกับ Redis ทุก request
4. **Permission Check**: ตรวจสอบสิทธิ์จาก `mn_user_menus`
5. **Logout**: `POST /auth/logout` → Revoke token ใน Redis

## Testing

### Run All Tests
```bash
go test ./...
```

### Permission Tests
```bash
cd test
go test -v
```

### Manual Testing
ใช้ Postman collection: [postman/Sunshine-API.postman_collection.json](../postman/Sunshine-API.postman_collection.json)

## Development Tools

### Check Entities
ตรวจสอบ entities และตารางในฐานข้อมูล:
```bash
cd tools
go run check-entities.go
```

แสดง:
- รายการ entities ทั้งหมด (17 entities)
- ชื่อตารางในฐานข้อมูล
- สถานะว่าตารางไหนสร้างแล้ว

## Dependencies

### Main
- **Gin**: HTTP framework
- **GORM**: ORM for PostgreSQL/MySQL
- **Redis**: Session store
- **JWT-Go**: JWT authentication
- **godotenv**: Environment variables

### Install
```bash
go get github.com/gin-gonic/gin
go get gorm.io/gorm
go get gorm.io/driver/postgres
go get gorm.io/driver/mysql
go get github.com/redis/go-redis/v9
go get github.com/golang-jwt/jwt/v5
go get github.com/joho/godotenv
```

## Docker Deployment

### Build & Run
```bash
# Build
docker build -t sunshine-backend .

# Run
docker compose -f ../docker/docker-compose.backend.yml up -d
```

### Environment in Docker
Docker Compose จะ override database hosts:
- `localhost` → `sunshine-postgres`
- `localhost` → `sunshine-mysql`
- `localhost` → `sunshine-redis`

## Common Issues

### Redis Connection Failed
```bash
# Check Redis
docker ps | grep redis

# Start Redis
docker compose -f ../docker/docker-compose.infra.yml up -d sunshine-redis
```

### 401 Unauthorized
- Token expired → Login ใหม่
- Invalid token → Check Authorization header
- Redis down → Start Redis

### 403 Forbidden
```sql
-- Grant permission
INSERT INTO mn_user_menus (acc_user, menu_id, can_view, can_create, can_update, can_delete)
SELECT '67165', id, true, true, true, true
FROM mn_menus WHERE code = 'motorcycles';
```

## Further Reading

- [ARCHITECTURE.md](ARCHITECTURE.md) - Architecture deep dive
- [SECURITY-REDIS-JWT.md](SECURITY-REDIS-JWT.md) - JWT & Redis details
- [shared/REQUEST_EXAMPLES.md](shared/REQUEST_EXAMPLES.md) - Request/Response examples
- [../CHANGELOG.md](../CHANGELOG.md) - Version history
- [../README.md](../README.md) - Project overview

## Contributing

### Code Style
- ใช้ `shared.Respond*()` helpers สำหรับ response
- ตั้งชื่อ package: `{domain}repo`, `{domain}service`, `{domain}dto`
- แยก layer ชัดเจน: handler → service → repository
- Error handling: return error, ให้ handler จัดการ

### Adding New Module

1. **Create Entity** (`entities/{module}/`)
2. **Create DTO** (`dto/{module}/dto.go`)
3. **Create Repository** (`repositories/{module}/repository.go`)
4. **Create Handler** (`handlers/{module}/handler.go`)
5. **Create Routes** (`handlers/{module}/routes.go`)
6. **Register Routes** (`routes/router.go`)
7. **Add Migration** (`database/migratesGORM.go`)

## License

Proprietary - Sunshine Project
