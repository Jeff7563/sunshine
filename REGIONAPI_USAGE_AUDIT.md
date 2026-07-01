# รายงานตรวจสอบ: Feature ที่ไม่ได้ใช้ regionAPI

เอกสารสรุปว่าแต่ละ feature domain ใน `frontend/src/features/` ใช้หรือไม่ใช้ hooks, types, api จาก [`regionAPI/`](frontend/src/regionAPI/)

**วิธีวัด:** นับไฟล์ `.ts`/`.tsx` ที่มี import จาก `@/regionAPI` หรือ `regionAPI/` ในแต่ละ feature domain (`rg -l "regionAPI" frontend/src/features/`)

**อัปเดตล่าสุด:** กรกฎาคม 2026 (หลัง refactor — ลบ `features/*/services/` แล้ว)

---

## สถานะหลัง Migration (ก.ค. 2026)

| การเปลี่ยนแปลง | รายละเอียด |
|---|---|
| **ลบ `features/*/services/`** | API ทั้งหมดย้ายไป `regionAPI/{prefix}/{entity}/` |
| **HTTP layer** | `middleware/http` (แทน `services/api.ts`, `regionAPI/http.ts`) |
| **Shared UI** | `components/setup/`, `components/pagination/` (แทน `shared/`, `parameters/shared/`) |
| **setup-sell APIs** | `regionAPI/sl/sl_campaign`, `sl_deposit_type`, `sl_expense_entry`, ... |
| **inquiry APIs** | `regionAPI/st/st_inquiry_*` (6 modules) |
| **menu / motorcycles** | `regionAPI/rbac/menu_management`, `regionAPI/pd/pd_motorcycles` |
| **finance params** | `regionAPI/bk/bk_returned_check_reason`, `bk_cashier_register` |
| **premiums backlog** | `regionAPI/pr/gift_backlog` (`usePremiumsBacklog` เรียกตรง) |

---

## สรุปภาพรวม (15 domains)

```mermaid
flowchart LR
    subgraph noAPI [ไม่ใช้ regionAPI]
        ceo[ceo]
        example[example]
        finance[finance]
    end

    subgraph heavy [ใช้ regionAPI เป็นหลัก]
        stock[stock 82 files]
        parameters[parameters 88 files]
        sales[sales 50 files]
        rbac[rbac 13 files]
    end

    subgraph partial [ใช้บางส่วน]
        premiums[premiums 21 files]
        auth[auth 5 files]
        inquiry[inquiry 2 files]
        others[dashboard menu motorcycles report-builder system-monitor]
    end

    noAPI --- partial
    partial --- heavy
```

| Feature | ไฟล์ที่ import regionAPI | สัดส่วนโดยประมาณ | สถานะ |
|---|---:|---|---|
| **stock** | 82 | ~58% | ใช้ regionAPI เป็นหลัก |
| **parameters** | 88 | ~30% | Mixed — หลาย setup ยังไม่ต่อ API |
| **sales** | 50 | ~16% | Mixed — core flows ต่อแล้ว, reports/approval ยังไม่ |
| **premiums** | 21 | ~8% | Mixed — transactional ต่อแล้ว, reports ยัง mock |
| **rbac** | 13 | ~87% | ใช้ regionAPI โดยตรงทุก tab |
| **auth** | 5 | ~50% | ใช้ regionAPI (http, rbac) |
| **system-monitor** | 2 | ~50% | ใช้ regionAPI (audit, health) |
| **inquiry** | 16 | ~30% | APIs ย้ายไป `regionAPI/st/st_inquiry_*` แล้ว (mock data ยังอยู่ใน feature types) |
| **report-builder** | 1 | ~2% | เกือบทั้งหมด client-side |
| **dashboard** | 1 | ~25% | แค่ `HeroSection` ใช้ rbacAPI |
| **menu** | 2 | ~50% | ใช้ `regionAPI/rbac/menu_management` |
| **motorcycles** | 2 | ~40% | ใช้ `regionAPI/pd/pd_motorcycles` |
| **ceo** | 0 | 0% | **ไม่ใช้ regionAPI** |
| **example** | 0 | 0% | **ไม่ใช้ regionAPI** |
| **finance** | 0 | 0% | **ไม่ใช้ regionAPI** |

---

## 1. Feature ที่ไม่ใช้ regionAPI เลย (ทั้ง domain)

### ceo

- ใช้ [`mockCeoData.ts`](frontend/src/features/ceo/mockCeoData.ts) เท่านั้น
- ไม่มี hooks/services ที่เรียก backend

### example

- หน้า demo placeholder (`ExamplePage.tsx`)
- ไม่มี data layer

