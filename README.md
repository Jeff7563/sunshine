# Sunshine

ระบบจัดการมอเตอร์ไซค์ แยกเป็น backend API, frontend web app, และ infrastructure สำหรับ database, monitoring, session store, และ event streaming

## Stack

- Backend: Go, Gin, GORM
- Frontend: React, Vite, Tailwind CSS
- Primary database: PostgreSQL
- Account/auth source: MySQL
- Session store: Redis
- Event streaming: Kafka-compatible Redpanda
- Monitoring: Prometheus, Grafana
- Deployment: Docker Compose + GitLab CI/CD

## Services And Ports

| Service | Default URL / Port | Notes |
|---------|---------------------|-------|
| Backend API | http://10.10.10.68:3008 | REST API หลัก |
| Frontend | http://10.10.10.68:3009 | React app |
| Grafana | http://10.10.10.68:3010 | admin / admin123 |
| Prometheus | http://10.10.10.68:9090 | metrics |
| phpMyAdmin | http://10.10.10.68:8080 | MySQL UI |
| pgAdmin | http://10.10.10.68:8081 | sun@sun.com / sun |
| PostgreSQL | 10.10.10.68:55432 | database `sunshine` |
| MySQL | 10.10.10.68:3306 | database `intranet` |
| Redis | 10.10.10.68:6379 | JWT session / revoke store |
| Kafka / Redpanda | 10.10.10.68:19092 | event streaming endpoint |
| Redpanda Admin API | http://10.10.10.68:9644 | broker admin |

## Architecture

```text
Frontend (React/Vite)
        |
        v
Backend API (Gin)
        |
        +--> PostgreSQL  (business data)
        +--> MySQL       (account/auth source)
        +--> Redis       (active/revoked JWT state)
        +--> Prometheus  (metrics scrape)
        +--> Kafka       (future event streaming)
```

## Repository Layout

```text
sunshine/
├── backend/         # Go API
├── frontend/        # React + Vite app
├── docker/          # Compose files and monitoring config
├── postman/         # Postman collection
└── .gitlab-ci.yml   # Build and deploy pipeline
```

## Main API Endpoints

```text
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /me
GET  /auth/session

GET  /accounts
GET  /accounts/:id
PUT  /accounts/:id/profile

GET  /menus/me
GET  /menus/check/:code
POST /menus/seed

GET  /permissions/menus
POST /permissions/menus
PUT  /permissions/menus/:id
DELETE /permissions/menus/:id
GET  /permissions/accounts
GET  /permissions/accounts/:accUser
POST /permissions/accounts/permissions

GET  /motorcycles
GET  /motorcycles/:id
POST /motorcycles
PUT  /motorcycles/:id
DELETE /motorcycles/:id
GET  /motorcycles/brands
POST /motorcycles/brands
PUT  /motorcycles/brands/:id
DELETE /motorcycles/brands/:id
GET  /motorcycles/types
POST /motorcycles/types
PUT  /motorcycles/types/:id
DELETE /motorcycles/types/:id
GET  /motorcycles/grades
POST /motorcycles/grades
PUT  /motorcycles/grades/:id
DELETE /motorcycles/grades/:id
GET  /motorcycles/colers
POST /motorcycles/colers
PUT  /motorcycles/colers/:id
DELETE /motorcycles/colers/:id
GET  /motorcycles/models
POST /motorcycles/models
PUT  /motorcycles/models/:id
DELETE /motorcycles/models/:id

GET  /premiums
GET  /premiums/reports/overview
GET  /premiums/:id
POST /premiums
PUT  /premiums/:id
DELETE /premiums/:id

GET  /products/types
GET  /products/types/:id
POST /products/types
PUT  /products/types/:id
DELETE /products/types/:id

GET  /sales
GET  /sales/:id
POST /sales
PUT  /sales/:id
DELETE /sales/:id

GET  /stock/branches
GET  /stock/branches/:id
POST /stock/branches
PUT  /stock/branches/:id
DELETE /stock/branches/:id
GET  /stock/warehouses
GET  /stock/warehouses/:id
POST /stock/warehouses
PUT  /stock/warehouses/:id
DELETE /stock/warehouses/:id
GET  /stock/items
GET  /stock/items/:id
POST /stock/items
PUT  /stock/items/:id
DELETE /stock/items/:id

GET  /health
GET  /metrics
```

