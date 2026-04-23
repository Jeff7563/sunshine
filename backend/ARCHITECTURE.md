# Backend Architecture - Sunshine API

## Overview

Backend ของ Sunshine เป็น REST API ที่สร้างด้วย **Go + Gin Framework** ใช้สถาปัตยกรรมแบบ **Layered Architecture** แบ่งชั้นงานชัดเจน เพื่อให้โค้ดอ่านง่าย แก้ไขง่าย และทดสอบได้

```text
┌─────────────────────────────────────────────────────┐
│                   Client (Browser/App)              │
└─────────────────────┬───────────────────────────────┘
                      │ HTTP Request
                      ↓
┌─────────────────────────────────────────────────────┐
│                 Middleware Layer                     │
│  - CORS                                             │
│  - Rate Limit                                       │
│  - Auth (JWT Validation)                            │
│  - Permission Check                                 │
└─────────────────────┬───────────────────────────────┘
                      │
                      ↓
┌─────────────────────────────────────────────────────┐
│                  Handler Layer                       │
│  รับ request, validate input, เรียก service         │
│  ส่ง response กลับ                                  │
└─────────────────────┬───────────────────────────────┘
                      │
                      ↓
┌─────────────────────────────────────────────────────┐
│                  Service Layer                       │
│  Business logic, orchestrate repositories           │
└─────────────────────┬───────────────────────────────┘
                      │
                      ↓
┌─────────────────────────────────────────────────────┐
│                Repository Layer                      │
│  Data access, CRUD operations, Query database       │
└─────────────────────┬───────────────────────────────┘
                      │
                      ↓
┌─────────────────────────────────────────────────────┐
│              Database & External Services           │
│  - PostgreSQL (business data)                       │
│  - MySQL (accounts)                                 │
│  - Redis (JWT sessions)                             │
└─────────────────────────────────────────────────────┘
```

---

## Request Flow (ตัวอย่าง: GET /motorcycles)

### 1. Client ส่ง Request

```http
GET /motorcycles HTTP/1.1
Host: 10.10.10.68:3008
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### 2. ผ่าน Middleware Stack

```go
// 1. CORS Middleware
middleware.CORSMiddleware() 
// ตรวจสอบ origin, headers, methods

// 2. Auth Middleware
middleware.AuthMiddleware(jwtService)
// - ตรวจสอบ Authorization header
// - Validate JWT token กับ Redis
// - Extract user info จาก token
// - Set context: user_id, username, AccUser

// 3. Permission Middleware (ถ้า route ต้องการ)
middleware.RequirePermission("motorcycles", "view")
// - ตรวจสอบสิทธิ์จาก mn_user_menus
// - ดูว่า user มี can_view = true หรือไม่
```

### 3. Handler รับ Request

```go
// handlers/motorcycles/handler.go
func (h *Handler) GetAllMotorcycles(c *gin.Context) {
    // 1. Call repository
    motorcycles, err := h.repo.GetAllMotorcycles()
    if err != nil {
        // 2. ถ้า error ใช้ shared helper
        shared.RespondInternalError(c, err)
        return
    }
    
    // 3. ถ้าสำเร็จ ส่ง response
    shared.RespondOK(c, motorcycles)
}
```

### 4. Repository Query Database

```go
// repositories/motorcycles/repository.go
func (r *MotorcyclesRepository) GetAllMotorcycles() ([]*entities.Motorcycles, error) {
    var motorcycles []*entities.Motorcycles
    
    // ใช้ GORM query PostgreSQL
    if err := r.db.Find(&motorcycles).Error; err != nil {
        return nil, err
    }
    
    return motorcycles, nil
}
```

### 5. Response กลับไป Client

```json
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "id": 1,
    "name": "Honda Wave 125i",
    "brand_id": 1,
    "type_id": 2,
    ...
  }
]
```

---

## Folder Structure & Responsibilities

### `/handlers`
**หน้าที่:** รับ HTTP request, validate input, เรียก service/repository, ส่ง response

**ตัวอย่าง:** `handlers/motorcycles/handler.go`
```go
// Handler struct เก็บ dependencies
type Handler struct {
    repo *motorcyclesrepo.MotorcyclesRepository
}