### finance

- [`FinancepaymentPage.tsx`](frontend/src/features/finance/payment/pages/FinancepaymentPage.tsx) — UI prototype, `useState` + mock CRUD
- [`AccountReceivableSetupPage`](frontend/src/features/finance/account-receivable/) — react-hook-form + mock lookup
- **ไม่มี** import regionAPI, ไม่มี `services/` layer

---

## 2. Feature ที่ใช้ regionAPI แค่เล็กน้อย

### dashboard

- ใช้แค่ [`HeroSection.tsx`](frontend/src/features/dashboard/components/HeroSection.tsx) → `@/regionAPI/rbac/api`
- ส่วนอื่นเป็น static UI

### report-builder

- ใช้แค่ [`useDocImageLibrary.ts`](frontend/src/features/report-builder/hooks/useDocImageLibrary.ts) → `@/regionAPI/shared`
- ส่วนใหญ่เป็น Zustand store + client-side PDF/HTML (ไม่เรียก backend)

### menu / motorcycles

- API ย้ายไป regionAPI แล้ว — ไม่มี local `services/`:
  - [`regionAPI/rbac/menu_management`](frontend/src/regionAPI/rbac/menu_management/)
  - [`regionAPI/pd/pd_motorcycles`](frontend/src/regionAPI/pd/pd_motorcycles/)

---

## 3. Feature แบบ Mixed — sub-feature ที่ไม่ใช้ regionAPI

### sales — sub-folder ที่ **0** ไฟล์ import regionAPI

| Sub-feature | สาเหตุ |
|---|---|
| `sales-booking-approval/` | UI/mock workflow |
| `sales-booking-refund-approval/` | UI/mock workflow |
| `sales-enhance/` | ยังไม่ต่อ API |
| `sales-inquiry/` | inquiry screens ภายใน sales |
| `sales-tools/` (เช่น dawnpay) | local state |
| `sales-transaction/` | ยังไม่ต่อ API |
| `layout/` | layout shell เท่านั้น |

