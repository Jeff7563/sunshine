# ระบบเมนูแบบ DB-Driven + RBAC

เอกสารนี้อธิบายว่าเมนู (navbar) ของระบบทำงานยังไง และวิธีเพิ่ม/แก้/จัดสิทธิ์เมนูโดยไม่ต้องแก้ code

---

## 1. ภาพรวม

เดิมเมนูแต่ละ feature เป็น **hardcode** (array ในแต่ละ layout) — เพิ่ม/แก้ต้องแก้ code
ตอนนี้เปลี่ยนเป็น **db-driven**: เมนูทั้งหมดมาจากฐานข้อมูล (RBAC) แล้ว frontend แค่ render ตามที่ db ส่งมา

ผลที่ได้:
- เพิ่ม/ลบ/จัดลำดับเมนู ทำผ่านหน้า **RBAC → Menus** ได้เลย ไม่ต้องแก้ code
- สิทธิ์ "ใครเห็น/ไม่เห็น เข้าได้/ไม่ได้" คุมจากหน้า RBAC เช่นกัน
- ทุก navbar ใช้ component กลางตัวเดียว

---

## 2. โครงสร้าง 3 ชั้นของเมนู

เมนูเก็บในตาราง `ac_resources` (ฝั่ง backend) เป็นต้นไม้ (tree) 3 ชั้น ผ่าน field `parent_resource_id`:

```
Root (เช่น Parameters)           parent_resource_id = NULL
  └ กลุ่ม (เช่น Setup สินค้า)      parent = Root
      └ หน้าย่อย (เช่น ประเภทสินค้า) parent = กลุ่ม
```

แต่ละ resource มี field สำคัญ:
- `resource_code` — รหัสไม่ซ้ำ (เช่น `PARAM_PRODUCT_TYPE`)
- `resource_name` — ชื่อแสดงบนเมนู
- `route_path` — path จริงของหน้า (ต้องตรงกับ route ใน `appRoutes.tsx`)
- `parent_resource_id` — ชี้ไปเมนูแม่ (ทำให้ซ้อนชั้น)
- `resource_type` — `MENU` (กลุ่ม) หรือ `PAGE` (หน้าย่อย)
- `sort_order` — ลำดับการแสดง

---

## 3. ข้อมูลไหลยังไง (flow)

```
[ac_resources ใน db]
        │  (login / โหลดเมนู)
        ▼
GET /api/auth/accessible-menus   ← backend คืนเฉพาะเมนูที่ user มีสิทธิ์
        │   ส่ง: menu_code, menu_name, route_path, parent_menu_code, permissions
        ▼
buildUserModules()  (regionAPI/auth/index.ts)
        │   ประกอบเป็น tree -> เก็บใน useAuth().modules
        ▼
SidebarMenuLayout  (components/navigation/SidebarMenuLayout.tsx)
        │   หา root จาก path ปัจจุบัน -> แปลงเป็นเมนู -> ส่งให้ SubNavbar
        ▼
[navbar แสดงผล]
```

**กฎสำคัญของ backend:** resource ที่ **ยังไม่ได้ผูก permission** = เปิดให้ทุกคนเห็น (default)
พอเริ่มผูก permission กับ resource ไหน → resource นั้นจะเห็นเฉพาะ role/user ที่ได้สิทธิ์

---

## 4. ไฟล์ที่เกี่ยวข้อง (frontend)

| ไฟล์ | หน้าที่ |
|---|---|
| `components/navigation/SidebarMenuLayout.tsx` | **Layout กลางตัวเดียว** — ทุก navbar ใช้ตัวนี้ หา root จาก path อัตโนมัติ แปลง modules→เมนู + กั้นสิทธิ์เข้าหน้า |
| `components/navigation/SubNavbar.tsx` | component แสดงแถบเมนู (รับ items มา render) |
| `features/auth/hooks/useDbMenu.tsx` | hook กลาง: แปลง `modules` (db) → รูปแบบเมนู (ใช้ในกรณีอยากดึงเมนูเองนอก layout) |
| `features/auth/hooks/useAuth.tsx` | เก็บ `modules` (เมนู+สิทธิ์ของ user) + `hasPermission(path, action)` |
| `regionAPI/auth/index.ts` | `buildUserModules()` ประกอบ tree จาก accessible-menus |
| `routes/appRoutes.tsx` | route map: `path` → page component (ยังต้องมีตรงนี้สำหรับหน้าจริง) |

> **เลิกใช้แล้ว:** layout เดิมแยกต่อ feature (PremiumsLayout / SalesLayout / StockLayout / FinanceLayout / parameters TabNavigation / inquiry TabNavigation) ถูกแทนด้วย `SidebarMenuLayout` ตัวเดียว

---

## 5. วิธีเพิ่มเมนูใหม่ (ผ่านหน้า RBAC — ไม่ต้องแก้ code)

ใช้ได้กับ **หน้าที่มี component + route อยู่แล้ว** (แค่อยากให้โผล่ในเมนู/จัดที่อยู่):