## API Structure

โครงสร้าง API ของ backend ถูกจัดตาม module และระดับการเข้าถึงดังนี้

### 1. Public Routes

route กลุ่มนี้ไม่ต้องใช้ JWT

- `POST /auth/login`
- `POST /auth/refresh`

ใช้สำหรับเริ่ม session และ refresh token

### 2. Protected Routes

route กลุ่มนี้ต้องส่ง `Authorization: Bearer <token>`

- auth/session: `GET /me`, `GET /auth/session`, `POST /auth/logout`
- account: `GET /accounts`, `GET /accounts/:id`, `PUT /accounts/:id/profile`
- menu ของ account ปัจจุบัน: `GET /menus/me`, `GET /menus/check/:code`, `POST /menus/seed`
- motorcycles: CRUD หลักอยู่ใต้ `/motorcycles` และ master data อยู่ใต้ `/motorcycles/brands`, `/types`, `/grades`, `/colers`, `/models`
- premiums: CRUD อยู่ใต้ `/premiums`
- products: product type CRUD อยู่ใต้ `/products/types`
- sales: CRUD อยู่ใต้ `/sales`
- stock: branch CRUD อยู่ใต้ `/stock/branches`, warehouse CRUD อยู่ใต้ `/stock/warehouses`, stock item CRUD อยู่ใต้ `/stock/items`

### 3. Permission Admin Routes

route กลุ่มนี้นอกจากต้อง login แล้ว ยังต้องผ่าน middleware `RequireMenuPermissionAdmin()` ด้วย

- menu management: `GET /permissions/menus`, `POST /permissions/menus`, `PUT /permissions/menus/:id`, `DELETE /permissions/menus/:id`
- account permissions: `GET /permissions/accounts`, `GET /permissions/accounts/:accUser`, `POST /permissions/accounts/permissions`

จุดสำคัญ:

- ระบบสิทธิ์ของโปรเจกต์นี้เป็น ACL ตามเมนู ไม่ใช่ RBAC เต็มรูปแบบ
- สิทธิ์ถูกเก็บใน `mn_menus` และ `mn_user_menus`
- action หลักที่ใช้คือ `can_view`, `can_create`, `can_update`, `can_delete`, `can_export`, `can_print`, `can_approve`

### 4. System Routes

- `GET /health` ใช้เช็กสถานะ service
- `GET /metrics` ใช้ให้ Prometheus scrape metrics

### 5. Router Composition

backend รวม route ทั้งหมดไว้ที่ [backend/routes/router.go](backend/routes/router.go) แล้วแยก module ย่อยไปตาม handler แต่ละชุด เช่น:

- [backend/handlers/auth/routes.go](backend/handlers/auth/routes.go)
- [backend/handlers/account/routes.go](backend/handlers/account/routes.go)
- [backend/handlers/menu/routes.go](backend/handlers/menu/routes.go)
- [backend/handlers/motorcycles/routes.go](backend/handlers/motorcycles/routes.go)
- [backend/handlers/premiums/routes.go](backend/handlers/premiums/routes.go)
- [backend/handlers/product/routes.go](backend/handlers/product/routes.go)
- [backend/handlers/sell/routes.go](backend/handlers/sell/routes.go)
- [backend/handlers/stock/routes.go](backend/handlers/stock/routes.go)

แนวทางนี้ทำให้ API แยกตาม business module ชัด และแต่ละ module คุม route ของตัวเองได้โดยไม่ไปรวม logic ไว้ไฟล์เดียว

## Authentication

ระบบ auth ปัจจุบันทำงานแบบ JWT Bearer token

