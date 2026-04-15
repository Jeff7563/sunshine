# Sunshine Backend API

Go + Gin REST API สำหรับระบบจัดการมอเตอร์ไซค์

**Server IP**: `http://10.10.10.68:3008`

---

## 🚀 Quick Start

### Development
```bash
# ติดตั้ง dependencies
go mod download

# รัน server
go run main.go

# หรือใช้ Air สำหรับ hot reload
air
```

### Docker
```bash
# Build
docker build -t sunshine-backend .

# Run
docker run -p 3008:3008 --env-file .env sunshine-backend
```

---

## 📡 API Endpoints

**Base URL**: `http://10.10.10.68:3008`

### Quick Reference

| Module | Endpoint | Description |
|--------|----------|-------------|
| **Auth** | `POST /auth/login` | Login |
| | `POST /auth/logout` | Logout |
| | `GET /me` | Current user info |
| **Accounts** | `GET /accounts` | List all accounts |
| | `GET /accounts/:id` | Get account by ID |
| **Menus** | `GET /menus/me` | My menus |
| | `GET /menus` | All menus (admin) |
| | `POST /menus` | Create menu |
| | `PUT /menus/:id` | Update menu |
| | `DELETE /menus/:id` | Delete menu |
| **Motorcycles** | `GET /motorcycles` | List motorcycles |
| | `GET /motorcycles/:id` | Get motorcycle |
| | `POST /motorcycles` | Create motorcycle |
| | `PUT /motorcycles/:id` | Update motorcycle |
| | `DELETE /motorcycles/:id` | Delete motorcycle |
| | `GET /motorcycles/brands` | Brands CRUD |
| | `GET /motorcycles/types` | Types CRUD |
| | `GET /motorcycles/grades` | Grades CRUD |
| | `GET /motorcycles/colers` | Colors CRUD |
| | `GET /motorcycles/models` | Models CRUD |
| **Premiums** | `GET /premiums` | List premiums |
| | `POST /premiums` | Create premium |
| | `PUT /premiums/:id` | Update premium |
| | `DELETE /premiums/:id` | Delete premium |
| **Products** | `GET /products/types` | Product types CRUD |
| **Sales** | `GET /sales` | List sales |
| | `POST /sales` | Create sale |
| **Stock** | `GET /stock/branches` | Branches CRUD |
| | `GET /stock/warehouses` | Warehouses CRUD |
| | `GET /stock/items` | Stock items CRUD |
| **Monitoring** | `GET /health` | Health check |
| | `GET /metrics` | Prometheus metrics |

📄 **Full API Documentation**: [API.md](./API.md)  
📮 **Postman Collection**: [Sunshine-API.postman_collection.json](./Sunshine-API.postman_collection.json)

---

## 🔐 Authentication

ใช้ JWT Bearer Token:

```bash
# 1. Login
curl -X POST http://10.10.10.68:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'

# Response: {"token": "eyJhbGc...", "user": {...}}

# 2. Use token in requests
curl http://10.10.10.68:3008/motorcycles \
  -H "Authorization: Bearer eyJhbGc..."
```

---

## 📁 Project Structure

```
backend/
├── main.go              # Entry point
├── config/              # Configuration
│   └── config.go
├── database/            # Database connection
│   └── database.go
├── entities/            # Data models
│   ├── auth.go
│   ├── accounts/
│   ├── motorcycles/
│   ├── premiums/
│   ├── product/
│   ├── sell/
│   └── stock/
├── handlers/            # HTTP handlers (Controllers)
│   ├── auth/
│   ├── account/
│   ├── menu/
│   ├── motorcycles/
│   ├── premiums/
│   ├── product/
│   ├── sell/
│   └── stock/
├── repositories/        # Data access layer
│   ├── account_repository.go
│   ├── menu_repository.go
│   ├── motorcycles_repository.go
│   ├── premium_repository.go
│   ├── product_repository.go
│   ├── sell_repository.go
│   └── stock_repository.go
├── services/            # Business logic
│   └── jwt_service.go
├── middleware/          # HTTP middleware
│   ├── auth.go
│   ├── cors.go
│   ├── menu_admin.go
│   └── prometheus.go
└── routes/              # Route configuration
    └── router.go
```

---

## 🗄️ Database

### PostgreSQL (Primary) - `sunshine`
- Motorcycles, brands, types, grades, colors, models
- Sales, stock items, branches, warehouses
- Menus, user permissions, insurance, premiums

