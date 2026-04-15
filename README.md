# Sunshine - ระบบจัดการมอเตอร์ไซค์

Go (Gin) + Next.js + PostgreSQL/MySQL พร้อม CI/CD

---

## Services & Ports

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

## Database

**PostgreSQL** - `sunshine` (ข้อมูลหลัก)
- Motorcycles, sales, stock, menus, insurance, premiums

**MySQL** - `intranet` (Authentication)
- Account management

---

## API Endpoints

**Full Documentation**: [backend/API.md](backend/API.md)
**Postman Collection**: [postman/Sunshine-API.postman_collection.json](postman/Sunshine-API.postman_collection.json)

```
POST /auth/login          # Login
POST /auth/logout         # Logout
GET  /me                  # User info
GET  /motorcycles         # Motorcycles CRUD
GET  /motorcycles/brands  # Brands, types, grades, colors, models
GET  /premiums            # Premiums CRUD
GET  /sales               # Sales CRUD
GET  /stock/items         # Stock management
GET  /menus/me            # เมนูของ user
GET  /health              # Health check
GET  /metrics             # Prometheus metrics
```

---

## Postman Setup

### 1. Import Collection
1. เปิด Postman
2. คลิก **Import** → เลือกไฟล์ `postman/Sunshine-API.postman_collection.json`
3. Collection จะถูก import พร้อม variables และ auth configuration

### 2. Variables
Collection มี variables พร้อมใช้งาน:
- `base_url` = `http://10.10.10.68:3008` (URL ของ Backend API)
- `token` = จะถูกเซ็ตอัตโนมัติหลัง login สำเร็จ

### 3. Authentication Flow
1. เปิด request **Authentication → Login**
2. แก้ไข body ตามต้องการ:
   ```json
   {
     "AccUser": "X",
     "AccPass": "X"
   }
   ```
3. กด **Send** → Token จะถูกเซ็ตอัตโนมัติใน collection variables
4. Request อื่นๆ จะใช้ token นี้ผ่าน Bearer Auth อัตโนมัติ

### 4. ทดสอบ Endpoints
- **GET /me** - ดูข้อมูล user ปัจจุบัน
- **GET /menus/me** - ดูเมนูที่ user เข้าถึงได้
- **GET /motorcycles** - ดูรายการมอเตอร์ไซค์
- **POST /auth/logout** - ออกจากระบบ

---

## Architecture

```
sunshine/
├── backend/          # Go + Gin API
│   ├── entities/     # Models
│   ├── handlers/     # Controllers
│   ├── repositories/ # Data access
│   ├── services/     # Business logic (JWT)
│   └── middleware/   # Auth, CORS, Metrics
├── frontend/         # Next.js
│   ├── app/          # Pages + API routes
│   └── lib/          # Services, types, config
└── docker/           # Docker Compose files
```

**Flow**: HTTP → Middleware → Handler → Repository → Database

---

## CI/CD

Push to `main` → Auto deploy via GitLab Pipeline:

```
build:backend   ──┐
                   ├──► deploy (infra → backend → frontend)
build:frontend  ──┘
```

Pipeline จะ build image → push registry → deploy to server (3008, 3009)

---

## Security (Production)

- เปลี่ยน JWT_SECRET และ passwords
- Enable HTTPS
- จำกัด network exposure
- Enable auth ใน Prometheus/Grafana