- `POST /auth/login` ใช้ตรวจสอบบัญชีจาก MySQL account source
- Backend ออก JWT หลัง login สำเร็จ
- Protected routes ใช้ `Authorization: Bearer <token>`
- Active session และ revoked token ไม่เก็บใน memory แล้ว แต่เก็บใน Redis
- Login ใหม่ของ user เดิมจะ supersede session เก่า
- Logout จะ revoke token ปัจจุบัน
- Refresh token flow ยังเป็น access-token based flow เดิมของระบบ

หมายเหตุ:

- Redis เป็น dependency ของ backend ตอน startup

## Premium Reports Deploy And Verify

ใช้กรณีที่เพิ่ม endpoint ใหม่แล้ว remote server ยังตอบ 404

1. Deploy backend/frontend ใหม่บนเครื่องเซิร์ฟเวอร์

```bash
chmod +x scripts/deploy-premiums-reports.sh
./scripts/deploy-premiums-reports.sh
```

2. Verify endpoint ที่เครื่องเซิร์ฟเวอร์หรือเครื่อง client

```bash
chmod +x scripts/verify-premiums-reports.sh
./scripts/verify-premiums-reports.sh http://10.10.10.68:3008
```

3. Verify แบบ PowerShell (Windows)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify-premiums-reports.ps1 -TargetUrl "http://10.10.10.68:3008"
```

ผลลัพธ์ที่ถือว่า endpoint เปิดใช้งานแล้ว:

- `premium_reports_status=200` หรือ `premium_reports_status=401`
- ถ้า Redis ใช้ไม่ได้ backend จะไม่เริ่มทำงาน

## Main API Endpoints

```text
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /me
GET  /auth/session

GET  /menus/me
GET  /motorcycles
GET  /motorcycles/brands
GET  /motorcycles/types
GET  /motorcycles/grades
GET  /motorcycles/colers
GET  /motorcycles/models

GET  /premiums
GET  /sales
GET  /stock/items

GET  /health
GET  /metrics
```

## Environment Variables

### Backend

ไฟล์หลักคือ [backend/.env](backend/.env)

ตัวแปรสำคัญ:

```env
DATABASE_URL=postgres://sun:sun@localhost:5432/sunshine?sslmode=disable
ACCOUNT_DATABASE_URL=sun:sun@tcp(localhost:3306)/intranet
REDIS_URL=redis://localhost:6379/0
JWT_SECRET=your-secret-key-min-32-characters-long!!
PORT=3008
```

เวลา run ผ่าน Docker Compose สำหรับ backend service ระบบจะ override host จาก `localhost` ไปเป็น Docker service name อัตโนมัติ เช่น:

- PostgreSQL -> `sunshine-postgres`
- MySQL -> `sunshine-mysql`
- Redis -> `sunshine-redis`

### Frontend

ไฟล์หลักคือ [frontend/.env](frontend/.env)

```env
VITE_BACKEND_URL=
VITE_APP_TITLE=Sunshine - ระบบจัดการมอเตอร์ไซค์
```

ถ้า `VITE_BACKEND_URL` ว่าง Frontend จะ fallback ไปที่ host ปัจจุบันของ browser บน port `3008`

ตัวอย่าง:

- เปิดเว็บที่ `http://10.10.10.68:3009` -> frontend จะเรียก API ไปที่ `http://10.10.10.68:3008`
- เปิดเว็บที่ `http://localhost:3009` -> frontend จะเรียก API ไปที่ `http://localhost:3008`

## Running Locally

### 1. Start Infrastructure

จากโฟลเดอร์ [docker](docker)

```bash
docker compose -f docker-compose.infra.yml up -d
```

service ที่จะถูกเริ่ม:

- MySQL
- PostgreSQL
- Redis
- Kafka/Redpanda
- Prometheus
- Grafana
- phpMyAdmin
- pgAdmin

### 2. Start Backend

```bash
docker compose -f docker/docker-compose.backend.yml up -d --build
```

หรือรันตรงจากเครื่องในโฟลเดอร์ [backend](backend)