1. ไปที่ **RBAC → Menus**
2. กรอกฟอร์ม Create New Menu:
   - **Menu Code** — รหัสไม่ซ้ำ (ตัวพิมพ์ใหญ่) เช่น `PARAM_PRODUCT_NEWPAGE`
   - **Menu Name** — ชื่อที่จะโชว์
   - **เมนูแม่ (Parent)** — เลือกกลุ่มที่จะให้ไปอยู่ใต้ (เช่น "Setup สินค้า") เพื่อให้ซ้อนชั้น
   - **Route Path** — path จริงของหน้า (ต้องตรงกับ route ใน `appRoutes.tsx`)
   - **Sort Order / Icon / Active**
3. กด **Save** → ระบบเพิ่มสิทธิ์ VIEW ให้อัตโนมัติ
4. กำหนดสิทธิ์เพิ่มเติมที่ **RBAC → Matrix / ผู้ใช้งาน** (ถ้าต้องการจำกัดว่าใครเห็น)
5. user **login ใหม่ / refresh** → เมนูโผล่ใน navbar

**จัดลำดับ:** ใช้ปุ่ม ↑ / ↓ ในรายการ All Menus (สลับตำแหน่งกับเมนูพี่น้องชั้นเดียวกัน)
**ย้ายชั้น:** กด edit แล้วเปลี่ยนช่อง "เมนูแม่ (Parent)"

---

## 6. วิธีเพิ่ม "หน้าใหม่จริง" (มี component ใหม่)

ถ้าเป็นหน้าที่ยังไม่มีใน code ต้องทำ 2 ส่วน:

**ก. ฝั่ง code** (ครั้งเดียวตอนสร้างหน้า)
1. สร้าง page component (เช่น `features/.../pages/NewPage.tsx`)
2. เพิ่ม route ใน `routes/appRoutes.tsx`:
   ```
   <Route path="setup-product/newpage" element={<NewPage />} />
   ```

**ข. ฝั่ง db** (ทำผ่านหน้า RBAC ตามข้อ 5)
- เพิ่ม resource ที่ `Route Path` = `/parameters/setup-product/newpage` ให้ตรงกับ route ที่สร้างไว้

> ถ้า path ใน db ไม่ตรงกับ route ใน `appRoutes.tsx` → คลิกเมนูแล้วจะไม่เจอหน้า

---

## 7. การ seed เมนูเริ่มต้นลง db

แต่ละ feature (parameters / premiums / sales / stock / finance / inquiry) ต้องมี **root node** + กลุ่ม + หน้าย่อย ใน `ac_resources` ก่อน navbar ถึงจะมีเมนู

แนวทาง seed (ทำครั้งเดียวตอนติดตั้ง):
1. สร้าง **root** ของแต่ละ feature เช่น code `PREMIUMS`, name `Premiums`, `route_path = /premiums`
   - ชื่อ root code ที่ `SidebarMenuLayout` มองหา: ดูจาก path prefix ของ URL (เช่น `/premiums` → หา root ที่ `route_path` = `/premiums`)
2. สร้าง **กลุ่ม** (resource_type = MENU) ผูก `parent_resource_id` = root
3. สร้าง **หน้าย่อย** (resource_type = PAGE) ผูก `parent_resource_id` = กลุ่ม และตั้ง `route_path` ให้ตรงกับ route จริง
4. รีสตาร์ท backend (กัน prepared-statement cache ค้างหลังแก้ schema/ข้อมูล)

> โครงเมนูเดิมของแต่ละ feature ดูได้จาก git history ของไฟล์ layout เก่า (PremiumsLayout.tsx ฯลฯ) — เอา label + path มาใส่เป็น resource

---

## 8. สิทธิ์ (ใครเห็น / เข้าได้)

- **เห็นเมนูไหน** — คุมที่ permission ของ resource (RBAC → Matrix / Roles / ผู้ใช้งาน)
- **เข้าหน้าได้ไหม** — `SidebarMenuLayout` เช็ค `hasPermission(path, 'view')`; ไม่มีสิทธิ์ → ขึ้น "ไม่มีสิทธิ์เข้าถึง"
- **admin** — เห็น/เข้าได้ทุกเมนูเสมอ (ข้ามการกรอง)
- **แยกตามบริษัท** — resource/role ผูก `company_os_id`; user เห็นเฉพาะของบริษัทตัวเอง (+ ของที่ shared ทั้งระบบ)

---

## 9. ปัญหาที่พบบ่อย (Troubleshooting)

| อาการ | สาเหตุ / วิธีแก้ |
|---|---|
| เมนูว่างเปล่า | db ยังไม่มี root/resource ของ feature นั้น → seed ก่อน |
| sub-menu ไม่ซ้อนชั้น (แบนหมด) | resource ไม่ได้ตั้ง `parent_resource_id` → แก้ช่อง Parent ในฟอร์ม |
| คลิกเมนูแล้วไม่ไปไหน / 404 | `route_path` ใน db ไม่ตรงกับ route ใน `appRoutes.tsx` |
| เพิ่มเมนูแล้วไม่โผล่ | ยังไม่ refresh/login ใหม่ (เมนูโหลดตอน login) หรือ user ไม่มีสิทธิ์ view |
| 500 `cached plan must not change result type` | แก้ schema ขณะ backend รัน → **restart backend** |
| เห็นเมนูครบทั้งที่ตั้งสิทธิ์แล้ว | resource ยังไม่ผูก permission = เปิดให้ทุกคน (กฎ default) → ต้องผูก permission ถึงจะจำกัด |