**sales-report/** — มี regionAPI แค่ 1 ไฟล์ (`ReportPageTemplate.tsx`) รายงานส่วนใหญ่ยังไม่ต่อ API

**sales-booking/** — มี regionAPI ใน lookup modals และ history แต่หลายหน้ายังเป็น UI layer

---

### parameters — sub-folder ที่ **0** หรือเกือบไม่ใช้ regionAPI

| Sub-feature | regionAPI | สิ่งที่ใช้ |
|---|---|---|
| `setup-rejection-reasons/` | `sl/sl_rejection_reason` | localStorage mock ผ่าน regionAPI |
| `setup-sell/booking-refund-parameters/` | `sl/sl_booking_refund_parameters` | localStorage mock ผ่าน regionAPI |
| `setup-finance/finance-cashier/` | `bk/bk_cashier_register` | in-memory mock ผ่าน regionAPI |
| `setup-company/creditor-profiles/` | `og/og_creditor_profile` | backend API |
| `setup-sell/*` (campaign, deposit, expense, ...) | `sl/sl_*` | legacy `/setup-sell/*` ผ่าน `pdRequest` |

**setup-gift** ที่ยังไม่ใช้ regionAPI entity จริง: `freebie-group`, `freebie-type`, `part-group`, `accessory-type`, `gift-stock`, `return-type`, `branch-product-master`, `product-master-list` (ใช้ mock ผ่าน `useSetupCrud`)

**interest-rates:** ใช้ regionAPI ผ่าน [`RateTabPanel.tsx`](frontend/src/features/parameters/setup-finance/interest-rates/components/RateTabPanel.tsx) และ [`rateFormUtils.ts`](frontend/src/features/parameters/setup-finance/interest-rates/utils/rateFormUtils.ts) — หน้า [`InterestRatesPage.tsx`](frontend/src/features/parameters/setup-finance/interest-rates/pages/InterestRatesPage.tsx) เป็นแค่ shell

---

### premiums — sub-folder ที่ **0** ไฟล์ import regionAPI

| Sub-feature | สาเหตุ |
|---|---|
| `reports/` (~30+ หน้า) | inline/mock data, `uiReportData.ts` |
| `inquiry/` | UI inquiry ไม่ต่อ backend |
| `setup/` | ตั้งค่า premiums ยังไม่ต่อ |
| `product-management/` | list UI |
| `quotation/` | quotation UI |
| `layout/` | shell |

**premiums/product/backlog/** ใช้ [`regionAPI/pr/gift_backlog`](frontend/src/regionAPI/pr/gift_backlog/) โดยตรง

---

### inquiry — APIs อยู่ที่ regionAPI แล้ว

| Sub-feature | regionAPI module | Backend |
|---|---|---|
| `inquiry-by-conditions/` | `st/st_inquiry_by_conditions` | **regionAPI** (`pd`, `og`, `st`) |
| `inquiry-vehicle-stock/` | `st/st_inquiry_vehicle_stock` | **regionAPI** (`stStockVehicleAPI`) |
| `inquiry-sellable-stock/` | `st/st_inquiry_sellable_stock` | **mock** (UI data ใน feature types) |
| `inquiry-in-transit/` | `st/st_inquiry_in_transit` | **mock** |
| `inquiry-by-receiving-date/` | `st/st_inquiry_by_receiving_date` | **mock** |
| `stock-on-date/` | `st/st_inquiry_stock_on_date` | **mock** |

---

## 4. Feature ที่ใช้ regionAPI เป็นหลัก (อ้างอิง)

| Feature | รูปแบบการใช้ |
|---|---|
| **stock** | เรียก `@/regionAPI/st/*` โดยตรงใน pages/hooks; [`stockApiBase.ts`](frontend/src/features/stock/services/stockApiBase.ts) เป็น deprecated re-export |
| **rbac** | ทุก tab import จาก `@/regionAPI/rbac/api`, `@/regionAPI/http` |
| **auth** | [`useAuth.tsx`](frontend/src/features/auth/hooks/useAuth.tsx), [`useDbMenu.tsx`](frontend/src/features/auth/hooks/useDbMenu.tsx) → regionAPI |
| **system-monitor** | audit + health จาก regionAPI |

---

## 5. รูปแบบที่พบ (นอกเหนือจาก regionAPI)

| รูปแบบ | ตัวอย่าง | จำนวนไฟล์ service |
|---|---|---|
| **regionAPI โดยตรง** | stock, rbac, parameters pages | ส่วนใหญ่ |
| **Wrapper บน regionAPI** | `campaignApi`, `nationalityApi`, `warehouseApi`, `inquiryApi` | ~14 ไฟล์ |
| **localStorage mock** | `rejectionReasonApi`, `bookingRefundParametersApi` | 2 |
| **setTimeout mock** | inquiry (4 screens), `cashierRegisterApi` | 5+ |
| **legacy `@/services/api`** | `creditorProfileApi`, `backlogApi` | 2 |
| **useSetupCrud + empty mock** | setup-gift hooks | หลายไฟล์ |

---

## 6. สรุปสำหรับ migration (ถ้าต้องการย้ายมา regionAPI)

**ลำดับความสำคัญสูง** (มี UI ครบแต่ยังไม่ต่อ backend จริง):

1. `finance/` — ทั้ง module
2. `inquiry/` — 4 sub-features ที่ยัง mock
3. `premiums/reports/` — รายงานทั้งกลุ่ม
4. `parameters/setup-gift/` — เกือบทั้งหมด
5. `parameters/setup-rejection-reasons/`, `booking-refund-parameters/`, `finance-cashier/`
6. `sales/sales-booking-approval`, `sales-booking-refund-approval`, `sales-report`, `sales-inquiry`

**legacy ที่ควร migrate ก่อน:**

- [`creditorProfileApi.ts`](frontend/src/features/parameters/setup-company/creditor-profiles/services/creditorProfileApi.ts)
- [`backlogApi.ts`](frontend/src/features/premiums/product/backlog/services/backlogApi.ts)

**ไม่จำเป็นต้อง migrate** (by design):

- `ceo/`, `example/` — demo/mock dashboard
- `report-builder/` — client-side tool

---

## หมายเหตุการวัด

- การนับ "ไม่ใช้ regionAPI" หมายถึง **ไม่มี import จาก `regionAPI`** ในไฟล์นั้น — อาจยังใช้ regionAPI ทางอ้อมผ่าน wrapper service
- Feature ขนาดใหญ่ (parameters, sales) มีทั้งไฟล์ที่ import regionAPI และไฟล์ที่เป็น pure UI/components ปนกัน — สัดส่วน % จึงไม่ได้หมายความว่า "ครึ่งหนึ่งของฟีเจอร์ไม่ต่อ API" แต่หมายถึง "ครึ่งหนึ่งของไฟล์ในโฟลเดอร์"

---

## เอกสารที่เกี่ยวข้อง

| เอกสาร | เนื้อหา |
|---|---|
| [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) | โครงสร้างโปรเจกต์และ API layer |
| [frontend/md/design/DESIGN.md](frontend/md/design/DESIGN.md) | มาตรฐานการพัฒนา feature-based |