// HTTP handlers
func (h *Handler) GetAllMotorcycles(c *gin.Context)
func (h *Handler) GetMotorcycleByID(c *gin.Context)
func (h *Handler) CreateMotorcycle(c *gin.Context)
func (h *Handler) UpdateMotorcycle(c *gin.Context)
func (h *Handler) DeleteMotorcycle(c *gin.Context)
```

**Key Points:**
- ใช้ `c *gin.Context` เป็น parameter
- Bind JSON request: `c.ShouldBindJSON(&req)`
- ใช้ `shared.Respond*()` helpers ส่ง response
- ไม่มี business logic ซับซ้อน (ส่งต่อให้ service/repository)

---

### `/repositories`
**หน้าที่:** Data access layer - CRUD operations, Query database

**ตัวอย่าง:** `repositories/motorcycles/repository.go`
```go
type MotorcyclesRepository struct {
    db *gorm.DB
}

// CRUD methods
func (r *MotorcyclesRepository) GetAllMotorcycles() ([]*entities.Motorcycles, error)
func (r *MotorcyclesRepository) GetMotorcycleByID(id int) (*entities.Motorcycles, error)
func (r *MotorcyclesRepository) CreateMotorcycle(m *entities.Motorcycles) error
func (r *MotorcyclesRepository) UpdateMotorcycle(m *entities.Motorcycles) error
func (r *MotorcyclesRepository) DeleteMotorcycle(id int) error
```

**Key Points:**
- ใช้ GORM ORM สำหรับ query database
- Return entities และ error
- ไม่มี HTTP logic (ไม่รู้จัก gin.Context)
- Query ซับซ้อน เช่น JOIN, aggregate อยู่ที่นี่

---

### `/services`
**หน้าที่:** Business logic, orchestrate repositories, complex operations

**ตัวอย่าง:** `services/auth/jwt_service.go`
```go
type JWTService struct {
    secret []byte
    redis  *redis.Client
}

// JWT operations
func (s *JWTService) GenerateToken(...) (string, error)
func (s *JWTService) ValidateToken(token string) (*Claims, error)
func (s *JWTService) RefreshToken(oldToken string) (string, error)
func (s *JWTService) RevokeToken(token string) error
```

**Key Points:**
- Complex business logic อยู่ที่นี่
- Coordinate หลาย repositories
- ไม่มี HTTP logic
- ตัวอย่าง: JWT generation/validation, menu permission checks

---

### `/middleware`
**หน้าที่:** ประมวลผล request ก่อนถึง handler

**Middleware ที่มี:**

#### 1. `cors.go` - CORS Policy
```go
func CORSMiddleware() gin.HandlerFunc {
    // Allow cross-origin requests
    // Set headers: Access-Control-Allow-Origin, Methods, Headers
}
```

#### 2. `auth.go` - JWT Authentication
```go
func AuthMiddleware(jwtService *authservice.JWTService) gin.HandlerFunc {
    return func(c *gin.Context) {
        // 1. ตรวจ Authorization header
        // 2. Validate JWT token
        // 3. Check token ใน Redis (revoked?)
        // 4. Set user info ใน context
        c.Set("user_id", claims.UserID)
        c.Set("username", claims.Username)
        c.Next()
    }
}
```

#### 3. `permission.go` - Permission Check
```go
func RequirePermission(menuCode, action string) gin.HandlerFunc {
    return func(c *gin.Context) {
        // 1. ดึง username จาก context
        // 2. Query mn_user_menus ตาม menuCode
        // 3. ตรวจสอบ action (view/create/update/delete)
        // 4. ถ้าไม่มีสิทธิ์ -> 403 Forbidden
    }
}
```

#### 4. `rate_limit.go` - Rate Limiting
```go
func RateLimitMiddleware(requests int, duration time.Duration) gin.HandlerFunc {
    // จำกัดจำนวน requests ต่อช่วงเวลา
}
```

---

### `/entities`
**หน้าที่:** GORM models - โครงสร้างตารางในฐานข้อมูล

**ตัวอย่าง:** `entities/motorcycles/motorcycles.go`
```go
type Motorcycles struct {
    gorm.Model
    ID          uint      `gorm:"primaryKey" json:"id"`
    Name        string    `gorm:"size:200" json:"name"`
    BrandID     uint      `json:"brand_id"`
    TypeID      uint      `json:"type_id"`
    ModelID     uint      `json:"model_id"`
    GradeID     uint      `json:"grade_id"`
    ColerID     uint      `json:"coler_id"`
    Price       float64   `json:"price"`
    Status      string    `json:"status"`
    CreatedAt   time.Time `json:"created_at"`
    UpdatedAt   time.Time `json:"updated_at"`
}

