# โครงสร้างโปรเจกต์ Sunshine

เอกสารภาพรวมโครงสร้างโปรเจกต์ Sunshine — ระบบ ERP จัดการมอเตอร์ไซค์ แยกเป็น Backend API (Go) และ Frontend Web App (React/Vite) โดยใน repo นี้มี source code หลักอยู่ที่ `frontend/` ส่วน backend เป็น binary ที่ deploy แยก

---

## ภาพรวมระบบ

**Sunshine** ครอบคลุมตั้งแต่ตั้งค่าระบบ, สต็อกรถ, ขาย, การเงิน, ของแถม/อะไหล่, สิทธิ์ผู้ใช้ และรายงาน

```mermaid
flowchart TB
    subgraph client [Frontend React/Vite port 3009]
        App[App.tsx]
        Routes[appRoutes.tsx]
        Features[features/]
        RegionAPI[regionAPI/]
    end

    subgraph server [Backend Go/Gin port 3008]
        API[REST API]
    end

    subgraph data [Infrastructure]
        PG[(PostgreSQL)]
        MySQL[(MySQL Accounts)]
        Redis[(Redis JWT)]
    end

    App --> Routes --> Features
    Features --> RegionAPI
    RegionAPI -->|"/api proxy"| API
    API --> PG
    API --> MySQL
    API --> Redis
```

---

## โครงสร้างระดับ Root

| โฟลเดอร์/ไฟล์ | บทบาท |
|---|---|
| [`frontend/`](frontend/) | **Source code หลัก** — React + Vite + TypeScript |
| [`dockerfrontend/`](dockerfrontend/) | Docker + Jenkins CI/CD สำหรับ deploy frontend |
| [`backend/`](backend/) | Binary `sunshine.exe` (local) — **ไม่มี Go source ใน git** |
| [`README.md`](README.md) | ภาพรวม stack และ ports |
| [`SYSTEM-OVERVIEW.md`](SYSTEM-OVERVIEW.md) | เอกสารสถาปัตยกรรมฉบับเต็ม (~1,100 บรรทัด) |
| [`.gitlab-ci.yml`](.gitlab-ci.yml) | CI/CD แบบ full-stack (**ปิดใช้งาน** — ใช้ Jenkins แทน) |
| [`.agents/`](.agents/) | กฎและ skill สำหรับ AI agent |

**หมายเหตุ:** ไม่ใช่ monorepo (ไม่มี root `package.json`, workspace, หรือ `go.mod`) — frontend เป็น npm project แยกต่างหาก

---

## Tech Stack

| ชั้น | เทคโนโลยี |
|---|---|
| Frontend | React 18, Vite 5, TypeScript (strict), Tailwind CSS v4, React Router v7 |
| State/Forms | React Context (auth), custom hooks, TanStack Query, Zustand (บาง module), react-hook-form + Zod |
| HTTP | Axios ผ่าน [`middleware/http`](frontend/src/middleware/http/) → [`regionAPI/`](frontend/src/regionAPI/) |
| Backend (อ้างอิง) | Go 1.21+, Gin, GORM |
| Database | PostgreSQL (หลัก), MySQL (accounts), Redis (JWT session) |
| Deploy | Jenkins → Docker (`dockerfrontend/`) |

---

## โครงสร้าง Frontend (`frontend/`)

```
frontend/
├── index.html              # HTML shell
├── package.json            # npm scripts: dev, build, lint, type-check
├── vite.config.js          # alias @ → src/, proxy /api → backend
├── tailwind.config.js
├── tsconfig.json           # paths: @/* → src/*
├── public/                 # static assets, branding
├── md/                     # design docs (DESIGN.md)
└── src/
    ├── main.tsx            # entry: QueryClientProvider → App
    ├── App.tsx             # AuthProvider + BrowserRouter + theme
    ├── index.css
    ├── features/           # ★ UI เท่านั้น (pages/, components/)
    ├── regionAPI/          # ★ API layer แยกตาม backend module
    ├── components/         # Shared UI (forms, layout, modals, ...)
    ├── layouts/            # MainLayout (sidebar + outlet)
    ├── routes/             # appRoutes.tsx + guards/
    ├── utils/              # helpers (auditLogger, filterUtils, devAccess, theme, ...)
    ├── constants/          # translations, etc.
    ├── middleware/         # HTTP client (http/) + status pages (status/)
    ├── pages/              # standalone pages
    ├── assets/             # images
    └── local/              # dev mock responses
```

### Request Pipeline (Architecture)

