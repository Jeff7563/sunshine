# สรุปงาน RegionAPI / Architecture

## 1. สิ่งที่ให้ทำ (เป้าหมายรวม)

### A. Migration หลัก (`features` → `regionAPI`)
- `features/**` เหลือแค่ `pages/`, `components/`, `index.ts`
- Logic ย้ายไป `regionAPI/{domain}/` ตาม backend prefix
- **ไม่แตะ** bypass stack (`bypass.ts`, `local/`, `authBypass`)

### B. Shared Consolidation Plan
| Layer | เป้าหมาย |
|-------|----------|
| `regionAPI/shared/` | infra: `apiResponse`, fetch, auth |
| `regionAPI/hooks/` | factories: `createCrudEntityHook`, `useSetupCrud` |
| `{domain}/shared` | `pr/shared`, `ctm/shared`, `pd/createPdLookupCrudApi` |
| `src/utils/` | `auditLogger`, `formatDateBuddhist`, `validation` |

### C. BK / DOC — โครงสร้าง entity มาตรฐาน
- ไม่ใช้ `pageHooks` สำหรับ CRUD ธรรมดา
- แต่ละ resource: **`api.ts` + `hook.ts` + `types.ts` + `index.ts`**

### D. Account Receivable (รายละเอียด)
- แยก Zod → `@/utils/validation` (`arSetupSchema`)
- `types.ts` = interface ล้วน
- ย้ายออกจาก `pageHooks` → `bk_account_receivable`

### E. Architecture Pipeline (บังคับ)
```
Route match → Auth check → Page render → RegionAPI hooks → api.ts → middleware → Backend
```
| ชั้น | Path | ห้าม |
|------|------|------|
| Route | `routes/`, `routes/guards/` | เรียก API |
| Auth | `regionAPI/auth/` | JSX |
| Render | `features/*/pages`, `components/` | `requestJson`, `@/middleware/http` |
| RegionAPI | `regionAPI/{domain}/` | JSX |

---

## 2. สิ่งที่ทำไปแล้ว

### Migration & cleanup
- ย้าย types/hooks/utils จาก `features` → `regionAPI` (bulk scripts)
- ESLint guard ห้าม types/hooks/utils ใน `features`
- Restore `regionAPI/parameters/` (types + pageHooks shims + services/utils)
- ลบ duplicate Shared UI ใน inquiry/stock (Pagination, LookupModal, VoidModal → `components/`)
- ย้าย Shared API ที่เหลือ → regionAPI (sales-dashboard, rbac lookup, health probe, report-builder export)

### Shared Consolidation (ตาม plan todos)
| งาน | สถานะ |
|-----|--------|
| `shared/apiResponse.ts` + re-export ใน `og/shared`, `pd/pd_shared` | ทำแล้ว |
| ลบ 9 duplicate `parameters/pageHooks` ที่ mirror entity hooks | ทำแล้ว |
| Migrate CTM+PD hooks → `createCrudEntityHook` (~32 ไฟล์) | ทำแล้ว |
| `createPdLookupCrudApi` (10 APIs) + `createCtmCrudApi` (10 APIs) | ทำแล้ว |
| รวม `auditLogger` + `formatDateBuddhist` ใน `src/utils` | ทำแล้ว |
| `pr/shared/reportConstants.ts` (10 report constants) | ทำแล้ว |
| `parameters/types` re-export จาก entity (10 ไฟล์) | ทำแล้ว |
| Helpers: `adaptCrudApi`, `createCrudEntityHookWithAliases` | ทำแล้ว |

### BK refactor
- ลบ `regionAPI/bk/pageHooks/` ทั้งหมด
- สร้าง:
  - `bk_account_receivable/` (types, api mock, hook)
  - `bk_payment/` (types, api mock, hook)
- อัปเดต `AccountReceivableSetupPage`, `FinancepaymentPage`

### Account Receivable structure
- Validation → `@/utils/validation`
- `types.ts` ไม่ import จาก validation
- `defaultARFormData` อยู่ใน entity `types.ts`

---

## 3. สิ่งที่ต้องทำต่อ

### ด่วน / ค้างจากคำสั่งล่าสุด
| รายการ | สถานะ |
|--------|--------|
| Architecture Pipeline refactor (Phase 0–4) | **ทำแล้ว** |
| Migrate manual hooks ใน OG/DOC/VAT/ST (~50 ไฟล์) | ยังค้าง |
| Unify axios → `requestJson` ทั้ง entity | ยังค้าง |