// Table name
func (Motorcycles) TableName() string {
    return "motorcycles"
}
```

**Key Points:**
- Struct tags สำหรับ GORM และ JSON serialization
- `gorm.Model` มี ID, CreatedAt, UpdatedAt, DeletedAt (soft delete)
- ตั้งชื่อตารางด้วย `TableName()` method

---

### `/dto`
**หน้าที่:** Data Transfer Objects - โครงสร้างสำหรับ request/response

**ตัวอย่าง:** `dto/auth/dto.go`
```go
// Request DTO
type LoginRequest struct {
    Username   string `json:"AccUser" binding:"required"`
    Password   string `json:"AccPass" binding:"required"`
    RememberMe bool   `json:"rememberMe"`
}

// Response DTO
type AuthResponse struct {
    Token   string          `json:"token"`
    Account AccountResponse `json:"account"`
    Menus   []MenuResponse  `json:"menus"`
}
```

**Key Points:**
- `binding:"required"` สำหรับ validation
- แยก Request/Response DTOs จาก entities
- อาจมี fields น้อยกว่า entity (เลือกส่งเฉพาะที่ต้องการ)

---

### `/shared`
**หน้าที่:** Shared utilities, common types, helper functions

**ไฟล์สำคัญ:** `shared/response.go`

```go
// Common Request Types
type PaginationRequest struct { ... }
type SearchRequest struct { ... }
type IDRequest struct { ... }
type IDsRequest struct { ... }

// Response Types
type ErrorResponse struct { ... }
type SuccessResponse struct { ... }
type PaginationResponse struct { ... }
type DataResponse struct { ... }

// Response Helpers
func RespondError(c *gin.Context, statusCode int, message string)
func RespondBadRequest(c *gin.Context, err error)
func RespondNotFound(c *gin.Context, message string)
func RespondInternalError(c *gin.Context, err error)
func RespondUnauthorized(c *gin.Context, message string)
func RespondForbidden(c *gin.Context, message string)
func RespondSuccess(c *gin.Context, message string)
func RespondOK(c *gin.Context, data interface{})
func RespondCreated(c *gin.Context, data interface{})
func RespondWithPagination(c *gin.Context, data interface{}, pagination *PaginationResponse)

