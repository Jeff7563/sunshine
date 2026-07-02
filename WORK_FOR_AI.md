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
| `regionAPI/hooks/` | global utilities เท่านั้น: `useSetupCrud`, `usePagination`, `useModule` |
| `{domain}/shared` | `pr/shared`, `og/shared`, `pd/pd_shared`, `sl/sl_shared` |
| `src/utils/` | `auditLogger`, `formatDateBuddhist`, `validation` |

**ทิศทาง Hook (บังคับ):** ใช้ **Manual Hook ต่อ entity** ตาม Hook Layer Development Guideline — ห้ามใช้ `createCrudEntityHook` / `adaptCrudApi` สำหรับ entity CRUD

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
- Restore `regionAPI/parameters/` (types + pageHooks shims + services/utils) — **ย้ายออกแล้ว** entity อยู่ใน `regionAPI/{domain}/` โดยตรง
- ลบ duplicate Shared UI ใน inquiry/stock (Pagination, LookupModal, VoidModal → `components/`)
- ย้าย Shared API ที่เหลือ → regionAPI (sales-dashboard, rbac lookup, health probe, report-builder export)

### Shared Consolidation (ตาม plan todos)
| งาน | สถานะ |
|-----|--------|
| `shared/apiResponse.ts` + re-export ใน `og/shared`, `pd/pd_shared` | ทำแล้ว |
| ลบ 9 duplicate `parameters/pageHooks` ที่ mirror entity hooks | ทำแล้ว |
| Migrate CTM+PD+SL hooks → manual template | ทำแล้ว |
| Entity `api.ts` → explicit `requestJson` (CTM 10, PD 10+, SL 6, BK/OG/PR หลายตัว) | ทำแล้ว |
| ลบ API factory (`createCtmCrudApi`, `createPdLookupCrudApi`, `setup_sell_crud`) | ทำแล้ว |
| รวม `auditLogger` + `formatDateBuddhist` ใน `src/utils` | ทำแล้ว |
| `pr/shared/reportConstants.ts` (10 report constants) | ทำแล้ว |
| Helpers: `adaptCrudApi`, `createCrudEntityHookWithAliases`, `createCrudEntityHook` | **ลบแล้ว** — ใช้ manual hook แทน |
| Migrate SL/BK/OG factory hooks → manual | ทำแล้ว |
| ย้าย types จาก `api.ts` → `types.ts` (rejection-reason, returned-check-reason, cashier-register, booking-refund-parameters) | ทำแล้ว |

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
| Entity hooks ตาม manual template (OG/DOC/VAT/ST) | ส่วนใหญ่ทำแล้ว — ตรวจ entity ใหม่ให้ครบ template |
| Unify axios → `requestJson` ทั้ง entity | **ยังค้าง** — เหลือ ST stock/inquiry (~12 ไฟล์), rbac menus, thai_id_reader |

### จาก Shared Plan — Phase ยังไม่ครบ
| งาน | รายละเอียด |
|-----|------------|
| **ST API migration** | `st_stock_*`, `st_inquiry_*` ยังใช้ axios ผ่าน `st_stock_shared` |
| **RBAC / TH API** | `rbac/my_menus`, `rbac/menu_management`, `th/thai_id_reader` ยังใช้ axios |
| **`pd_motorcycles`** | ใช้ custom `fetch` — ควรย้ายเป็น `requestJson` |
| **Dashboard columns** | `formatVehicleType` ซ้ำ SL/ST — ยังไม่รวม |
| **`usePresence` rename** | PR vs Redis collision — ยังไม่แก้ |
| **`useSetupCrud` gift pages** | PR gift hooks (4 ตัว) + ~22 หน้า parameters ยังใช้ `useSetupCrud` |

### BK / Finance เฉพาะ
| งาน | รายละเอียด |
|-----|------------|
| **Backend จริง** | `bk_account_receivable`, `bk_payment` ยังเป็น mock API |
| **`FinancepaymentPage`** | ยังมี `useFinancePayment` inline ในหน้า — ควรย้ายมาใช้ `useBkPayment` |
| **`useNumberSetup` / `useDocumentGenerator`** | อยู่ `doc/doc_number_setup/` แล้ว (ไม่ใช่ `parameters/pageHooks`) |

### pageHooks ที่ยังมี (ถูกต้องบางส่วน)
ยังมีและ **สมเหตุสมผล** สำหรับ flow ซับซ้อน:
- `report-builder/pageHooks/` (report orchestration)
- `ctm_customers/useCustomerProfilePage.ts` (orchestration หลาย API)
- `pr/pr_inquiry/`, `pr/pr_service/` (page-level hooks)

**ไม่ต้องลบทั้งหมด** — ลบเฉพาะที่ซ้ำ entity หรือเป็น barrel เปล่า

---

## 4. โครงสร้างเป้าหมาย (จำง่าย)

```
features/          → UI เท่านั้น
regionAPI/
  shared/          → infra (fetch, apiResponse)
  hooks/           → global utilities (useSetupCrud, usePagination) — ไม่ใช่ entity CRUD factory
  {domain}/
    {entity}/      → api.ts + hook.ts (manual) + types.ts  (resource เดียว)
    pageHooks/     → เฉพาะ flow ซับซ้อน (PR, SL, parameters orchestration)
src/utils/         → validation, auditLogger, format
```