```
Route match (appRoutes.tsx + guards)
        ↓
Auth check (regionAPI/auth — token, modules, permissions)
        ↓
Page render (features/*/pages + components/)
        ↓
RegionAPI hooks (state, business logic)
        ↓
regionAPI/*/api.ts → requestJson / middleware/http
        ↓
Backend API (/api)
```

**กฎชั้นต่อชั้น:** `features/` ห้าม import `@/middleware/http` หรือ `requestJson` โดยตรง (บังคับด้วย ESLint)

### Flow การทำงาน (Boot)

```
index.html → main.tsx → App (AuthProvider จาก regionAPI/auth)
                              ↓
                        appRoutes.tsx
                              ↓
              routes/guards (ProtectedRoute → ProtectedModuleRoute)
                              ↓
                    feature pages/components (render)
                              ↓
              regionAPI/{pd,st,sl,...}/ hooks → api.ts
                              ↓
              regionAPI/shared/fetch + middleware/http interceptors
                              ↓
                        Backend API (/api)
```

### โครงสร้างใหม่ (refactor)

| Path | บทบาท |
|---|---|
| `src/middleware/http/` | HTTP client + interceptors (token, 401, 503) |
| `src/middleware/status/` | หน้าอ้างอิง HTTP status codes (`pages/`, `components/`, `hooks/`, `data/`, `utils/`, `types/`, `ui.ts`) |
| `src/routes/guards/` | `ProtectedRoute`, `ProtectedModuleRoute`, `AuthenticatedLayout` |
| `src/regionAPI/{prefix}/` | API แยกตาม backend module (pd, st, sl, og, ctm, pr, rbac, ...) |
| `src/regionAPI/shared/` | infra เท่านั้น (config, authSession, fetch) |
| `src/components/setup/` | Shared UI สำหรับหน้า setup/parameters |
| `src/components/pagination/` | Pagination + usePagination |
| `src/regionAPI/parameters/` | backward-compat shims (types, pageHooks) สำหรับ parameters setup |
| `src/utils/` | Shared utilities (`auditLogger`, `filterUtils`, `devAccess`) |

---

## สถาปัตยกรรม Feature-Based

ตาม [DESIGN.md](frontend/md/design/DESIGN.md) แต่ละ feature มีโครงสร้างย่อยมาตรฐาน:

```
features/<domain>/
├── components/     # UI เฉพาะ feature (domain-specific)
├── pages/          # หน้าที่ผูกกับ route — render only
├── layout/         # (optional) nested route layout
└── index.ts        # barrel export (UI only)
```

> **หมายเหตุ:** ไม่มี `features/*/services/`, `hooks/`, `types.ts` — API/hooks/types อยู่ที่ `regionAPI/` เท่านั้น (ESLint บังคับ)

### Domain หลักใน `src/features/` (15 โมดูล)

| Feature | หน้าที่ |
|---|---|
| **auth** | Login, session (`AuthProvider`); route guards ย้ายไป `routes/guards/` |
| **dashboard** | หน้าแรกหลัง login |
| **ceo** | Executive dashboard |
| **parameters** | ตั้งค่าระบบทั้งหมด (product, company, org, sell, finance, gift, document, scoring, web theme, ...) |
| **stock** | สต็อกรถ — รับเข้า (`pd/`), ซ่อม (`st/`), โอน/เรียกคืน (`tf/`) |
| **sales** | ขาย — booking, order, installment, cash/finance sales, quotation, customer, reports (~25 sub-features) |
| **finance** | การเงิน — payment, account receivable |
| **inquiry** | สอบถามสต็อก — ตามเงื่อนไข, วันรับ, สต็อกคงเหลือ, รถขายได้ |
| **premiums** | ของแถม/อะไหล่ — gift-spare, product, transfer, reports, credit-note |
| **rbac** | สิทธิ์ผู้ใช้, accounts, menu templates |
| **menu** | จัดการเมนู |
| **report-builder** | สร้างรายงานแบบ visual (Zustand store) |
| **system-monitor** | health check, audit logs |
| **motorcycles** | ตัวอย่าง/legacy CRUD |
| **example** | placeholder |

**parameters** เป็น hub ใหญ่ที่สุด แบ่งเป็น:
- `setup-product`, `setup-company`, `setup-organization`, `setup-sell`, `setup-scoring`, `setup-finance`, `setup-gift`, `setup-document`, `setup-all-status`, `setup-system`, `setup-web`, `setup-rejection-reasons`

---

## API Layer (`src/regionAPI/`)