// Helpers
func GetPaginationParams(c *gin.Context, defaultPageSize int) PaginationRequest
func CalculatePagination(page, pageSize, totalItems int) *PaginationResponse
```

**ข้อดี:**
- ไม่ต้องเขียน error handling ซ้ำ
- Response format สม่ำเสมอทั้งระบบ
- มี common types ใช้ร่วมกัน

---

### `/routes`
**หน้าที่:** Route registration - รวบรวม routes ทั้งหมด

**ไฟล์หลัก:** `routes/router.go`
```go
func SetupRouter(db *gorm.DB, accountDB *gorm.DB, redisClient *redis.Client) *gin.Engine {
    r := gin.Default()
    
    // Middleware ทั่วไป
    r.Use(middleware.CORSMiddleware())
    
    // Services
    jwtService := authservice.NewJWTService(redisClient)
    menuService := menuservice.NewMenuService(menurepo.NewMenuRepository())
    
    // Handlers
    authHandler := authhandler.NewHandler(jwtService, menuService)
    motorcyclesHandler := motorcycleshandler.NewHandler()
    
    // Public routes (ไม่ต้อง login)
    authhandler.RegionsPublicRoutes(r, authHandler)
    
    // Protected routes (ต้อง login)
    protected := r.Group("")
    protected.Use(middleware.AuthMiddleware(jwtService))
    {
        authhandler.RegionsProtectedRoutes(protected, authHandler)
        motorcycleshandler.RegisterRoutes(protected, motorcyclesHandler)
        // ... other modules
    }
    
    return r
}
```

**แต่ละ module มี routes.go เป็นของตัวเอง:**

`handlers/motorcycles/routes.go`
```go
func RegisterRoutes(r *gin.RouterGroup, handler *Handler) {
    motorcycles := r.Group("/motorcycles")
    {
        // ทุก route ต้อง login และมีสิทธิ์
        motorcycles.Use(middleware.RequirePermission("motorcycles", "view"))
        
        motorcycles.GET("", handler.GetAllMotorcycles)
        motorcycles.GET("/:id", handler.GetMotorcycleByID)
        
        motorcycles.POST("", 
            middleware.RequirePermission("motorcycles", "create"),
            handler.CreateMotorcycle)
            
        motorcycles.PUT("/:id",
            middleware.RequirePermission("motorcycles", "update"),
            handler.UpdateMotorcycle)
            
        motorcycles.DELETE("/:id",
            middleware.RequirePermission("motorcycles", "delete"),
            handler.DeleteMotorcycle)
    }
}
```

---

## Database Connections

### 1. PostgreSQL - Business Data

**ใช้สำหรับ:** 
- ข้อมูลธุรกิจหลัก (motorcycles, premiums, stock, sales)
- ระบบเมนู (mn_menus, mn_user_menus)
- Master data ต่างๆ

**Connection:**
```go
// database/database.go
db, err := gorm.Open(postgres.Open(databaseURL), &gorm.Config{})
```

**Tables:**
- `motorcycles`, `motorcycles_brands`, `motorcycles_types`, ...
- `premiums`, `products`, `sales`, `stock_items`, ...
- `mn_menus`, `mn_user_menus` (menu system)
- `branches`, `warehouses`, `companys`, ...

---

### 2. MySQL - Account Source

**ใช้สำหรับ:**
- ข้อมูล accounts (users)
- Authentication source
- Read-only (ไม่ได้ create/update accounts จาก API นี้)

**Connection:**
```go
// database/database.go
accountDB, err := gorm.Open(mysql.Open(accountDatabaseURL), &gorm.Config{})
```

**Tables:**
- `account` - user accounts, passwords
- `roles` - user roles

---

### 3. Redis - Session Store

**ใช้สำหรับ:**
- JWT active sessions
- Revoked tokens (logout)
- Token blacklist

**Connection:**
```go
// database/redis.go
client := redis.NewClient(&redis.Options{
    Addr: redisURL,
})
```

**Keys:**
- `jwt:session:{token}` - active token
- `jwt:revoked:{token}` - revoked token
- TTL ตาม token expiry

---

## Authentication & Authorization Flow

### 1. Login Flow

```text
Client                Backend                MySQL              Redis
  │                      │                      │                  │
  │── POST /auth/login ─→│                      │                  │
  │   {username,pass}    │                      │                  │
  │                      │                      │                  │
  │                      │── Query account ────→│                  │
  │                      │                      │                  │
  │                      │←── account data ─────│                  │
  │                      │                      │                  │
  │                      │── CheckPassword ─────┤                  │
  │                      │                      │                  │
  │                      │── Generate JWT ──────┼─────────────────→│
  │                      │                      │   Store session  │
  │                      │                      │                  │
  │←── token + account ──│                      │                  │
  │                      │                      │                  │
```

### 2. Protected Request Flow

```text
Client                Backend                PostgreSQL         Redis
  │                      │                      │                  │
  │── GET /motorcycles ─→│                      │                  │
  │   Bearer {token}     │                      │                  │
  │                      │                      │                  │
  │                 ┌────┴─ AuthMiddleware     │                  │
  │                 │    │                      │                  │
  │                 │    │── Validate token ───┼─────────────────→│
  │                 │    │                      │   Check session  │
  │                 │    │                      │                  │
  │                 │    │←─ OK (user_id) ─────┼──────────────────│
  │                 │    │                      │                  │
  │                 └────┤ Set context          │                  │
  │                      │ (user_id, username)  │                  │
  │                      │                      │                  │
  │                 ┌────┴─ PermissionMiddleware                  │
  │                 │    │                      │                  │
  │                 │    │── Check permission ─→│                  │
  │                 │    │   (motorcycles,view) │                  │
  │                 │    │                      │                  │
  │                 │    │←─ has_access=true ───│                  │
  │                 │    │                      │                  │
  │                 └────┤                      │                  │
  │                      │                      │                  │
  │                 ┌────┴─ Handler            │                  │
  │                 │    │                      │                  │
  │                 │    │── Query data ───────→│                  │
  │                 │    │                      │                  │
  │                 │    │←─ motorcycles ───────│                  │
  │                 │    │                      │                  │
  │                 └────┤                      │                  │
  │                      │                      │                  │
  │←─ [motorcycles] ─────│                      │                  │
  │                      │                      │                  │