### จาก Shared Plan — Phase ยังไม่ครบ
| งาน | รายละเอียด |
|-----|------------|
| **Hook migration ที่เหลือ** | ~50+ entity hooks ใน OG, DOC, VAT, ST ยัง manual (ทำแค่ CTM+PD) |
| **PD API factory** | migrate เพิ่ม: brand, type, model, segment ฯลฯ (~8+ ไฟล์) |
| **CTM API factory** | `ctm_grade`, `ctm_prefix`, `ctm_group` ฯลฯ ยังไม่ใช้ factory |
| **`parameters/types` re-export** | ทำ 10/47 ไฟล์ — เหลือ ~37 |
| **Dashboard columns** | `formatVehicleType` ซ้ำ SL/ST — ยังไม่รวม |
| **`usePresence` rename** | PR vs Redis collision — ยังไม่แก้ |
| **HTTP client มาตรฐาน** | ~80 ใช้ `requestJson`, ~12 ใช้ axios — ยังไม่ unify |
| **`useSetupCrud` gift pages** | 6 wrappers ใน parameters — ยังไม่ consolidate |

### BK / Finance เฉพาะ
| งาน | รายละเอียด |
|-----|------------|
| **Backend จริง** | `bk_account_receivable`, `bk_payment` ยังเป็น mock API |
| **`FinancepaymentPage`** | ยังมี `useFinancePayment` inline ในหน้า — ควรย้ายมาใช้ `useBkPayment` |
| **`useNumberSetup` / `useDocumentGenerator`** | อยู่ `parameters/pageHooks` — ควรย้ายไป `doc/doc_set_document_prefixes` หรือ entity doc ที่เหมาะสม |

### pageHooks ที่ยังมี (ถูกต้องบางส่วน)
ยังมีและ **สมเหตุสมผล** สำหรับ flow ซับซ้อน:
- `sl/pageHooks/` (~sales order, installment, customer profile)
- `pr/pageHooks/` (~premiums flows)
- `parameters/pageHooks/` (setup orchestration)
- `ctm_customers/useCustomerProfilePage.ts` (orchestration หลาย API)

**ไม่ต้องลบทั้งหมด** — ลบเฉพาะที่ซ้ำ entity หรือเป็น barrel เปล่า (เช่น `doc/pageHooks`)

---

## 4. โครงสร้างเป้าหมาย (จำง่าย)

```
features/          → UI เท่านั้น
regionAPI/
  shared/          → infra (fetch, apiResponse)
  hooks/           → React factories
  {domain}/
    bk_*/          → api + hook + types  (resource เดียว)
    pageHooks/     → เฉพาะ flow ซับซ้อน (PR, SL) — ไม่ใช่ทุก module
src/utils/         → validation, auditLogger, format
```

---

## 5. ลำดับแนะนำถัดไป
ดำเนินการแก้ไขตามสั่ง 


 
## รูปแบบการเขียน api (โค้ดที่โชว์เป็นโค้ดตัวอย่าง)
import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type {
  DocQuotationCreatePayload,
  DocQuotationRecord,
  DocQuotationUpdateStatusPayload,
} from './types';

const ENDPOINT = '/api/doc/quotations';

