import type { ReturnedCheckReason } from '../types';

export const RETURNED_CHECK_REASON_LOOKUP_DATA: ReturnedCheckReason[] = [
  { returned_check_reason_id: 1, id: 1, returned_check_code: 'BNC01', description: 'เช็คเงินไม่พอ', remarks: 'เช็คยอดเกินวงเงินในบัญชี', is_active: true },
  { returned_check_reason_id: 2, id: 2, returned_check_code: 'INSIG01', description: 'เซ็นเต็มไม่ครบ', remarks: 'ขาดลายเซ็นเต็มและอื่นๆ', is_active: true },
  { returned_check_reason_id: 3, id: 3, returned_check_code: 'INVDAT01', description: 'วันที่ไม่ถูกต้อง', remarks: 'ลงวันที่ผิด', is_active: true },
  { returned_check_reason_id: 4, id: 4, returned_check_code: 'WRGACCT01', description: 'บัญชีผิด', remarks: 'เลขบัญชีผิด หรือปิดบัญชีแล้ว', is_active: true },
  { returned_check_reason_id: 5, id: 5, returned_check_code: 'NOAUTH01', description: 'ไม่มีลายเซ็น', remarks: 'ลายเซ็นไม่ตรงกันกับใบเสร็จ', is_active: true },
  { returned_check_reason_id: 6, id: 6, returned_check_code: 'STOP01', description: 'หยุดการจ่าย', remarks: 'ลูกค้าขอหยุดการจ่ายเช็ค', is_active: true },
  { returned_check_reason_id: 7, id: 7, returned_check_code: 'DUPL01', description: 'เช็คซ้ำ', remarks: 'มีเช็คซ้ำในระบบ', is_active: true },
  { returned_check_reason_id: 8, id: 8, returned_check_code: 'CORR01', description: 'แก้ไขข้อมูล', remarks: 'ต้องการแก้ไขข้อมูลในเช็ค', is_active: true },
  { returned_check_reason_id: 9, id: 9, returned_check_code: 'REFND01', description: 'เช็คไม่อนุญาต', remarks: 'ส่งคืนเช็คเนื่องไม่ได้รับสินค้า', is_active: true },
  { returned_check_reason_id: 10, id: 10, returned_check_code: 'OTH01', description: 'อื่นๆ', remarks: 'เหตุผลอื่นๆ ที่ไม่ระบุในข้างต้น', is_active: true },
];