```

### 3. Logout Flow

```text
Client                Backend                Redis
  │                      │                      │
  │─ POST /auth/logout ─→│                      │
  │   Bearer {token}     │                      │
  │                      │                      │
  │                      │── Revoke token ─────→│
  │                      │   (add to blacklist) │
  │                      │                      │
  │                      │←── OK ───────────────│
  │                      │                      │
  │←─ {message:"ok"} ────│                      │
  │                      │                      │
```

---

## Error Handling Pattern

### ❌ Old Pattern (ไม่ใช้แล้ว)

```go
// ซ้ำซาก ไม่สม่ำเสมอ
c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
c.JSON(http.StatusBadRequest, gin.H{"error": "invalid input"})
c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
```

### ✅ New Pattern (ใช้ shared helpers)

```go
// สม่ำเสมอ อ่านง่าย
shared.RespondInternalError(c, err)
shared.RespondBadRequest(c, err)
shared.RespondNotFound(c, "Resource not found")
shared.RespondUnauthorized(c, "Invalid credentials")
shared.RespondForbidden(c, "Access denied")
```

**Response Format:**
```json
{
  "error": "error message here"
}
```

---

## Response Patterns

### 1. Error Response
```go
shared.RespondError(c, http.StatusBadRequest, "Invalid input")
```
```json
{
  "error": "Invalid input"
}
```

### 2. Success Response
```go
shared.RespondSuccess(c, "Created successfully")
```
```json
{
  "message": "Created successfully"
}
```

### 3. Data Response
```go
shared.RespondOK(c, motorcycles)
```
```json
[
  {"id": 1, "name": "Honda Wave"},
  {"id": 2, "name": "Yamaha Fino"}
]
```

### 4. Created Response
```go
shared.RespondCreated(c, newMotorcycle)
```
```json
HTTP/1.1 201 Created

{
  "id": 123,
  "name": "New Motorcycle",
  ...
}
```

### 5. Pagination Response
```go
pagination := shared.CalculatePagination(page, pageSize, totalItems)
shared.RespondWithPagination(c, items, pagination)
```
```json
{
  "data": [
    {"id": 1, "name": "Item 1"},
    {"id": 2, "name": "Item 2"}
  ],
  "pagination": {
    "page": 2,
    "page_size": 20,
    "total_items": 150,
    "total_pages": 8
  }
}
```

---

## Common Patterns

### 1. CRUD Handler Pattern

```go
// List all
func (h *Handler) GetAll(c *gin.Context) {
    items, err := h.repo.GetAll()
    if err != nil {
        shared.RespondInternalError(c, err)
        return
    }
    shared.RespondOK(c, items)
}

// Get by ID
func (h *Handler) GetByID(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    
    item, err := h.repo.GetByID(id)
    if err != nil {
        shared.RespondNotFound(c, "Item not found")
        return
    }
    shared.RespondOK(c, item)
}

// Create
func (h *Handler) Create(c *gin.Context) {
    var item entities.Item
    if err := c.ShouldBindJSON(&item); err != nil {
        shared.RespondBadRequest(c, err)
        return
    }
    
    if err := h.repo.Create(&item); err != nil {
        shared.RespondInternalError(c, err)
        return
    }
    shared.RespondCreated(c, item)
}

// Update
func (h *Handler) Update(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    
    var item entities.Item
    if err := c.ShouldBindJSON(&item); err != nil {
        shared.RespondBadRequest(c, err)
        return
    }
    item.ID = uint(id)
    
    if err := h.repo.Update(&item); err != nil {
        shared.RespondInternalError(c, err)
        return
    }
    shared.RespondOK(c, item)
}

// Delete
func (h *Handler) Delete(c *gin.Context) {
    id, _ := strconv.Atoi(c.Param("id"))
    
    if err := h.repo.Delete(id); err != nil {
        shared.RespondInternalError(c, err)
        return
    }
    shared.RespondSuccess(c, "Deleted successfully")
}
```

### 2. Repository Pattern

```go
type Repository struct {
    db *gorm.DB
}

func NewRepository() *Repository {
    return &Repository{db: database.GetDB()}
}

