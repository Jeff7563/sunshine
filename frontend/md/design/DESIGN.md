# Sunshine Project - System Design & Architecture Guidelines

เอกสารฉบับนี้อธิบายถึงสถาปัตยกรรม การออกแบบระบบ (System Design) และมาตรฐานการพัฒนา (Design Guidelines) ของโปรเจกต์ **Sunshine** (Version 2.0+) เพื่อให้ทีมพัฒนามีความเข้าใจตรงกันและสามารถพัฒนาต่อยอดได้อย่างมีประสิทธิภาพ

---

## 1. Technology Stack (เทคโนโลยีที่ใช้งาน)

### Frontend (UI & Client Logic)
* **Package Manager:** Bun (`bun.lock` — ห้ามใช้ npm/yarn/pnpm ในโปรเจกต์นี้)
* **Framework:** React 18
* **Build Tool:** Vite 5
* **Routing:** React Router DOM (v7)
* **Styling:** Tailwind CSS (v3.4)
* **API Client:** Custom fetch wrapper (`requestJson` ใน `regionAPI/shared/fetch.ts`, ใช้ `credentials: 'include'` + 15s timeout) เป็น API layer หลักของทุก entity — Axios (`src/middleware/http`) ยังมีอยู่แต่เหลือใช้แค่ไม่กี่จุด legacy และ **ห้ามใช้ตรงจาก features/** แล้ว (บังคับด้วย ESLint) + `@tanstack/react-query` (v5) สำหรับ data fetching/cache ทุก entity hook ใน `regionAPI/*/queries.ts`
* **Icons:** Lucide React, React Icons (Fa6, Tb)
* **UI/UX Components:** Sonner (Toast Notifications), SweetAlert2 (Dialogs/Modals), React Hook Form
* **Language:** TypeScript (Strict Mode + `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`)

### Backend & Infrastructure (อ้างอิง)
* **Backend:** Go (Gin Framework)
* **Database:** PostgreSQL (Primary), MySQL (Accounts)
* **Session/Cache:** Redis (JWT State Management)

---

## 2. Frontend Architecture (สถาปัตยกรรมฝั่ง Frontend)

โครงสร้างโปรเจกต์ฝั่ง Frontend ใช้รูปแบบ **Feature-Based Architecture** เพื่อลดความซับซ้อนของการจัดการโค้ดเมื่อโปรเจกต์มีขนาดใหญ่ขึ้น

```text
src/
├── features/           # โค้ดที่แบ่งตาม Business Logic / ฟีเจอร์
│   ├── auth/           # ระบบ Login/Logout
│   ├── stock/          # ระบบจัดการสต็อก
│   ├── sales/          # ระบบขาย
│   └── ...
├── components/         # Shared UI (forms, setup, pagination, layout, ...)
├── regionAPI/          # API layer แยกตาม backend module prefix (pd, st, sl, ctm, og, bk, doc, pr, rbac, auth, audit, vat, rpt, wbst, th, health, ceo, ...)
├── middleware/         # HTTP client (axios + interceptors) + status pages
├── layouts/            # โครงสร้างหน้าเว็บหลัก (Sidebar, Navbar, Footer)
├── routes/             # Routing + Guards (ProtectedRoute, ProtectedModuleRoute, AdminRoute)
├── utils/              # Helper functions กลาง (auditLogger, filterUtils, ...)
├── pages/              # หน้าเดี่ยวๆ นอก feature (เช่น InquiryDashboard)
└── App.tsx             # Root Component
```
ไม่มีโฟลเดอร์ `src/types/` แยกต่างหาก — Interface ของแต่ละ entity อยู่ใน `regionAPI/{prefix}/{entity}/types.ts` (co-located ตาม entity ไม่ใช่ global)

### โครงสร้างภายในโฟลเดอร์แต่ละ Feature
`features/` เก็บ **UI เท่านั้น** — logic และ API อยู่ที่ `regionAPI/`:
```text
features/stock/
├── components/         # UI เฉพาะ domain (เช่น RepairMainTable)
├── pages/              # Page ที่ผูก Route — เรียก hooks จาก @/regionAPI
├── layout/             # (optional) nested layout
└── index.ts            # barrel export (UI only)
```

**Request Pipeline:** Route → Auth Guard → Page render → RegionAPI hook (`queries.ts`, TanStack Query) → `api.ts` → `middleware/http` → Backend `/api`

**ห้ามใน features/:** `hooks/`, `services/`, `types.ts`, import `@/middleware/http` หรือ `@/regionAPI/shared/fetch` (`requestJson`) โดยตรง — บังคับด้วย ESLint (`no-restricted-imports`, `no-restricted-syntax` ใน `eslint.config.js`) ไม่ใช่แค่ convention

**regionAPI entity เดียว (129 entity ในโปรเจกต์นี้):** `api.ts` (fetch only) + `queries.ts` (`useQuery`/`useMutation` เขียนแยกทีละ entity ด้วยมือ — **ไม่มี** generic factory เช่น `createCrudEntityHook`/`adaptCrudApi` ในโค้ดจริง) + `types.ts` + `index.ts` barrel

---

## 3. UI/UX & Design Language (ภาษาการออกแบบและ UI)

โปรเจกต์ Sunshine เน้นความทันสมัย (Modern Design) และให้ประสบการณ์ผู้ใช้ระดับ Premium โดยมีแนวทางดังนี้:

### 3.1 Styling Patterns
* **Tailwind CSS เป็นหลัก:** ไม่เขียน CSS แบบเก่าแยกไฟล์ ยกเว้นคลาสพิเศษจริงๆ ใน `index.css`
* **Shapes & Corners:** นิยมใช้ความโค้งมนระดับสูง (เช่น `rounded-[2.5rem]`, `rounded-2xl`, `rounded-full`) เพื่อความนุ่มนวล
* **Shadows & Borders:** ใช้ `shadow-sm` ร่วมกับ Border สีอ่อน (เช่น `border-gray-100`) สร้างมิติที่สะอาดตา
* **Gradients & Glow Effects:** มีการใช้ลูกเล่น Glow effect เบาๆ (เช่น ใน Header Bar ของ `RepairMainTable` ที่ใช้พื้นหลังดำตัดแสง Glow สีส้ม `blur-[100px]`)

### 3.2 Colors Theme
* **Primary System:** โทน ขาว-เทา-ดำ (Gray 50 ถึง Gray 950) เป็นพื้นฐาน
* **Brand/Accent:** สีส้ม (Orange 500/600) เพื่อดึงสายตา หรือสีน้ำเงิน (Blue)
* **Status Colors:**
  * **สำเร็จ (Completed/Normal):** Emerald (เขียว)
  * **รอดำเนินการ (Pending):** Amber (เหลือง/ส้ม)
  * **ยกเลิก/ผิดพลาด (Cancelled):** Rose/Red (แดง)
* รูปแบบ Badge มักใช้คู่สี: `bg-{color}-50 text-{color}-600 border border-{color}-100`

### 3.3 Data Display (Table & Lists)
* **Header:** สไตล์ "Standard V4 Header Bar" (พื้นหลังเข้ม `bg-gray-950`, ตัวอักษรขาว) พร้อมลูกเล่น Icon
* **Rows:** มี Hover Effect (`hover:bg-gray-50`) หากเป็นรายการที่ยกเลิกไปแล้ว จะใช้เทคนิค `opacity-60 grayscale-[0.2]` เพื่อให้แตกต่างชัดเจน
* **Data Format:** ใช้ Tabular Nums (`tabular-nums`) สำหรับตัวเลขและวันที่, จัด Format ตัวเลข (Locale `th-TH`)

---

## 4. Component Design Principles (หลักการออกแบบ Component)

* **Presentational vs Container Components:** 
  * แยก Logic การดึงข้อมูล (Container - เช่น `Page`) ออกจาก UI (Presentational - เช่น `Table`, `Form`)
  * `RepairMainTable.tsx` เป็นตัวอย่างที่ชัดเจน โดยรับ Data ผ่าน Props (`paginatedItems`, `onEdit`, `onPageChange`) ทำให้สามารถ Reuse ได้ง่าย
* **Small & Reusable:** Component ใดที่ใช้ซ้ำเกิน 2 ครั้ง ให้ย้ายไปที่ `src/components/` (เช่น `components/pagination/`, `components/setup/`)
* **Responsive Design:** รองรับทั้ง Mobile และ Desktop ด้วย Tailwind utilities (`md:`, `lg:`)

---

## 5. State Management & Data Flow (การจัดการ State)

* **Local State:** ใช้ `useState` และ `useReducer` สำหรับ State ที่ทำงานอยู่ภายใน Component เดียว
* **Feature State:** ใช้ hooks จาก `regionAPI/{domain}/` (เช่น `useOgBranch`, `useStStockTransfer`)
* **Global State:** ใช้ React Context API สำหรับข้อมูลระดับแอปพลิเคชัน เช่น:
  * Theme / Layout State (Sidebar กาง/พับ)
  * Authentication State (ข้อมูล User ปัจจุบัน)
  * User Menus / Permissions State
* **Prop Drilling Mitigation:** เนื่องจากโปรเจกต์ไม่ใช้ Redux/Zustand หากมีการส่ง Props ซ้อนกันลึกเกิน 3 ระดับ ให้พิจารณาใช้ Component Composition (ส่งผ่าน `children`) หรือสร้าง Context เฉพาะจุด

---

## 6. Authentication & Permission Design (ระบบยืนยันตัวตนและสิทธิ์)

### Session & Routing
1. **Login:** Session ผูกกับ **httpOnly cookie** (`requestJson`/axios ส่ง `credentials: 'include'` / `withCredentials: true` ทุก request) — **ไม่มีการเก็บ JWT ใน `localStorage` อีกต่อไป** (`regionAPI/shared/authSession.ts` — `getStoredToken()` คืนค่า `null` เสมอโดยตั้งใจ กัน token หลุดจาก refresh/F5) `clearAuthSession()` เคลียร์ทั้ง `sessionStorage`/`localStorage` ที่เหลือ (`currentAccount`, `userMenus`) และยิง event `auth:clear`
2. **Protected Routes:** ควบคุมโดย Route Guards (`<ProtectedRoute />`, `<ProtectedModuleRoute />`, `<AdminRoute />` ใน `routes/guards/`) หาก session ไม่ผ่าน จะ Redirect ไปหน้า `/login`

### Menu-Based ACL (Access Control List)
ระบบสิทธิ์ผูกติดกับ "เมนู" ไม่ใช่ Role โดยตรง Frontend จะแสดงผลตามสิทธิ์ `mn_user_menus` ที่ส่งมาจาก Backend:
* `can_view`: ถ้าเป็น false จะไม่สามารถเข้าถึง Route นั้นได้เลย
* `can_create`: ซ่อน/แสดงปุ่ม "เพิ่มข้อมูล"
* `can_update`: ซ่อน/แสดงปุ่ม "แก้ไข" หรือ Action ภายในตาราง
* `can_delete`: ซ่อน/แสดงปุ่ม "ลบ/ยกเลิก" 
* **Implementation:** ใน Frontend จะมีฟังก์ชัน Helper หรือ Hook `usePermission('menu-code')` คืนค่า Object สิทธิ์ เพื่อใช้เช็คก่อน Render UI

---

## 7. Error Handling & Feedback (การจัดการข้อผิดพลาด)

เพื่อให้ UX เป็นไปในทิศทางเดียวกัน:
* **API Errors:**
  * ใช้ **SweetAlert2** สำหรับ Error ระดับรุนแรง (เช่น บันทึกข้อมูลผิดพลาด ระบบล่ม)
  * ใช้ **Sonner (Toast)** สำหรับแจ้งเตือนทั่วไป (เช่น อัปเดตข้อมูลสำเร็จ)
* **Loading States:**
  * แสดง Spinner หรือ Skeleton Loading ขณะกำลังโหลด Data
  * กรณี Action บนปุ่ม (เช่น ปุ่ม Submit) ต้องมี Loading State ภายในปุ่มเพื่อป้องกัน User กดซ้ำ (Double Click)
* **Empty States:** ตารางที่ไม่มีข้อมูล ต้องมีรูปภาพหรือข้อความสื่อสารชัดเจน (เช่น "ไม่พบข้อมูลที่ค้นหา")

---

## 8. Coding Standards (มาตรฐานการเขียนโค้ด)

1. **Naming Conventions:**
   * **Component & Interface:** `PascalCase` (เช่น `RepairMainTable.tsx`, `interface RepairData`)
   * **Variables, Functions, Hooks:** `camelCase` (เช่น `handleEdit`, `useFetchData`)
   * **Constants:** `UPPER_SNAKE_CASE` (เช่น `MAX_PAGE_SIZE`, `API_URL`)
2. **TypeScript Strictness:** 
   * ห้ามใช้ `any` พร่ำเพรื่อ ให้กำหนด Type หรือ Interface ให้ชัดเจน
   * Optional props ให้ใส่ `?` ให้ถูกต้อง
3. **Clean Code:**
   * ฟังก์ชันไม่ควรยาวเกินไป ควรแยก Logic ออกเป็น Custom Hook หรือ Helper Function ย่อย
   * เลี่ยงการทำ Nested Ternary Operator ลึกๆ แนะนำให้เขียนแยกเป็น Function (เช่น `getStatusBadge()`)

---

## 9. AI Agent / Stitch Guidelines (สำหรับ Context ของ AI)

หากนำเอกสารฉบับนี้ไปใช้เป็น Context ให้กับ AI Assistant (เช่น Stitch, Cursor, Copilot) ให้ AI ปฏิบัติตามกฎกติกา (Hard Rules) เหล่านี้อย่างเคร่งครัดเมื่อมีการ Generate Code:

### 🚨 AI Strict Rules (DOs and DON'Ts)
1. **DO NOT** ใช้ `any` Type ใน TypeScript เด็ดขาด ให้สร้าง Interface หรือ Type เสมอ
2. **DO NOT** สร้างไฟล์ CSS ใหม่ ให้ใช้ Tailwind CSS Utilities ควบคุม Layout และสีทั้งหมด
3. **ALWAYS** เคารพโครงสร้าง Feature-Based หากทำระบบใหม่ (เช่น Billing) ให้สร้างโฟลเดอร์ `src/features/billing/` และแบ่งย่อยเป็น `components`, `hooks`, `pages` — **API อยู่ที่ `regionAPI/` ไม่ใช่ใน feature**
4. **ALWAYS** ใช้ named exports สำหรับ Components ปกติ (`export const MyComponent`) และใช้ `export default` เฉพาะกับ Page Components ที่ต้องทำ Lazy Loading ใน Router
5. **ALWAYS** ใช้ `sonner` (`toast.success()`, `toast.error()`) สำหรับแจ้งเตือนสถานะการกระทำ (Action Status) และใช้ `sweetalert2` สำหรับกล่องโต้ตอบการยืนยัน (Confirmation Dialogs) ก่อนทำการลบหรือแก้ไขข้อมูลสำคัญ
6. **IMPORT PATHS:** จัดกลุ่ม Import อย่างเป็นระเบียบ (Third-party packages (React, Icons) -> Global/Shared Components -> Feature Components)

### 🧩 Standard Code Patterns (สำหรับ AI อ้างอิงเวลา Gen Code)

**1. API Service Pattern (regionAPI):**
```typescript
// regionAPI/{prefix}/{entity}/api.ts
import { requestJson } from '../../shared';
import type { MyRecord, MyUpsertPayload } from './types';

