# โครงสร้างโปรเจกต์ Sunshine (ฉบับปัจจุบัน)

เอกสารภาพรวมโครงสร้างโปรเจกต์ **Sunshine** — ระบบ ERP จัดการมอเตอร์ไซค์ แยกเป็น Backend API (Go) และ Frontend Web App (React/Vite) โดยใน repo นี้มี source code หลักอยู่ที่ `frontend/` ส่วน backend เป็น binary ที่ deploy แยก

> เอกสารนี้สะท้อนสถาปัตยกรรมหลัง refactor RegionAPI — 

---

## ภาพรวมระบบ

**Sunshine** ครอบคลุมตั้งแต่ตั้งค่าระบบ, สต็อกรถ, ขาย, การเงิน, ของแถม/อะไหล่, สิทธิ์ผู้ใช้ และรายงาน

```mermaid
flowchart TB
    subgraph client [Frontend React/Vite port 3009]
        App[App.tsx]
        Routes[routes/appRoutes.tsx]
        Guards[routes/guards/]
        Features[features/ — UI only]
        RegionAPI[regionAPI/ — API + hooks]
        Middleware[middleware/http/]
    end

    subgraph server [Backend Go/Gin port 3008]
        API[REST API /api/*]
    end

    subgraph data [Infrastructure]
        PG[(PostgreSQL)]
        MySQL[(MySQL Accounts)]
        Redis[(Redis JWT)]
    end

    App --> Routes --> Guards --> Features
    Features --> RegionAPI
    RegionAPI --> Middleware
    Middleware -->|Vite proxy /api| API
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
| [`scripts/`](scripts/) | สคริปต์ migration + `check-utf8.mjs` (ตรวจ encoding ภาษาไทย) |
| [`.editorconfig`](.editorconfig) | บังคับ `charset=utf-8`, LF, final newline ทั้ง repo |
| [`.gitattributes`](.gitattributes) | กำหนด text files เป็น UTF-8 + LF ตอน commit |
| [`README.md`](README.md) | ภาพรวม stack และ ports |
| [`SYSTEM-OVERVIEW.md`](SYSTEM-OVERVIEW.md) | เอกสารสถาปัตยกรรมฉบับเต็ม (~1,100 บรรทัด) |
| [`WORK_FOR_AI.md`](WORK_FOR_AI.md) | สรุปงาน RegionAPI migration และกฎชั้นต่อชั้น |
| [`PROJECT_STRUCTURE.md`](PROJECT_STRUCTURE.md) | เอกสารโครงสร้างฉบับก่อนหน้า (อ้างอิงได้) |
| [`.gitlab-ci.yml`](.gitlab-ci.yml) | CI/CD แบบ full-stack (**ปิดใช้งาน** — ใช้ Jenkins แทน) |
| [`.agents/`](.agents/) | กฎและ skill สำหรับ AI agent |

**หมายเหตุ:** ไม่ใช่ monorepo (ไม่มี root `package.json`, workspace, หรือ `go.mod`) — frontend เป็น npm project แยกต่างหาก

---

## Tech Stack

| ชั้น | เทคโนโลยี |
|---|---|
| Frontend | React 18, Vite 5, TypeScript (strict), Tailwind CSS v4, React Router v7 |
| State/Forms | React Context (auth), custom hooks, TanStack Query, Zustand (บาง module), react-hook-form + Zod |
| HTTP | `requestJson` ผ่าน [`regionAPI/shared/fetch`](frontend/src/regionAPI/shared/fetch.ts) → [`middleware/http`](frontend/src/middleware/http/) |
| Backend (อ้างอิง) | Go 1.21+, Gin, GORM |
| Database | PostgreSQL (หลัก), MySQL (accounts), Redis (JWT session) |
| Deploy | Jenkins → Docker (`dockerfrontend/`) |

---

## สถาปัตยกรรมชั้นต่อชั้น (บังคับ)

```
Route match (appRoutes.tsx + guards)
        ↓