---

## 5. ลำดับแนะนำถัดไป
1. Migrate ST stock/inquiry APIs: axios → `requestJson`
2. BK Finance: ต่อ backend จริง + ย้าย `useFinancePayment` ออกจากหน้า
3. PR gift hooks: manual hook + api จริง (เลิก mock + `useSetupCrud`)
4. Consolidate `formatVehicleType`, `usePresence` rename


 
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








# Hook Layer Development Guideline

โปรเจกต์นี้ใช้สถาปัตยกรรม **Feature-Based (1 Page = 1 Hook = 1 API)**  
ปรัชญา: **"ยอมให้โค้ดซ้ำ (Duplicate) ดีกว่ายอมให้โค้ดซับซ้อน (Complex)"**

### เป้าหมายหลัก
- **Traceability** — ตามบั๊กได้ตรงไฟล์ ไม่มี abstraction กลางบัง
- **Isolation** — แก้ logic ฟีเจอร์หนึ่งไม่กระทบฟีเจอร์อื่น

---

## โครงสร้างโฟลเดอร์สำหรับ 1 entity

```text
regionAPI/{domain}/{entity_name}/
├── api.ts       # HTTP เท่านั้น (requestJson) — ไม่มี UI state
├── hook.ts      # React state + business logic (เขียน manual)
├── types.ts     # interface/type ล้วน
└── index.ts     # barrel export (ถ้ามี)

features/{domain}/
├── pages/       # import hook จาก regionAPI
└── components/  # UI เท่านั้น
```

---

## พิมพ์เขียวมาตรฐาน (Manual Hook)

เขียน hook **สด (manual)** ตาม `try-catch-finally` และ state `data / loading / error`:

```typescript
// File: regionAPI/{domain}/{entity}/hook.ts
import { useEffect, useState } from 'react';
import { yourEntityAPI } from './api';
import type { YourRecordType, YourUpsertPayload } from './types';

export const useYourEntity = () => {
  const [data, setData] = useState<YourRecordType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await yourEntityAPI.listItems();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('ไม่สามารถดึงข้อมูลได้ ระบบขัดข้อง');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (payload: YourUpsertPayload) => {
    setError(null);
    try {
      const result = await yourEntityAPI.createItem(payload);
      await fetchItems();
      return result;
    } catch (err) {
      console.error('Error creating item:', err);
      setError('ไม่สามารถเพิ่มข้อมูลได้');
      throw err;
    }
  };

  const updateItem = async (id: number, payload: YourUpsertPayload) => {
    setError(null);
    try {
      await yourEntityAPI.updateItem(id, payload);
      await fetchItems();
    } catch (err) {
      console.error('Error updating item:', err);
      setError('ไม่สามารถแก้ไขข้อมูลได้');
      throw err;
    }
  };

  const deleteItem = async (id: number) => {
    setError(null);
    try {
      await yourEntityAPI.deleteItem(id);
      await fetchItems();
    } catch (err) {
      console.error('Error deleting item:', err);
      setError('ไม่สามารถลบข้อมูลได้');
      throw err;
    }
  };

  useEffect(() => {
    void fetchItems();
  }, []);

  return { data, loading, error, refetch: fetchItems, createItem, updateItem, deleteItem };
};
```

ตัวอย่างจริง: `regionAPI/og/og_province/hook.ts`, `regionAPI/ctm/ctm_grade/hook.ts`

---

## ข้อห้ามเด็ดขาด

1. **ห้ามสร้าง Generic/Adapter Hook กลาง** (`createCrudEntityHook`, `adaptCrudApi`, map string → method)
2. **ห้ามแชร์ hook ข้ามฟีเจอร์** ยกเว้น global hooks (`useAuth`, `useTheme`)
3. **ห้ามย้าย CRUD ธรรมดาเข้า `pageHooks/`** — ใช้ `pageHooks/` เฉพาะ orchestration ซับซ้อน (SL sales order, PR premiums, parameters setup)

---

## กรณีพิเศษที่ยอมรับ

| กรณี | ตัวอย่าง |
|------|----------|
| `pageHooks/` | `report-builder/pageHooks/`, `ctm_customers/useCustomerProfilePage.ts` |
| Global hooks | `useAuth`, `useSetupCrud` (UI orchestration ใน parameters) |
| Read-only / partial CRUD | `useOgProvince` มีแค่ `refetch` |
| Mock API ชั่วคราว | `bk_account_receivable`, `bk_payment` — แทนที่เมื่อ backend พร้อม |

---

## Checklist สร้าง entity ใหม่

1. `types.ts` — interface ล้วน
2. `api.ts` — `requestJson` + `unwrapRow`/`unwrapRows` (ดู template ด้านบน)
3. `hook.ts` — copy manual template, เปลี่ยนชื่อ type/API
4. Page ใน `features/` — import จาก `@/regionAPI/{domain}/{entity}`
5. ไม่ใช้ factory hook/API กลาง — เขียน `requestJson` explicit ใน `api.ts`