# Frontend Tests

เทสทั้งหมดของ frontend รวมอยู่ในโฟลเดอร์ `test/` นี้ (แยกออกจาก `src/`)
รันด้วย **Vitest** + **MSW** (mock network layer)

## รันเทส

รันจาก `frontend/`:

```bash
npm test              # รันครั้งเดียว (vitest run)
npm run test:watch    # โหมด watch
npm run test:coverage # + coverage (text + cobertura) และ junit.xml
```

- ผลลัพธ์ junit → `test-results/junit.xml`
- coverage → `coverage/` (นับเฉพาะ `src/regionAPI/**` และ `src/middleware/**`)
- CI (Jenkins) รัน `npm run test:coverage` ในสเตจ **Test** — ดู `dockerfrontend/Jenkinsfile`

## โครงสร้าง

```
test/
├── README.md               ← ไฟล์นี้
├── setup.ts                ← global setup: MSW server + undici fetch primitives
├── _tools/
│   └── genApiTests.mjs     ← generator สร้างเทส smoke ให้ทุก api.ts
├── middleware/             ← เทส axios interceptor
└── regionAPI/              ← เทส API layer (mirror โครงสร้าง src/regionAPI)
    └── <prefix>/<entity>/
        ├── api.test.ts         ← เขียนมือ (mapping/payload จริง) — authoritative
        └── api.gen.test.ts     ← auto-generated smoke test — อย่าแก้มือ
```

โครงสร้างใต้ `regionAPI/` **mirror** ตาม `src/regionAPI/` จะได้รู้ว่าเทสของ entity ไหน

## ชนิดของเทส 2 แบบ

### 1. Hand-written (`*.test.ts`)

เขียนเอง assert พฤติกรรมจริง — mapping payload, edge case, regression
ตัวอย่างที่มีตอนนี้:

- `regionAPI/shared/requestJson.test.ts` — HTTP status ครบ 2xx/3xx/4xx/5xx
- `regionAPI/shared/apiResponse.test.ts` — `unwrapRow`/`unwrapRows`
- `regionAPI/og/og_main_company/api.test.ts` — MSW e2e + regression คอลัมน์ NULL
- `middleware/http/interceptors.test.ts` — axios interceptor (500 / offline / 401)

**ไฟล์เหล่านี้คือแหล่งความจริง** generator ไม่แตะและไม่ทับ

### 2. Auto-generated smoke (`*.gen.test.ts`)

สร้างโดย `test/_tools/genApiTests.mjs` — เทสระดับ "smoke":
เช็คแค่ว่า **endpoint ต่อถูก + method resolve ไม่ crash** (ไม่ได้ assert mapping)

generator จะ:

- ไล่อ่านทุก `src/regionAPI/**/api.ts`
- แกะชื่อ API object, แต่ละ method, endpoint literal (รวม resolve `const ENDPOINT = '...'`) และ HTTP verb
- gen เทสให้เฉพาะ method ที่ **ไม่มี required arg และรู้ endpoint** → เรียกได้เลย
- method ที่ต้องมี args (create/update/delete) หรือ endpoint แบบ dynamic → ใส่เป็น `it.todo(...)` (ไม่ fabricate payload มั่ว)

รัน generator ใหม่เมื่อเพิ่ม/แก้ entity:

```bash
node test/_tools/genApiTests.mjs
```

## สถานะปัจจุบัน

| รายการ | จำนวน |
|---|---|
| ไฟล์เทสรวม | 106 |
| เขียนมือ | 4 |
| auto-generated | 102 |
| เทสผ่าน | 139 |
| `todo` (รอเขียนมือ) | 361 |
| ล้มเหลว | 0 |

`todo` = method ที่ generator เรียกเองไม่ได้ (ต้องมี payload/args จริง)
เป้าถัดไป: ไล่เขียนมือแทน `todo` ทีละ domain (auth → sales → stock → …)

## แนวทางเขียนเทสใหม่

**เทส API entity ที่ต้องมี args** (แทน `todo`):
1. สร้าง `api.test.ts` ข้างๆ `api.gen.test.ts` ของ entity นั้น
2. ใส่ `// @vitest-environment node` บรรทัดแรก (เทส fetch ต้องใช้ node env — jsdom ให้ `AbortSignal` คนละ class กับที่ undici/MSW ตรวจ)
3. mock `API_URL` ให้เป็น origin เต็ม (fetch ของ node ต้องการ absolute URL):
   ```ts
   vi.mock('@/regionAPI/shared/config', async (importActual) => ({
     ...(await importActual<typeof import('@/regionAPI/shared/config')>()),
     API_URL: 'http://backend.test',
   }))
   ```
4. stub endpoint ด้วย MSW (`http.post('*/api/...', ...)`) แล้ว assert ทั้ง **payload ที่ส่งไป** และ **ค่าที่ map กลับมา**