Auth check (regionAPI/auth — token, modules, permissions)
        ↓
Page render (features/*/pages + components/)
        ↓
RegionAPI hooks (state, business logic)
        ↓
regionAPI/*/api.ts → requestJson → middleware/http
        ↓
Backend API (/api)
```

| ชั้น | Path | ทำอะไร | ห้าม |
|---|---|---|---|
| Route | `routes/`, `routes/guards/` | จับคู่ URL, lazy load, ตรวจสิทธิ์ | เรียก API โดยตรง |
| Auth | `regionAPI/auth/` | session, token, permissions | JSX |
| Render | `features/*/pages`, `components/` | วาด UI, เรียก hooks | `requestJson`, `@/middleware/http` |
| RegionAPI | `regionAPI/{domain}/` | api, hooks, types, business logic | JSX |
| Infra | `regionAPI/shared/`, `middleware/http/` | fetch, interceptors, config | business logic |

**กฎสำคัญ:** `features/` ห้าม import `@/middleware/http` หรือ `requestJson` โดยตรง (บังคับด้วย ESLint)

---

## โครงสร้าง Frontend (`frontend/`)

```
frontend/
├── index.html              # HTML shell
├── package.json            # npm scripts: dev, build, lint, type-check, check:utf8
├── vite.config.js          # alias @ → src/, proxy /api → backend
├── tailwind.config.js
├── tsconfig.json           # paths: @/* → src/*
├── public/                 # static assets, branding
├── md/                     # design docs (DESIGN.md)
└── src/
    ├── main.tsx            # entry: QueryClientProvider → App
    ├── App.tsx             # AuthProvider + BrowserRouter + theme
    ├── bypass.ts           # dev mock / auth bypass (ห้ามแตะตอน migration)
    ├── index.css
    │
    ├── features/           # ★ UI เท่านั้น (pages/, components/, index.ts)
    ├── regionAPI/          # ★ API layer แยกตาม backend module
    │
    ├── components/         # Shared UI ข้าม feature
    ├── layouts/            # MainLayout (sidebar + outlet)
    ├── routes/             # appRoutes.tsx + guards/
    ├── utils/              # helpers (auditLogger, validation, formatDate, ...)
    ├── constants/          # translations, etc.
    ├── middleware/         # HTTP client (http/) + status pages (status/)
    ├── pages/              # standalone pages (นอก feature)
    └── assets/             # images
```

### Flow การ Boot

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

---

## Feature Layer (`src/features/`)

แต่ละ feature มีโครงสร้างย่อยมาตรฐาน — **UI เท่านั้น**:

```
features/<domain>/
├── components/     # UI เฉพาะ feature
├── pages/          # หน้าที่ผูกกับ route — render only
├── layout/         # (optional) nested route layout
└── index.ts        # barrel export (UI only)
```

> **ไม่มี** `features/*/services/`, `hooks/`, `types.ts` — API/hooks/types อยู่ที่ `regionAPI/` เท่านั้น

### Domain หลัก (15 โมดูล)

| Feature | หน้าที่ |
|---|---|
| **auth** | Login, session (`AuthProvider`); route guards อยู่ที่ `routes/guards/` |
| **dashboard** | หน้าแรกหลัง login |
| **ceo** | Executive dashboard |
| **parameters** | ตั้งค่าระบบทั้งหมด (product, company, org, sell, finance, gift, ...) |
| **stock** | สต็อกรถ — รับเข้า (`pd/`), ซ่อม (`st/`), โอน/เรียกคืน (`tf/`) |
| **sales** | ขาย — booking, order, installment, cash/finance sales, quotation, customer, reports |
| **finance** | การเงิน — payment, account receivable |
| **inquiry** | สอบถามสต็อก — ตามเงื่อนไข, วันรับ, สต็อกคงเหลือ, รถขายได้ |
| **premiums** | ของแถม/อะไหล่ — gift-spare, product, transfer, reports, credit-note |
| **rbac** | สิทธิ์ผู้ใช้, accounts, menu templates |
| **menu** | จัดการเมนู |
| **report-builder** | สร้างรายงานแบบ visual (Zustand store) |
| **system-monitor** | health check, audit logs |
| **motorcycles** | ตัวอย่าง/legacy CRUD |
| **example** | placeholder |

### Parameters sub-domains

```
features/parameters/
├── setup-product          # ยี่ห้อ, รุ่น, สี, ราคา, segment, ...
├── setup-company          # บริษัท, กลุ่มลูกค้า, creditor
├── setup-organization     # สาขา, vendor
├── setup-sell             # campaign, commission, deposit, collection zone, ...
├── setup-scoring          # คะแนนเครดิต
├── setup-finance          # ธนาคาร, AR, returned check reason
├── setup-gift             # ของแถม, อะไหล่
├── setup-document         # เอกสาร, เลขที่เอกสาร
├── setup-all-status       # สถานะต่างๆ
├── setup-system           # หน่วย, ตั้งค่าระบบ
├── setup-web              # theme, web setting
├── setup-rejection-reasons
├── layout/                # ParametersPage layout
└── pages/                 # hub pages
```

---

## API Layer (`src/regionAPI/`)

จัดตาม backend domain prefix — แต่ละ entity มาตรฐาน:

```
regionAPI/{prefix}/{entity}/
├── api.ts       # ยิง request/รับ response (requestJson) — ไม่มี UI state
├── hook.ts      # manual hook — business logic, loading, error, cache
├── types.ts     # interface/type ล้วน — ไม่ import จาก validation
├── index.ts     # barrel export
└── (optional) constants.ts, uiTypes.ts, utils/
```

### โครงสร้างระดับ domain

```
regionAPI/
├── shared/              # infra: fetch, config, authSession, apiResponse
├── hooks/               # global utilities: useSetupCrud, usePagination, useModule
├── auth/                # login, token, AuthProvider
├── {prefix}/            # pd, st, sl, ctm, og, bk, doc, pr, rbac, ...
│   ├── {entity}/        # resource เดียว (api + hook + types)
│   ├── {prefix}_shared/ # shared ภายใน domain (เช่น og/shared, pd/pd_shared)
│   └── pageHooks/       # เฉพาะ flow ซับซ้อน (orchestration หลาย API)
├── report-builder/      # report builder store + utils
└── index.ts
```

### Domain Prefix

| Prefix | ความหมาย | ตัวอย่าง entity |
|---|---|---|
| `pd` | Product | `pd_product_brand`, `pd_product_color`, `pd_product_price` |
| `st` | Stock | `st_stock_vehicle`, `st_stock_repair`, `st_inquiry_vehicle_stock` |
| `sl` | Sales | `sl_sales_booking`, `sl_campaign`, `sl_rejection_reason` |
| `ctm` | Customer | `ctm_customers`, `ctm_career`, `ctm_nationality` |
| `og` | Organization | `og_company`, `og_vendor_company`, `og_creditor_profile` |
| `bk` | Banking/Finance | `bk_account_receivable`, `bk_payment`, `bk_returned_check_reason` |
| `doc` | Document | `doc_quotation`, `doc_credit_request`, `doc_number_setup` |
| `ins` | Insurance | ประเภทประกัน |
| `pr` | Premiums | `pr_freebie`, `pr_promotion`, `pr_gift_spare_tracking` |
| `rbac` | Access control | roles, permissions, menu management |
| `auth` | Authentication | login, token |
| `audit` | Audit | `audit_action_log` |
| `vat` | VAT | `vat_config`, `vat_types` |
| `rpt` | Report templates | `rpt_templates` |
| `wbst` | Web setting | `web_setting` |
| `th` | Thai ID | `thai_id_reader` |
| `health` | Health probe | system health check |
| `ceo` | CEO dashboard | executive metrics |

### หลักการแยกไฟล์ (Clean Code)

| ไฟล์ | หน้าที่ |
|---|---|
| `types.ts` | นิยามโครงสร้างข้อมูลอย่างเดียว — ไม่สนว่าข้อมูลมาจากไหน |
| `api.ts` | คุยกับ Backend เท่านั้น — ยิง request, รับ response, ไม่จัดการ UI state |
| `hook.ts` | สมองควบคุม — นำข้อมูลจาก API มาจัดการ, caching, loading/error state |

**ทิศทาง Hook (บังคับ):** ใช้ **Manual Hook ต่อ entity** — ห้ามใช้ `createCrudEntityHook` / `adaptCrudApi` สำหรับ entity CRUD

Dev proxy: Vite ส่ง `/api` → `VITE_BACKEND_URL` (default `http://10.10.10.70:8099`)

---

## Shared Layers

### `src/components/` — UI ข้าม feature

| โฟลเดอร์ | ตัวอย่าง |
|---|---|
| `forms/` | InputField, LookupModal, DatePicker, id-scanner, SegmentedControl |
| `layout/` | ScrollToTop, PageHeader, StepFormLayout, StickyFormHeader |
| `modals/` | ConfirmSubmitModal, VoidModal, VehicleDetailModal |
| `navigation/` | SidebarMenuLayout, LineTabs, Pagination |
| `data-display/` | DataGrid, SummaryCard, StatusBadge, DashboardMainTable |
| `feedback/` | LoadingSkeleton, EmptyState, FieldError |
| `setup/` | FormInput, ActionButtons, SearchFilter — สำหรับหน้า parameters |
| `pagination/` | Pagination + usePagination |
| `dashboard/` | FilterPanel, DashboardMetrics, OpenForSaleBadge |
| `ui/` | Modal shell |

### `src/middleware/`

```
middleware/
├── http/           # Axios instance + interceptors (token, 401, 503)
├── status/         # หน้าอ้างอิง HTTP status codes
│   ├── pages/
│   ├── components/
│   ├── hooks/
│   └── ...
└── index.ts
```

### `src/utils/`

Shared utilities ที่ไม่ผูกกับ domain:
- `auditLogger` — บันทึก audit log
- `validation` — Zod schemas (เช่น `arSetupSchema`)
- `formatDateBuddhist` — จัดรูปแบบวันที่ พ.ศ.
- `filterUtils`, `devAccess`, `theme`

### `src/routes/`

```
routes/
├── appRoutes.tsx       # routing รวมศูนย์ (~694 บรรทัด)
└── guards/
    ├── ProtectedRoute.tsx
    ├── ProtectedModuleRoute.tsx
    └── AuthenticatedLayout.tsx
```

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

Routing ใช้ `React.lazy()` + `Suspense` สำหรับ code splitting

---

## CI/CD และ Deploy

- **Active:** Jenkins ([`dockerfrontend/Jenkinsfile`](dockerfrontend/Jenkinsfile)) — build Docker image → deploy port `7777:3009`
- **Inactive:** GitLab CI (`.gitlab-ci.yml` — `when: never`)
- Build args: `VITE_BACKEND_URL`, `VITE_GOOGLE_MAPS_API_KEY`

---

## วิธีเพิ่มฟีเจอร์ใหม่

### 1. เพิ่มหน้า UI

1. สร้าง `features/<domain>/pages/<PageName>.tsx`
2. สร้าง `features/<domain>/components/` ถ้าต้องการ UI เฉพาะ
3. Register route ใน `routes/appRoutes.tsx`

### 2. เพิ่ม API entity

1. สร้าง `regionAPI/<prefix>/<entity>/types.ts` — นิยาม interface
2. สร้าง `regionAPI/<prefix>/<entity>/api.ts` — ใช้ `requestJson`
3. สร้าง `regionAPI/<prefix>/<entity>/hook.ts` — manual hook
4. สร้าง `regionAPI/<prefix>/<entity>/index.ts` — barrel export
5. หน้า UI เรียก hook จาก regionAPI — **ไม่เรียก api โดยตรงจาก features**


```

---

## สิ่งที่ควรรู้เมื่อพัฒนาต่อ

1. **Backend source:** ไม่อยู่ใน repo นี้ — อ้างอิงจาก `SYSTEM-OVERVIEW.md` หรือ binary ใน `backend/`
2. **Dev bypass:** `src/bypass.ts` + auth bypass stack — **ห้ามแตะ** ตอน migration
3. **งานค้าง migration:** ST stock/inquiry บางไฟล์ยังใช้ axios, RBAC menus, thai_id_reader — ดู [`WORK_FOR_AI.md`](WORK_FOR_AI.md)

4. **เอกสารออกแบบ:** [`frontend/md/design/DESIGN.md`](frontend/md/design/DESIGN.md) (ภาษาไทย)

---

## การเข้ารหัส UTF-8 (ภาษาไทย)

โปรเจกต์ใช้ **UTF-8 without BOM** สำหรับ source code ทั้งหมด ข้อความภาษาไทยใน UI (label, validation, alert) ต้องเก็บเป็น UTF-8 ตรงๆ — ห้ามให้ editor บันทึกเป็น encoding อื่นแล้วแปลงซ้ำ (มักทำให้ข้อความกลายเป็น `เธฅเธณเธ"เธฑเธ` แทน `ลำดับ`)

### ไฟล์ป้องกัน

| ไฟล์ | หน้าที่ |
|---|---|
| [`.editorconfig`](.editorconfig) | ให้ editor ใช้ `charset = utf-8`, `end_of_line = lf` อัตโนมัติ |
| [`.gitattributes`](.gitattributes) | ให้ Git จัดการ line ending และ text encoding สม่ำเสมอ |
| [`scripts/check-utf8.mjs`](scripts/check-utf8.mjs) | สคริปต์ตรวจ BOM, mojibake, invalid UTF-8 ใน `frontend/src` |

### รันการตรวจ UTF-8

จากโฟลเดอร์ `frontend/`:

```bash
npm run check:utf8
```

ผลลัพธ์ที่ผ่าน:

```text
UTF-8 check passed (1937 files under frontend/src).
```

ถ้าพบปัญหา สคริปต์จะ exit code `1` และแสดงรายการไฟล์/บรรทัดที่น่าสงสัย เช่น BOM หรือข้อความไทยที่ encode พัง

### แก้ UTF-8 BOM อัตโนมัติ

BOM (`EF BB BF`) ไม่จำเป็นใน `.ts`/`.tsx` และอาจทำให้บางเครื่องมือทำงานผิดปกติ — ลบได้ด้วย:

```bash
# จาก root ของ repo
node scripts/check-utf8.mjs --fix-bom

# แล้วรันตรวจอีกครั้ง
cd frontend && npm run check:utf8
```


## เอกสารที่เกี่ยวข้อง

| เอกสาร | เนื้อหา |
|---|---|
| [README.md](README.md) | Stack, ports, architecture สั้นๆ |
| [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) | สถาปัตยกรรมฉบับเต็ม (backend + frontend) |
| [WORK_FOR_AI.md](WORK_FOR_AI.md) | สรุปงาน RegionAPI migration, กฎชั้นต่อชั้น, งานค้าง |
| [frontend/md/design/DESIGN.md](frontend/md/design/DESIGN.md) | Design guidelines และมาตรฐานการพัฒนา |
| [frontend/md/general/doc.md](frontend/md/general/doc.md) | Docker, Jenkins, environment variables |
| [frontend/src/components/README.md](frontend/src/components/README.md) | Shared components catalog |
| [REGIONAPI_USAGE_AUDIT.md](REGIONAPI_USAGE_AUDIT.md) | รายงาน feature ที่ยังไม่ใช้ regionAPI |
| ส่วน **การเข้ารหัส UTF-8** ในเอกสารนี้ | วิธีรัน `npm run check:utf8` และป้องกันข้อความไทยพัง |