export const myEntityAPI = {
  list: async (): Promise<MyRecord[]> => {
    return requestJson<MyRecord[]>('/api/prefix/entity', { method: 'GET' }, 'Failed to fetch');
  },
  create: async (payload: MyUpsertPayload): Promise<MyRecord> => {
    return requestJson<MyRecord>('/api/prefix/entity', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 'Failed to create');
  },
};
```

API layer หลัก: `requestJson` จาก `@/regionAPI/shared` (custom fetch wrapper, `credentials: 'include'`) — **ห้าม** import `@/middleware/http` (axios) จาก features/ โดยตรง, บังคับด้วย ESLint

**2. Modern UI Container Pattern (V4 Style):**
ให้ใช้ Component Wrapper ที่มีความโค้งมน (`rounded-[2.5rem]`) และมี Header สีเข้ม (Dark Mode Header) พร้อมลูกเล่นแสงไฟ (Glow Effect) เสมอ:
```tsx
import { IconName } from 'lucide-react'; // หรือ react-icons

export const MyFeatureContainer = () => {
  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
      {/* 🧾 Standard V4 Header Bar */}
      <div className="bg-gray-950 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500 relative overflow-hidden group">
        {/* Glow Effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500 rounded-full blur-[100px] opacity-10 -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:opacity-20 transition-opacity" />
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 bg-gray-900 border border-gray-800 text-orange-500 rounded-2xl shadow-sm group-hover:scale-105 transition-transform">
             <IconName size={28} />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white tracking-tight leading-tight">ชื่อหัวข้อ (Title)</h3>
            <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-widest opacity-80 leading-none">
              คำอธิบาย (Subtitle)
            </p>
          </div>
        </div>
      </div>

      {/* 📄 Content Area */}
      <div className="p-6">
        {/* Render ข้อมูลหรือตารางที่นี่ */}
      </div>
    </div>
  );
};
```

**3. Standard Status Badge Pattern:**
การทำป้ายกำกับ (Badge) ให้ใช้โครงสร้าง Tailwind แบบเจาะจงสี (เช่น `emerald`, `amber`, `rose`) ตามสถานะ:
```tsx
<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm uppercase tracking-wider">
  <FaCheck className="w-3 h-3" /> ปกติ
</span>
```

---
**Document Revision:** v1.1.0 (Synced with codebase 2026-07-15 — API layer, auth session, folder structure corrected to match actual implementation)