ดู `regionAPI/og/og_main_company/api.test.ts` เป็นแม่แบบ

## สิ่งที่ต้องทำต่อ (roadmap)

เรียงตามลำดับความสำคัญ ทำเป็น batch ทีละก้อน (commit ระหว่างทางได้)

### Phase 1 — เขียนมือแทน `todo` ใน API layer (361 รายการ)
method พวก create/update/delete ที่ generator ใส่ `it.todo` ไว้ ต้องเขียนเทสจริง
ที่ assert **payload ที่ส่ง** + **ค่าที่ map กลับ** เรียงตาม domain ที่ค้างมากสุด:

| domain | todo | หมายเหตุ |
|---|---:|---|
| `ctm` (customer) | 67 | มากสุด — ลูกค้า/บัตร ปชช/ที่อยู่ |
| `pd` (product) | 57 | สินค้า/ราคา/หน่วย |
| `sl` (sales) | 47 | ขาย/จอง/คืนเงิน |
| `og` (organization) | 41 | บริษัท/สาขา/พนักงาน |
| `rbac` (access) | 37 | สิทธิ์/เมนู/role |
| `doc` (documents) | 26 | |
| `bk` (banking) | 14 | |
| `qrmc` | 13 | |
| `pr` (premiums) | 12 | |
| `st` (stock) | 9 | |
| อื่น ๆ (`rpt` `vat` `audit` `wbst` `ac` `th` `presence` `health`) | ~38 | |

> เริ่มจาก domain ที่ business-critical ก่อน (เสนอ: `auth` → `sl` → `st` → `ctm`)
> ไม่จำเป็นต้องทำครบ 100% — เน้น flow ที่พังแล้วเจ็บ (ขาย/สต็อก/เงิน) ก่อน

### Phase 2 — entity ที่ generator แกะไม่ได้ (31 ตัว)
`api.ts` 31 ตัวที่ generator parse ไม่ออก (ไม่มี `.gen.test.ts`) — มักเป็น
endpoint แบบ computed หรือ method signature ที่ regex จับไม่ได้
ต้องเขียนมือล้วน หรือปรับ `genApiTests.mjs` ให้รองรับ pattern เพิ่ม

หา list ได้ด้วย:
```bash
comm -23 \
  <(find src/regionAPI -name api.ts | sed 's#src/##;s#/api.ts##' | sort) \
  <(find test/regionAPI -name '*.gen.test.ts' | sed 's#test/##;s#/api.gen.test.ts##' | sort)
```

### Phase 3 — Hooks (124 ตัว)
เทส `hook.ts` แต่ละ entity — loading/error/cache/refetch
ใช้ `@testing-library/react` (`renderHook`) + jsdom env (ยังไม่ได้ติดตั้ง lib นี้)

### Phase 4 — Feature pages / UI (223 หน้า)
เทส component จริง — render/click/form submit/validation
ต้อง:
- `npm i -D @testing-library/react @testing-library/user-event @testing-library/jest-dom`
- ไฟล์เหล่านี้ใช้ jsdom env (default) ไม่ใช่ node
- เริ่มจากหน้า flow หลัก (ขาย/ออกบิล/รับเงิน) ก่อน

### งานเสริม (nice-to-have)
- [ ] ตั้ง coverage threshold ใน `vitest.config.ts` (เช่น funcs > 40%) แล้วให้ CI บังคับ
- [ ] เปลี่ยน Jenkins stage **Lint** จาก report-only เป็น blocking หลังเคลียร์ backlog 47 error
- [ ] เพิ่ม smoke test ให้ shared components ที่ blast กว้าง (`src/components/`)
- [ ] เทส utils สำคัญ (`src/utils/`) — format เงิน/วันที่/Thai ID

## เกร็ดสำคัญ (why it's set up this way)

- **`@vitest-environment node`** — เทสที่ยิง `fetch` จริงผ่าน MSW ต้องรันใน node env
  ไม่งั้นเจอ error `Expected signal to be an instance of AbortSignal`
  (jsdom แทน `AbortController` global ด้วย class ที่ undici ไม่รับ)
- **`test/setup.ts`** override `fetch`/`Request`/`Response` เป็นของ undici ให้ทั้ง chain ใช้ class เดียวกัน
- **`API_URL` mock** — ใน vitest `import.meta.env.DEV` ถูกบังคับเป็น `true` เสมอ
  ทำให้ `resolveBackendURL()` คืน `''` (dev proxy path) → URL เป็น relative
  node fetch resolve ไม่ได้ จึงต้อง mock `API_URL` เป็น absolute
- **alias** — `@/*` → `src/*`, `@test/*` → `test/*` (ตั้งใน `vitest.config.ts` + `tsconfig.json`)
- **`onUnhandledRequest: 'error'`** — ถ้าเทสยิง request ที่ไม่ได้ stub จะ fail ทันที (กัน false positive)