func (r *Repository) GetAll() ([]*entities.Item, error) {
    var items []*entities.Item
    if err := r.db.Find(&items).Error; err != nil {
        return nil, err
    }
    return items, nil
}

func (r *Repository) GetByID(id int) (*entities.Item, error) {
    var item entities.Item
    if err := r.db.First(&item, id).Error; err != nil {
        return nil, err
    }
    return &item, nil
}

func (r *Repository) Create(item *entities.Item) error {
    return r.db.Create(item).Error
}

func (r *Repository) Update(item *entities.Item) error {
    return r.db.Save(item).Error
}

func (r *Repository) Delete(id int) error {
    return r.db.Delete(&entities.Item{}, id).Error
}
```

### 3. Permission Check Pattern

```go
// ใน routes.go
motorcycles := r.Group("/motorcycles")
motorcycles.Use(middleware.RequirePermission("motorcycles", "view"))
{
    motorcycles.GET("", handler.GetAll)
    motorcycles.GET("/:id", handler.GetByID)
    
    motorcycles.POST("",
        middleware.RequirePermission("motorcycles", "create"),
        handler.Create)
        
    motorcycles.PUT("/:id",
        middleware.RequirePermission("motorcycles", "update"),
        handler.Update)
        
    motorcycles.DELETE("/:id",
        middleware.RequirePermission("motorcycles", "delete"),
        handler.Delete)
}
```

---

## Startup Flow

```text
main.go
  │
  ├─→ config.LoadConfig()              // โหลด .env
  │
  ├─→ database.ConnectPostgreSQL()     // เชื่อม PostgreSQL
  │
  ├─→ database.ConnectMySQL()          // เชื่อม MySQL (accounts)
  │
  ├─→ database.ConnectRedis()          // เชื่อม Redis (sessions)
  │
  ├─→ database.MigratePostgreSQL(db)   // Run GORM AutoMigrate
  │    │
  │    ├─→ Migrate entities/accounts
  │    ├─→ Migrate entities/motorcycles
  │    ├─→ Migrate entities/premiums
  │    ├─→ Migrate entities/stock
  │    ├─→ Migrate entities/branches
  │    └─→ ... (all entities)
  │
  ├─→ routes.SetupRouter(db, accountDB, redis)
  │    │
  │    ├─→ Init services (JWT, Menu)
  │    ├─→ Init handlers (Auth, Motorcycles, ...)
  │    ├─→ Register middleware (CORS, Auth, Permission)
  │    └─→ Register routes (Public, Protected)
  │
  └─→ r.Run(":3008")                   // เริ่ม HTTP server
```

---

## Testing

### Unit Tests
```bash
cd backend
go test ./...
```

### Permission Tests
```bash
cd backend/test
go test -v
```

**Test file:** `test/permission_test.go`
- ทดสอบ permission middleware
- ทดสอบ menu access checks

---

## Environment Variables

**Required:**
```env
DATABASE_URL=postgres://user:pass@host:5432/sunshine?sslmode=disable
ACCOUNT_DATABASE_URL=user:pass@tcp(host:3306)/intranet
REDIS_URL=redis://host:6379/0
JWT_SECRET=your-secret-min-32-chars
PORT=3008
```

**Docker Compose overrides:**
- `localhost` → `sunshine-postgres`
- `localhost` → `sunshine-mysql`
- `localhost` → `sunshine-redis`

---

## Performance Tips

### 1. Database Query Optimization
```go
// ❌ N+1 Query Problem
motorcycles, _ := repo.GetAll()
for _, m := range motorcycles {
    brand, _ := brandRepo.GetByID(m.BrandID)  // N queries!
}

// ✅ Preload Associations
db.Preload("Brand").Preload("Type").Find(&motorcycles)
```

### 2. Redis Caching
```go
// Cache frequently accessed data
func (r *Repository) GetByID(id int) (*entities.Item, error) {
    // Try cache first
    if cached := redis.Get("item:" + strconv.Itoa(id)); cached != "" {
        return parseCache(cached), nil
    }
    
    // Query database
    item, err := r.db.First(&item, id).Error
    if err != nil {
        return nil, err
    }
    
    // Cache for 5 minutes
    redis.Set("item:"+strconv.Itoa(id), serialize(item), 5*time.Minute)
    
    return item, nil
}
```

### 3. Pagination
```go
// ใช้ shared helpers
pagination := shared.GetPaginationParams(c, 20)  // default 20 per page