จัดตาม backend domain — แต่ละ entity มี `api.ts`, `hook.ts`, `types.ts`, `index.ts`:

| Prefix | ความหมาย | ตัวอย่าง |
|---|---|---|
| `pd` | Product | ยี่ห้อ, รุ่น, สี, ราคา |
| `st` | Stock | รับเข้า, โอน, ซ่อม, balance |
| `sl` | Sales | booking, campaign, deposit types, commission, interest rates |
| `ctm` | Customer | ลูกค้า, อาชีพ, ที่อยู่ |
| `og` | Organization | สาขา, vendor |
| `bk` | Banking | ธนาคาร, passbook |
| `doc` | Document | quotation, credit request |
| `ins` | Insurance | ประเภทประกัน |
| `pr` | Premiums | ของแถม, promotion |
| `rbac` | Access control | roles, permissions, menu management |
| `auth` | Authentication | login, token |
| `audit` | Audit | login history |
| `vat`, `rpt`, `health`, `wbst`, ... | อื่นๆ | |

Dev proxy: Vite ส่ง `/api` → `VITE_BACKEND_URL` (default `http://10.10.10.70:8099`)

---

## Routing ([`appRoutes.tsx`](frontend/src/routes/appRoutes.tsx))

Routing รวมศูนย์ในไฟล์เดียว (~694 บรรทัด) ใช้:
- `React.lazy()` + `Suspense` สำหรับ code splitting
- Nested layouts ตาม business domain
- Guards: `ProtectedRoute`, `ProtectedModuleRoute`, `AdminRoute`

| Route prefix | Layout | โมดูล |
|---|---|---|
| `/login` | — | Auth |
| `/dashboard`, `/ceo` | MainLayout | Dashboard |
| `/parameters/*` | ParametersPage | ตั้งค่าระบบ |
| `/stock/*` | StockLayout | สต็อก |
| `/sales/*` | SalesLayout | ขาย |
| `/finance/*` | FinanceLayout | การเงิน |
| `/inquiry/*` | TabNavigation | สอบถามสต็อก |
| `/premiums/*` | PremiumsLayout | ของแถม |
| `/permissions`, `/rbac/*` | RBACWorkspace | สิทธิ์ |
| `/report-builder` | — | สร้างรายงาน |

---

## Shared Components (`src/components/`)

UI ที่ใช้ข้าม feature:
- `forms/` — input, SegmentedControl, id-scanner, ...
- `layout/` — ScrollToTop, containers
- `modals/`, `navigation/`, `data-display/`, `feedback/`, `ui/`

---

## CI/CD และ Deploy

- **Active:** Jenkins ([`dockerfrontend/Jenkinsfile`](dockerfrontend/Jenkinsfile)) — build Docker image → deploy port `7777:3009`
- **Inactive:** GitLab CI (`.gitlab-ci.yml` — `when: never`)
- Build args: `VITE_BACKEND_URL`, `VITE_GOOGLE_MAPS_API_KEY`

---

## สิ่งที่ควรรู้เมื่อพัฒนาต่อ

1. **เพิ่มหน้าใหม่:** สร้างใน `features/<domain>/pages/` แล้ว register ใน `appRoutes.tsx`
2. **เรียก API:** สร้าง module ใน `regionAPI/<prefix>/<entity>/` (api + hook + types)
3. **ตั้งค่าระบบ:** อยู่ใต้ `features/parameters/setup-*`
4. **Backend source:** ไม่อยู่ใน repo นี้ — อ้างอิงจาก `SYSTEM-OVERVIEW.md` หรือ binary ใน `backend/`
5. **เอกสารออกแบบ:** [`frontend/md/design/DESIGN.md`](frontend/md/design/DESIGN.md) (ภาษาไทย)

---

## เอกสารที่เกี่ยวข้อง

| เอกสาร | เนื้อหา |
|---|---|
| [README.md](README.md) | Stack, ports, architecture สั้นๆ |
| [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) | สถาปัตยกรรมฉบับเต็ม (backend + frontend) |
| [frontend/md/design/DESIGN.md](frontend/md/design/DESIGN.md) | Design guidelines และมาตรฐานการพัฒนา |
| [frontend/md/general/doc.md](frontend/md/general/doc.md) | Docker, Jenkins, environment variables |
| [frontend/src/components/README.md](frontend/src/components/README.md) | Shared components catalog |
| [REGIONAPI_USAGE_AUDIT.md](REGIONAPI_USAGE_AUDIT.md) | รายงาน feature ที่ยังไม่ใช้ regionAPI |