```bash
go mod tidy
go build ./...
go run main.go
```

### 3. Start Frontend

```bash
docker compose -f docker/docker-compose.frontend.yml up -d --build
```

หรือรันตรงจากเครื่องในโฟลเดอร์ [frontend](frontend)

```bash
npm install
npm run dev
```

## Docker Compose Files

- [docker/docker-compose.infra.yml](docker/docker-compose.infra.yml): databases, Redis, Kafka, monitoring
- [docker/docker-compose.backend.yml](docker/docker-compose.backend.yml): backend API only
- [docker/docker-compose.frontend.yml](docker/docker-compose.frontend.yml): frontend only
- [docker/docker-compose.yml](docker/docker-compose.yml): full stack in one file

## Monitoring

- `GET /metrics` เปิดให้ Prometheus scrape metrics จาก backend
- Grafana provisioning ถูกเก็บไว้ใน [docker/grafana/provisioning](docker/grafana/provisioning)
- Prometheus config ถูกเก็บไว้ใน [docker/prometheus/prometheus.yml](docker/prometheus/prometheus.yml)

## Database Access

### PostgreSQL

- Container: `sunshine-postgres`
- Database: `sunshine`
- Username: `sun`
- Password: `sun`

ตัวอย่าง:

```bash
docker exec -it sunshine-postgres psql -U sun -d sunshine
```

### MySQL

- Container: `sunshine-mysql`
- Database: `intranet`
- Username: `sun`
- Password: `sun`

ตัวอย่าง:

```bash
docker exec -it sunshine-mysql mysql -u sun -psun intranet
```

## Kafka / Redpanda

ระบบมี Kafka-compatible broker ผ่าน Redpanda แล้ว แต่ตอนนี้ยังไม่ได้ผูกเข้ากับ business flow ของแอปโดยตรง

สิ่งที่พร้อมใช้แล้ว:

- Broker endpoint: `10.10.10.68:19092`
- Internal broker name: `sunshine-kafka:9092`
- เหมาะสำหรับเพิ่ม auth events, audit events, หรือ async jobs ในลำดับถัดไป

## CI/CD

Pipeline อยู่ที่ [.gitlab-ci.yml](.gitlab-ci.yml)

ลำดับการทำงานหลัก:

1. build backend image
2. build frontend image
3. deploy infra
4. wait for PostgreSQL, MySQL, Redis health
5. start backend
6. start frontend
7. run health checks และ dump logs สำคัญ

จุดที่ควรรู้:

- deploy จะตรวจว่ามี [backend/.env](backend/.env) อยู่ใน deploy target ก่อน start backend
- backend ต้องเห็น Redis พร้อมใช้งาน ไม่เช่นนั้น start ไม่ขึ้น

## Postman

Collection อยู่ที่ [postman/Sunshine-API.postman_collection.json](postman/Sunshine-API.postman_collection.json)

ค่าที่ควรตั้ง:

- `base_url = http://10.10.10.68:3008`
- `token` จะถูกใช้หลัง login สำเร็จ

ตัวอย่าง login body:

```json
{
  "AccUser": "X",
  "AccPass": "X"
}
```

## Operational Notes

- ถ้า backend log ว่า database หรือ redis connect ไม่ได้ ให้เช็ก `.env` และ compose override พร้อมกัน
- ถ้า frontend ขึ้น `ERR_CONNECTION_REFUSED` ให้เช็กว่า browser กำลังเรียก `:3008` ของ host เดียวกับหน้าเว็บหรือไม่
- ถ้า login หลุดหลัง deploy/restart ให้เช็ก Redis container ก่อน เพราะ session state อยู่ที่ Redis แล้ว

## Security Notes

- เปลี่ยน `JWT_SECRET` ใน production
- เปลี่ยน default passwords ของ PostgreSQL, MySQL, Grafana, pgAdmin
- เปิด HTTPS ถ้า expose service ออกภายนอก
- จำกัด access ของ Redis, Kafka, Prometheus, Grafana ตาม network ที่ใช้งานจริง
