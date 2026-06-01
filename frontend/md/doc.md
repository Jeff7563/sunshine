# ☀️ Sunshine Frontend — Documentation

> เอกสารฉบับนี้อธิบายภาพรวมของระบบ, โครงสร้างโฟลเดอร์, การตั้งค่า Docker, และขั้นตอน CI/CD Pipeline ทั้งหมดสำหรับโปรเจค **Sunshine** (Frontend)

---

## 📋 สารบัญ (Table of Contents)

1. [Tech Stack](#tech-stack)
2. [โครงสร้างโฟลเดอร์](#folder-structure)
3. [Environment Variables (.env)](#environment-variables)
4. [NPM Scripts (คำสั่งพื้นฐาน)](#npm-scripts)
5. [Docker Architecture](#docker-architecture)
   - [Dockerfile](#dockerfile)
   - [Docker Compose](#docker-compose)
6. [CI/CD Pipeline (Jenkins)](#cicd-pipeline)
   - [ลำดับขั้นตอน Pipeline](#pipeline-stages)
7. [Network & Port Map](#network--port-map)
8. [หมายเหตุและข้อควรระวัง](#notes)

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend Framework | React | ^18.3.1 |
| Build Tool | Vite | ^5.4.10 |
| Language | TypeScript | ^6.0.3 |
| Styling | Tailwind CSS | ^3.4.19 |
| Routing | React Router DOM | ^7.14.1 |
| State Management | Zustand | ^5.0.8 |
| HTTP Client | Axios | ^1.7.7 |
| Container Runtime | Docker (Node 26 Alpine) | - |
| CI/CD | Jenkins (Declarative Pipeline) | - |

---

## 📂 โครงสร้างโฟลเดอร์ (Folder Structure) {#folder-structure}

```text
sunshine/                               # Root ของ Workspace
│
├── docker/                             # 🐳 ไฟล์สำหรับจัดการ Docker และ CI/CD ทั้งหมด
│   ├── frontend.Dockerfile             # สูตรการ Build Docker Image (Single-stage)
│   ├── frontend.docker-compose.yml     # ตัวจัดการ Container (port, env, restart)
│   └── Jenkinsfile                     # สคริปต์ควบคุม CI/CD Pipeline
│
├── frontend/                           # ⚛️ Source Code หลักของ Frontend Application
│   ├── src/                            # โค้ด React ทั้งหมด
│   │   ├── features/                   # แบ่งโค้ดตาม Feature (เช่น stock, sales, premiums)
│   │   ├── components/                 # Shared Components
│   │   └── ...
│   ├── dist/                           # ผลลัพธ์หลังจาก Build (ไม่ commit ขึ้น Git)
│   ├── node_modules/                   # Dependencies (ไม่ commit ขึ้น Git)
│   ├── public/                         # Static Assets
│   ├── .env                            # ไฟล์ตัวแปรสภาพแวดล้อม ⚠️ สำคัญ ห้าม commit ขึ้น Git
│   ├── .dockerignore                   # ระบุไฟล์ที่ไม่ต้องส่งไปให้ Docker ตอน Build
│   ├── .gitignore                      # ระบุไฟล์ที่ไม่ต้อง commit ขึ้น Git
│   ├── index.html                      # HTML Entry Point
│   ├── package.json                    # Dependencies และ Scripts ของ Frontend
│   ├── package-lock.json               # Lock file ระบุ version ที่แน่นอน (ใช้ร่วมกับ npm ci)
│   ├── tailwind.config.js              # ตั้งค่า Tailwind CSS
│   ├── tsconfig.json                   # ตั้งค่า TypeScript
│   └── vite.config.js                  # ตั้งค่า Vite (port, proxy, alias)
│
├── package.json                        # Root Scripts (Proxy สั่งรันเข้าไปใน frontend/)
├── doc.md                              # 📄 ไฟล์เอกสารนี้
└── ...
```

---

## 🔐 Environment Variables (.env) {#environment-variables}

ไฟล์ตั้งอยู่ที่ `frontend/.env` และถูกโหลดเข้า Container ผ่าน `docker-compose.yml` โดยอัตโนมัติ

```env
VITE_BACKEND_URL=http://10.10.10.70:8099     # URL สำหรับเชื่อมต่อ Backend API Server
VITE_APP_TITLE=Sunshine - ระบบจัดการมอเตอร์ไซค์  # ชื่อแอปพลิเคชันที่แสดงบน Browser Tab
```

> ⚠️ **ข้อควรระวัง:** ตัวแปรที่ขึ้นต้นด้วย `VITE_` จะถูก **Embed เข้าไปในไฟล์ Static ตอน Build** ไม่ใช่ตอน Runtime ดังนั้นถ้าแก้ไขค่า `.env` จะต้อง **Build Image ใหม่** เสมอ

---

## 💻 NPM Scripts (คำสั่งพื้นฐาน) {#npm-scripts}

สั่งรันจาก Root ของ Workspace (`c:\Projects\sunshine`) ได้เลย:

| คำสั่ง | เทียบเท่ากับ | หน้าที่ |
|--------|------------|---------|
| `npm run dev` | `vite` | เปิด Dev Server ที่ `localhost:3009` พร้อม Hot-reload (สำหรับนักพัฒนา) |
| `npm run start` | `vite preview --host 0.0.0.0 --port 3009` | เปิด Preview Server โหมด Production **(คำสั่งนี้ถูกใช้ใน Docker)** |
| `npm run build` | `vite build` | Compile โค้ดออกมาเป็นไฟล์ Static ที่โฟลเดอร์ `frontend/dist/` |
| `npm run preview` | `vite preview` | Preview ผลลัพธ์จาก Build บน Localhost (ไม่กำหนด host/port) |
| `npm run install:frontend` | `npm install` | ติดตั้ง Node modules ในโฟลเดอร์ `frontend/` |

> 💡 ความต่างระหว่าง `dev` กับ `start`:  
> - `dev` = รัน Vite Dev Server จริงๆ มี Hot-reload แต่โหลดช้า (ไม่เหมาะ Production)  
> - `start` = รัน `vite preview` ซึ่งเป็นการเปิดไฟล์ที่ Build แล้วขึ้น Web Server เลย เร็วกว่า เหมาะ Production

---

## 🐳 Docker Architecture {#docker-architecture}

### Dockerfile (`docker/frontend.Dockerfile`) {#dockerfile}

สูตรการสร้าง Docker Image แบบ **Single-stage**:

```dockerfile
FROM node:26-alpine       # ใช้ Node 26 บน Alpine Linux (ขนาดเล็ก น้ำหนักเบา)

WORKDIR /app

COPY package*.json ./
RUN npm ci && \           # ติดตั้ง Dependencies แบบ Clean Install (ตาม package-lock.json เป๊ะ)
    npm cache clean --force  # ลบแคช npm เพื่อลดขนาด Image

COPY . .
RUN npm run build         # Build Source Code → ได้ไฟล์ Static ที่โฟลเดอร์ /dist

ENV NODE_ENV=production   # บอกแอปว่าอยู่ใน Production Mode

RUN chown -R node:node /app  # เปลี่ยนเจ้าของไฟล์ทั้งหมดให้ user 'node'
USER node                 # ▲ Security: รัน Container ด้วยสิทธิ์ Non-root

EXPOSE 3009
CMD ["npm", "run", "start"]  # สั่งรัน vite preview บน Port 3009
```

**เหตุผลที่เลือก Single-stage (ไม่ใช้ Multi-stage):**
- โปรเจคนี้เลือกความเรียบง่ายมากกว่าการลดขนาด Image แบบเข้มข้น
- การบริหารจัดการไฟล์ง่ายกว่า ไม่ต้องกังวลเรื่อง Layer ซ้อนกัน

---

### Docker Compose (`docker/frontend.docker-compose.yml`) {#docker-compose}

ไฟล์ควบคุม Container ที่ถูกใช้ทั้งตอน Build และ Deploy:

```yaml
services:
  frontend:
    container_name: sunshine-frontend-prod
    build:
      context: ../frontend         # ดึงโค้ดจากโฟลเดอร์ frontend/ เป็น Build Context
      dockerfile: ../docker/frontend.dockerfile
    ports:
      - "7777:3009"                # Port ภายนอก:Port ภายใน Container
    env_file:
      - ../frontend/.env           # โหลด Environment Variables เข้า Container
    restart: unless-stopped        # Auto-restart ถ้า Container ล้มหรือ Docker Restart
```

---

## ⚙️ CI/CD Pipeline (Jenkins) {#cicd-pipeline}

Jenkins จะทำงานอัตโนมัติทุกครั้งที่มีการ Push โค้ดขึ้น Git

### ตั้งค่าพื้นฐาน
- **Workspace บน Server:** `/home/ukhApp_u01/uiukh/uiukh-frontend`
- **จำนวน Build History:** เก็บไว้ 10 รอบล่าสุด (เพื่อป้องกัน Disk เต็ม)
- **Concurrent Build:** ปิดใช้งาน (ป้องกัน Pipeline ทับซ้อนกัน)

### ลำดับขั้นตอน Pipeline (Pipeline Stages) {#pipeline-stages}

```
Git Push → Jenkins Trigger
     │
     ▼
┌─────────────────────────────────────────────────────────┐
│ Stage 1: Checkout                                        │
│  └─ ดึงโค้ดล่าสุดจาก Git มาไว้ที่ customWorkspace       │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ Stage 2: Lint & Test                                     │
│  └─ ตรวจสอบคุณภาพโค้ด (Lint) + รัน Unit Test            │
│  └─ ⚠️ ถ้าพัง → Pipeline หยุดทันที ไม่ปล่อยผ่าน         │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ Stage 3: Build Docker Image                              │
│  └─ รัน: docker compose -f docker/frontend.docker-compose.yml build │
│  └─ Docker จะสร้าง Image ตาม Dockerfile                  │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ Stage 4: Deploy to Production                            │
│  └─ ✅ เฉพาะ Branch: main หรือ master เท่านั้น!           │
│  └─ รัน: docker compose up -d                            │
│  └─ Container เก่าถูกหยุด → Container ใหม่ขึ้นมาแทน      │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│ Post Actions (ทำงานเสมอไม่ว่าผลจะเป็นอะไร)               │
│  ├─ ✅ Success → แจ้งเตือนทีม (Slack/LINE/Teams)          │
│  ├─ ❌ Failure → แจ้งเตือนทีม + ดู Log                   │
│  └─ 🧹 Always  → cleanWs() ล้าง Workspace               │
└─────────────────────────────────────────────────────────┘
```

> 💡 **Branch Protection:** Branch `feature/*`, `dev`, `hotfix/*` ฯลฯ จะผ่านแค่ Stage 1-3 (Checkout, Test, Build) เท่านั้น จะไม่ถูก Deploy ขึ้น Production โดยอัตโนมัติ

---

## 🌐 Network & Port Map {#network--port-map}

```
ผู้ใช้งาน (Browser)
       │
       │  http://server-ip:7777
       ▼
┌─────────────────────┐
│   Host Machine      │
│   Port: 7777        │  ← Docker Compose เปิดรับที่นี่
└──────────┬──────────┘
           │ ส่งต่อเข้า Container
           │ Port Mapping: 7777 → 3009
           ▼
┌─────────────────────┐
│  Docker Container   │
│  sunshine-frontend  │
│  Port: 3009         │  ← vite preview รันอยู่ที่นี่
│  (Non-root: node)   │
└─────────────────────┘
```

---

## 📝 หมายเหตุและข้อควรระวัง {#notes}

1. **แก้ไข `.env` ต้อง Build Image ใหม่เสมอ** เพราะ Vite จะ Embed ค่าไว้ในไฟล์ตอน Build ไม่ใช่ตอน Runtime
2. **คำสั่ง `npm ci`** ใน Dockerfile จะอ่านจาก `package-lock.json` เสมอ ทำให้มั่นใจได้ว่า Version ของ Package บน Production ตรงกับของนักพัฒนา 100%
3. **Container จะ Restart อัตโนมัติ** เมื่อ Docker Engine Restart (ด้วย `restart: unless-stopped`) แต่จะ **ไม่** Restart ถ้าถูกสั่ง Stop ด้วยมือ
4. **Jenkins ล้าง Workspace** ทุกครั้งหลัง Pipeline เสร็จ (ทั้ง Success และ Failure) เพื่อป้องกัน Disk เต็ม