items, total, err := repo.GetWithPagination(pagination.Limit, pagination.Offset)

paginationMeta := shared.CalculatePagination(pagination.Page, pagination.PageSize, total)
shared.RespondWithPagination(c, items, paginationMeta)
```

---

## Security Best Practices

### 1. Input Validation
```go
// ใช้ binding tags
type CreateRequest struct {
    Name  string  `json:"name" binding:"required,min=3,max=100"`
    Price float64 `json:"price" binding:"required,min=0"`
    Email string  `json:"email" binding:"omitempty,email"`
}
```

### 2. SQL Injection Prevention
```go
// ✅ GORM ป้องกัน SQL injection อัตโนมัติ
db.Where("name = ?", userInput).Find(&items)

// ❌ อย่าใช้ raw query แบบนี้
db.Raw("SELECT * FROM items WHERE name = '" + userInput + "'")
```

### 3. JWT Security
- เก็บ JWT_SECRET ไว้ใน environment
- ตั้ง expiry time พอสมควร (default: 24h)
- Revoke token เมื่อ logout (เก็บใน Redis blacklist)
- Validate ทุก request ที่ protected routes

### 4. Permission Checks
```go
// ตรวจสอบสิทธิ์ทุก sensitive operation
motorcycles.DELETE("/:id",
    middleware.RequirePermission("motorcycles", "delete"),
    handler.Delete)
```

---

## Monitoring & Health Checks

### Health Check Endpoint
```go
r.GET("/health", func(c *gin.Context) {
    c.JSON(200, gin.H{"status": "ok"})
})
```

### Check ว่า backend ready:
```bash
curl http://10.10.10.68:3008/health
```

**Expected response:**
```json
{"status": "ok"}
```

---

## Common Issues & Solutions

### 1. Redis Connection Failed
**Error:** `backend won't start, redis connection refused`

**Solution:**
```bash
# ตรวจสอบ Redis container
docker ps | grep redis

# Start Redis
docker compose -f docker/docker-compose.infra.yml up -d sunshine-redis

# Check logs
docker logs sunshine-redis
```

### 2. 401 Unauthorized
**Cause:** Token expired หรือ invalid

**Solution:**
- Login ใหม่
- Check token ใน Authorization header
- Check Redis session

### 3. 403 Forbidden
**Cause:** ไม่มีสิทธิ์ในเมนูนั้น

**Solution:**
```sql
-- Grant permission
INSERT INTO mn_user_menus (acc_user, menu_id, can_view, can_create, can_update, can_delete)
SELECT '67165', id, true, true, true, true
FROM mn_menus WHERE code = 'motorcycles';
```

### 4. 404 Not Found
**Cause:** Route ไม่ถูก register หรือ path ผิด

**Solution:**
- Check routes registration ใน `routes/router.go`
- Check handler registration
- ตรวจสอบ HTTP method (GET/POST/PUT/DELETE)

---

## Summary

**Backend Architecture หลักๆ:**

1. **Layered Architecture:** Handler → Service → Repository → Database
2. **Middleware Stack:** CORS → Auth → Permission → Handler
3. **Multiple Databases:** PostgreSQL (business) + MySQL (accounts) + Redis (sessions)
4. **JWT Authentication:** Token-based auth พร้อม Redis session store
5. **Menu-based Permissions:** ACL ตามเมนูและ action (view/create/update/delete)
6. **Shared Response Helpers:** Error handling สม่ำเสมอทั้งระบบ
7. **GORM ORM:** AutoMigrate สำหรับจัดการ schema

**Key Files:**
- `main.go` - Entry point
- `routes/router.go` - Route definitions
- `handlers/{module}/handler.go` - HTTP handlers
- `repositories/{module}/repository.go` - Data access
- `services/{module}/service.go` - Business logic
- `middleware/*.go` - Request processing
- `shared/response.go` - Common helpers

**สำคัญ:**
- ทุก protected route ต้องผ่าน `AuthMiddleware`
- Sensitive routes ต้องมี `RequirePermission`
- ใช้ `shared.Respond*()` helpers สำหรับ response
- Backend ไม่ start ถ้า Redis ไม่พร้อม
