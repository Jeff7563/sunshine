# API Permission Tests

## คำอธิบาย
โฟลเดอร์นี้ใช้สำหรับทดสอบระบบ Permission ของ API ทั้งหมด

## Test Credentials
สำหรับการทดสอบ สามารถใช้ credentials เริ่มต้น:
- **Username:** `67165`
- **Password:** `19061`

Test scripts จะใช้ credentials เหล่านี้เป็นค่าเริ่มต้น (กด Enter เพื่อใช้ค่าเริ่มต้น หรือพิมพ์ credentials อื่น)

## การทดสอบ

### 1. ทดสอบด้วย curl
```bash
# ตั้งค่า credentials สำหรับทดสอบ
TEST_USERNAME="67165"
TEST_PASSWORD="19061"

# Login และรับ token
LOGIN_RESPONSE=$(curl -s -X POST http://10.10.11.187:3008/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"$TEST_USERNAME\",\"password\":\"$TEST_PASSWORD\"}")

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

# ทดสอบ GET (ต้องมี view permission)
curl -H "Authorization: Bearer $TOKEN" http://10.10.11.187:3008/motorcycles

# ทดสอบ POST (ต้องมี create permission)
curl -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"test"}' http://10.10.11.187:3008/motorcycles

# ทดสอบ PUT (ต้องมี update permission)
curl -X PUT -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"updated"}' http://10.10.11.187:3008/motorcycles/1

# ทดสอบ DELETE (ต้องมี delete permission)
curl -X DELETE -H "Authorization: Bearer $TOKEN" http://10.10.11.187:3008/motorcycles/1
```

### 2. ทดสอบด้วย test scripts
```bash
# รันทดสอบทั้งหมด
go test ./test/... -v

# รันทดสอบ permission เฉพาะ
go test ./test/permission_test.go -v
```

## Response Codes ที่คาดหวัง

| Code | ความหมาย | สาเหตุ |
|------|----------|--------|
| 200 | OK | มีสิทธิ์และดำเนินการสำเร็จ |
| 401 | Unauthorized | ไม่ได้ login หรือ token ไม่ถูกต้อง |
| 403 | Forbidden | login แล้วแต่ไม่มีสิทธิ์ทำ action นี้ |
| 500 | Internal Server Error | เกิดข้อผิดพลาดในระบบ |

## สิทธิ์ที่ต้องทดสอบ

- ✅ view - อ่านข้อมูล (GET)
- ✅ create - สร้างข้อมูล (POST)
- ✅ update - แก้ไขข้อมูล (PUT)
- ✅ delete - ลบข้อมูล (DELETE)
- ⏸️ export - ส่งออกข้อมูล (ยังไม่มี endpoint)
- ⏸️ print - พิมพ์รายงาน (ยังไม่มี endpoint)
- ⏸️ approve - อนุมัติ (ยังไม่มี endpoint)

## Endpoints ที่มี Permission Protection

### Motorcycles (menuCode: "motorcycles")
- GET `/motorcycles` - view
- GET `/motorcycles/:id` - view
- POST `/motorcycles` - create
- PUT `/motorcycles/:id` - update
- DELETE `/motorcycles/:id` - delete
- GET `/motorcycles/brands` - view
- POST `/motorcycles/brands` - create
- PUT `/motorcycles/brands/:id` - update
- DELETE `/motorcycles/brands/:id` - delete
- (รวม types, grades, colers, models)

### Stock (menuCode: "stock")
- GET `/stock/branches` - view
- POST `/stock/branches` - create
- PUT `/stock/branches/:id` - update
- DELETE `/stock/branches/:id` - delete
- (รวม warehouses, items)

### Products (menuCode: "products")
- GET `/products/types` - view
- POST `/products/types` - create
- PUT `/products/types/:id` - update
- DELETE `/products/types/:id` - delete

### Sales (menuCode: "sales")
- GET `/sales` - view
- POST `/sales` - create
- PUT `/sales/:id` - update
- DELETE `/sales/:id` - delete

### Premiums (menuCode: "premiums")
- GET `/premiums` - view
- GET `/premiums/reports/overview` - view
- POST `/premiums` - create
- PUT `/premiums/:id` - update
- DELETE `/premiums/:id` - delete

### Accounts (menuCode: "accounts")
- GET `/accounts` - view
- GET `/accounts/:id` - view
- PUT `/accounts/:id/profile` - update