**Connection**: `postgres://sun:sun@10.10.10.68:55432/sunshine?sslmode=disable`

### MySQL (Auth) - `intranet`
- Account management

**Connection**: `sun:sun@tcp(10.10.10.68:3306)/intranet`

---

## 🔧 Environment Variables

```env
# Database
DATABASE_URL=postgres://sun:sun@sunshine-postgres:5432/sunshine?sslmode=disable
ACCOUNT_DATABASE_URL=sun:sun@tcp(sunshine-mysql:3306)/intranet

# JWT
JWT_SECRET=your-secret-key-min-32-characters-long!!

# Server
PORT=3008
GIN_MODE=release
```

---

## 📦 Dependencies

```go
github.com/gin-gonic/gin           // Web framework
github.com/golang-jwt/jwt/v5       // JWT authentication
gorm.io/gorm                       // ORM
gorm.io/driver/postgres            // PostgreSQL driver
gorm.io/driver/mysql               // MySQL driver
github.com/prometheus/client_golang // Metrics
golang.org/x/crypto                // Bcrypt
```

---

## 📊 Monitoring

### Prometheus Metrics
```bash
curl http://10.10.10.68:3008/metrics
```

**Metrics available:**
- HTTP request rate, duration, status codes
- Database connection pool stats
- Go runtime metrics (memory, goroutines)

### Grafana Dashboard
- **URL**: http://10.10.10.68:3010
- **Credentials**: admin / admin123
- Dashboard auto-imported with request rates, error rates, latency percentiles

---

## 🧪 Testing APIs

### Using cURL
```bash
# Health check
curl http://10.10.10.68:3008/health

# Login
curl -X POST http://10.10.10.68:3008/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'

# Get motorcycles (with auth)
curl http://10.10.10.68:3008/motorcycles \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman
1. Import `Sunshine-API.postman_collection.json`
2. Set environment variable:
   - `base_url` = `http://10.10.10.68:3008`
3. Run "Login" request first (token auto-saved)
4. All other requests will use the token automatically

---

## 🏗️ Architecture

```
HTTP Request
    ↓
Middleware (CORS, Auth, Prometheus)
    ↓
Handler (Controller)
    ↓
Repository (Data Access)
    ↓
Database (PostgreSQL/MySQL)
```

**Principles:**
- Clean Architecture
- Repository Pattern
- Dependency Injection
- JWT Authentication with revocation
- Prometheus instrumentation

---

## 🚢 Deployment

### GitLab CI/CD
Push to `main` branch triggers automatic deployment:

```yaml
build:backend → deploy (port 3008)
```

### Manual Deploy
```bash
cd /home/ukhbox/sunshine/docker
docker compose -f docker-compose.backend.yml up -d
```

---

## 📝 Development Notes

### Adding New Entity

1. **Create entity** in `entities/`
2. **Create repository** in `repositories/`
3. **Create handlers** in `handlers/{name}/`
   - `handler.go` - CRUD methods
   - `routes.go` - Route registration
4. **Register routes** in `routes/router.go`

### Example: Adding "Insurance" CRUD

```go
// 1. entities/insurance/insurance.go
type Insurance struct {
    InsuranceID   int
    InsuranceName string
    Price         float64
}

// 2. repositories/insurance_repository.go
func (r *InsuranceRepository) GetAll() ([]Insurance, error) {...}

// 3. handlers/insurance/handler.go
func (h *Handler) GetAll(c *gin.Context) {...}

// 4. handlers/insurance/routes.go
func RegionsRoutes(protected *gin.RouterGroup) {...}

// 5. routes/router.go
insurancehandler.RegionsRoutes(protected)
```

---

## 🐛 Troubleshooting

### Database Connection Failed
```bash
# Check PostgreSQL
docker exec sunshine-postgres psql -U sun -d sunshine -c "\dt"

# Check MySQL  
docker exec sunshine-mysql mysql -u sun -psun intranet -e "SHOW TABLES;"
```

### JWT Token Invalid
- Check `JWT_SECRET` matches between backend instances
- Token expires after 24 hours by default
- Logout invalidates token immediately

### CORS Errors
- CORS middleware allows all origins in development
- Configure specific origins in production

---

## 📞 Support

- **GitLab**: [Sunshine Backend Repository]
- **API Version**: 1.0
- **Server**: 10.10.10.68:3008
- **Monitoring**: http://10.10.10.68:3010
