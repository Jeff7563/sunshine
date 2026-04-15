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

## Quick Deploy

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

## Environment Variables

```env
DATABASE_URL=postgres://sun:sun@sunshine-postgres:5432/sunshine?sslmode=disable
ACCOUNT_DATABASE_URL=sun:sun@tcp(sunshine-mysql:3306)/intranet
JWT_SECRET=your-secret-key-min-32-characters-long!!
PORT=3008
```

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

## Development

```bash
# Local run
cd backend
go run main.go

# Docker
docker build -t sunshine-backend .
docker run -p 3008:3008 --env-file .env sunshine-backend
```

---

## Useful Commands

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

## Security (Production)

- เปลี่ยน JWT_SECRET และ passwords
- Enable HTTPS
- จำกัด network exposure
- Enable auth ใน Prometheus/Grafana