export const docQuotationAPI = {
  list: async (): Promise<DocQuotationRecord[]> => {
    const res = await requestJson<ApiResponse<DocQuotationRecord[]> | DocQuotationRecord[]>(
      ENDPOINT,
      { method: 'GET' },
      'Failed to fetch quotations'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<DocQuotationRecord | null> => {
    const res = await requestJson<ApiResponse<DocQuotationRecord> | DocQuotationRecord>(
      `${ENDPOINT}/${id}`,
      { method: 'GET' },
      'Failed to fetch quotation'
    );
    return unwrapRow(res) ?? null;
  },

  create: async (payload: DocQuotationCreatePayload): Promise<DocQuotationRecord> => {
    const res = await requestJson<ApiResponse<DocQuotationRecord> | DocQuotationRecord>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create quotation'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create quotation');
    return row;
  },

  updateStatus: async (id: number, payload: DocQuotationUpdateStatusPayload): Promise<DocQuotationRecord> => {
    const res = await requestJson<ApiResponse<DocQuotationRecord> | DocQuotationRecord>(
      `${ENDPOINT}/${id}/status`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      'Failed to update quotation status'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update quotation status');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${ENDPOINT}/${id}`,
      { method: 'DELETE' },
      'Failed to delete quotation'
    );
  },
};







## หลักกการแยก clean code
types.ts (Data Definition): ทำหน้าที่นิยามโครงสร้างข้อมูลอย่างเดียว (ขอมองเห็นภาพร่าง ไม่สนว่าข้อมูลจะมาจากไหนหรือทำงานอย่างไร)

api.ts : ทำหน้าที่คุยกับภายนอก (Backend) เท่านั้น มีหน้าที่ยิง Request และรับ Response กลับมา ไม่สนใจสถานะของ UI

hooks.ts (Business Logic & State Management): ทำหน้าที่เป็นสมองควบคุม นำข้อมูลจาก API มาจัดการ จัดเก็บ ทำ Caching หรือคอยอัปเดตสถานะ (Loading, Error) เพื่อส่งต่อให้ UI นำไปวาดหน้าจอ



## เข้มงวด 
1. เข้มงวดเรื่อง Return Path (rp): ใน Phase 3 ตอนปรับแต่ง AuthProvider และ Route Guards ตรวจสอบให้มั่นใจว่า กลไกการจำ URL ล่าสุด (state={{ from: location }}) ยังคงทำงานได้สมบูรณ์แบบ เพื่อไม่ให้กระทบ UX เวลา Session หมดอายุแล้ว User ต้องล็อกอินใหม่

2. ระวังเรื่องตระกูล Parameters: ใน Phase 0 หลังจากรันสคริปต์ migrate-parameters-types.mjs แล้ว รบกวนตรวจสอบให้มั่นใจว่าหน้าจอที่เกี่ยวกับตระกูล parameters ทั่งหมด (ซึ่งมีประมาณ 90 กว่าหน้า) จะต้องไม่มีหน้าไหนที่ Type พังหรือคอมไพล์ไม่ผ่าน

3. การคงสภาพ Dev-only UI Shim: รับทราบและเห็นด้วยกับการเว้น bypass stack (authBypass) ไว้ตาม WORK_FOR_AI.md เพื่อไม่ให้กระทบระบบ Mock ในเครื่องระหว่างพัฒนา

4. ยึดธีมเดิม: ในการย้าย Shared UI ไปที่ @/components/* ขอให้รักษา Style/Theme (Minimalist / ส้ม-ขาว หรือ Layout เดิมที่มีอยู่) ไว้ให้ครบถ้วน ห้ามเปลี่ยนสไตล์โดยไม่แจ้ง


## ลำดับขั้นตอนการทำงาน
[ผู้ใช้กดลิงก์ / เปลียน URL] (เช่น กดไปหน้า /stock)
            │
            ▼
 1. Route Matching ───> React Router หาว่า URL นี้ต้องใช้ Component ไหน
            │
            ▼
 2. Middleware Start ──> [ตรงนี้คือจุดที่ Middleware เริ่มทำงาน!]
            │            - ดัก Request ไว้ไม่ให้เรนเดอร์หน้าเพจทันที
            │            - ดึง Token ออกมาเช็ค
            │            - ยิงถาม RegionAPI: "คนนี้มีสิทธิ์เข้าหน้า /stock ไหม?"
            │
            ┌─────────────── ผลการตรวจสอบ ───────────────┐
            ▼                                            ▼
     [กรณีที่ 1: ผ่าน]                             [กรณีที่ 2: ไม่ผ่าน]
            │                                            │
            ▼                                            ▼
 3. Render Page                              3. Redirect (rd)
    - ยอมให้เข้าประตูกลาง                        - สั่งเปลี่ยนเส้นทางไป /login
    - วาดหน้าจอ StockPage ขึ้นมา                  - พร้อมจำ Return Path (rp)





## 1. แก้ทันที (หลุด Pipeline / ซ้ำซ้อน)
รายการ	สถานะ
features/sales/sales-dashboard/service.ts
ยังอยู่ และมี requestJson — hook ใช้ regionAPI/.../api.ts แล้ว แต่ไฟล์เก่ายังไม่ลบ
Utils ซ้ำใน features/parameters/
ยังมี copy คู่กับ regionAPI/parameters/ เช่น insurance-types/utils/, setup-number/utils/, product-price/utils/excelTemplates.ts — ควรลบใน features แล้ว import จาก regionAPI
features/parameters/shared/utils/auditLogger.ts
ยังเป็น re-export เก่า — ควรใช้ @/utils/auditLogger โดยตรง
2. Pipeline UI — ยังไม่ครบตามแผน Phase 2
รายการ	สถานะ
StickyFormHeader
ยังมี 4 variants ใน features: sales, stock, premiums, inquiry — ยังไม่รวมเป็น thin wrapper บน components/layout/StickyFormHeader
Pagination 2 แบบ
ยังใช้คู่กัน: components/navigation/Pagination (inquiry, premiums) vs components/pagination + usePagination (setup pages) — แผนต้องการรวมมาตรฐานเดียว
InquiryStickyFormHeader
ยังอยู่ใน features/inquiry/layout/
สิ่งที่ทำแล้ว: inquiry Pagination/LookupModal/VoidModal, stock VoidModal → components/

3. regionAPI/parameters/ — โครงสร้างชั่วคราว
มีแล้ว ~111 ไฟล์ (types + pageHooks + services) แต่ยังเป็น shim layer ไม่ใช่เป้าหมายสุดท้าย:

pageHooks/*/services/*.ts ยังเป็น legacy fetch แยกจาก entity จริง (sl_*, og_*, bk_*)
ควรย้ายทีละตัวไป regionAPI/{domain}/{entity}/api.ts + createCrudEntityHook
useNumberSetup / useDocumentGenerator ยังอยู่ parameters/pageHooks — แผนระยะถัดไปคือย้ายไป doc/doc_set_document_prefixes
4. Type-check / Build (ยังไม่ผ่าน)
รัน npm run type-check ยังมี error จำนวนมาก (~1,000+) จากหลายโมดูล เช่น:

regionAPI/sl/pageHooks/sales-order/
regionAPI/st/st_inquiry_* (PD API signature ไม่ตรง)
regionAPI/parameters/pageHooks บางจุด (types/services)
Pipeline refactor ไม่ได้ทำให้ type-check ผ่านทั้งโปรเจกต์ — ต้องไล่แก้เป็นกลุ่ม

5. งานระยะยาว (out of scope รอบก่อน แต่ยังค้างใน WORK_FOR_AI.md)
ลำดับ	งาน
1
Migrate manual hooks ใน OG, DOC, VAT, ST (~50 ไฟล์) → createCrudEntityHook
2
Unify HTTP: axios → requestJson (~12 entity ยังใช้ axios)
3
parameters/types re-export เหลือ ~37/47 ไฟล์
4
PD/CTM API factory เพิ่ม (brand, model, ctm_grade ฯลฯ)
5
BK/Finance: mock API → backend จริง, FinancepaymentPage → useBkPayment
6
แยก appRoutes.tsx (~694 บรรทัด) เป็น route modules
7
รวม formatVehicleType ซ้ำ SL/ST, แก้ usePresence collision
สรุปสั้นๆ
Pipeline หลักทำงานได้แล้ว (routes → auth → features UI → regionAPI → middleware) แต่ยังไม่ “ปิดงาน” 100% เพราะ:

มีไฟล์หลุด pipeline (sales-dashboard/service.ts, utils ซ้ำใน features/parameters)
Shared UI ยังไม่รวมครบ (StickyFormHeader, Pagination 2 stack)
regionAPI/parameters/ ยังเป็น shim ไม่ใช่ entity จริง
Type-check ยังพังหลายจุด
ถ้าจะทำต่อ แนะนำลำดับ: ลบไฟล์หลุด pipeline → ลบ utils ซ้ำใน features/parameters → ไล่ type-check errors ใน parameters/sl/st → ค่อย migrate entity จริงทีละ domain

ต้องการให้เริ่มจากข้อไหนก่อน บอกได้เลย

รัน npm run type-check แล้ว — จบด้วย exit code 2 (มี type error) และพบประมาณ 1,056 จุดที่ TypeScript รายงาน

นั่นยืนยันว่าแม้ Pipeline refactor จะเสร็จหลักๆ แล้ว โปรเจกต์ยัง build/type-check ไม่ผ่าน โดย error กระจายหลายโมดูล (เช่น sl/pageHooks, st/inquiry, regionAPI/parameters) ไม่ใช่แค่จุดเดียว

ถ้าจะไล่แก้ต่อ แนะนำเริ่มจากกลุ่มที่กระทบ pipeline โดยตรงก่อน: ลบ features/sales/sales-dashboard/service.ts ที่หลุด pipeline แล้วไล่ error ใน regionAPI/parameters/