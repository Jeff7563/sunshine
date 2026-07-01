/**
 * กำหนด mock response ราย endpoint สำหรับ dev bypass
 * แก้ไฟล์นี้เพื่อใส่ข้อมูลจริงที่ต้องการทดสอบ UI โดยไม่ต้องพึ่ง backend
 *
 * key = path ของ API (ไม่รวม query string) เช่น '/api/rbac/users'
 * value = response body ที่จะส่งกลับ (รูปแบบเดียวกับ backend)
 */
export const localApiOverrides: Record<string, unknown> = {
  // ตัวอย่าง:
  // '/api/rbac/users': { data: [{ acc_id: 1, acc_user: 'demo' }] },
};
