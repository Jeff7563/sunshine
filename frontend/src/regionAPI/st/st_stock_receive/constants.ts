// ค่าคงที่ของโดเมน "รับรถเข้าสต็อก" — รวมไว้ที่เดียวกันไม่ให้ hard-code กระจายตามไฟล์
// (แก้ค่าที่นี่ที่เดียว ทุกที่ที่อ้างถึงจะเปลี่ยนตาม ป้องกันพิมพ์ผิด/หลุดซิงก์)

// สภาพรถ — ใช้เทียบ formData.condition และเป็น label ในตัวเลือก/สรุป
export const VEHICLE_CONDITION = {
  NEW: 'รถใหม่',
  USED: 'รถมือสอง',
} as const;

// คำที่ใช้ค้นชื่อคลังเพื่อ auto-เลือกคลังตามสภาพรถ (เช่น "คลังรถใหม่" / "คลังมือสอง")
export const WAREHOUSE_KEYWORD = {
  NEW: 'ใหม่',
  USED: 'มือสอง',
} as const;

// สถานะเริ่มต้นของรถที่รับเข้า (source_from / stock_status)
export const READY_TO_SELL = 'พร้อมขาย';

// รหัสกลุ่มประเภทสินค้า (source_from) เริ่มต้นเมื่อเลือก "รถใหม่"
export const NEW_VEHICLE_SOURCE_GROUP = '900';

// ชื่อผู้ใช้ placeholder ที่ถือว่า "ยังไม่ระบุตัวจริง" → ให้เขียนทับด้วยชื่อผู้ใช้ที่ล็อกอิน
export const SYSTEM_USER = {
  UNKNOWN: 'ไม่ระบุ',
  ADMIN: 'ผู้ดูแลระบบ',
} as const;
export const PLACEHOLDER_CREATORS: string[] = [SYSTEM_USER.UNKNOWN, SYSTEM_USER.ADMIN];

// สาขา fallback เมื่อหาสาขาของผู้ใช้ไม่เจอ
export const DEFAULT_BRANCH_CODE = 'B01';

// การออกเลขที่ใบรับรถ (ดู Prefix Doc OS)
export const RECEIVE_DOC_PURPOSE = 'receive_vehicle';
export const RECEIVE_DOC_DATE_FORMAT = 'dmy';
