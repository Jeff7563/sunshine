/**
 * ข้อมูลเมนูในระบบ (จาก database)
 */
export interface PermissionMenu {
  id: number; // รหัสเมนู
  name: string; // ชื่อเมนู
  code: string; // รหัสเมนู (ภาษาอังกฤษ)
  path: string; // URL path ของเมนู
  icon?: string; // ชื่อ icon (ถ้ามี)
  order_num: number; // ลำดับการแสดงผล
  parent_id: number | null; // รหัสเมนูแม่ (null = เมนูหลัก)
}

/**
 * โครงสร้างเมนูแบบ Tree (Parent + Children)
 * ใช้สำหรับแสดงผลแบบกลุ่ม
 */
export interface MenuTreeItem extends PermissionMenu {
  children: PermissionMenu[]; // เมนูย่อยทั้งหมดภายใต้เมนูนี้
}

/**
 * ข้อมูลผู้ใช้งาน (Account) ในระบบ
 */
export interface PermissionAccount {
  acc_id: number; // รหัสผู้ใช้
  acc_user: string; // Username
  acc_fname: string; // ชื่อจริง
  acc_lname: string; // นามสกุล
  acc_duty: string; // ตำแหน่ง
  acc_status?: string; // สถานะ
  on_off?: string; // เปิด/ปิดการใช้งาน
  email?: string; // อีเมล
  branch_name?: string; // ชื่อสาขา
}

/**
 * สิทธิ์การใช้งานทั้ง 7 ประเภท
 * ใช้เป็น base interface สำหรับสิทธิ์ทั้งหมด
 */
export interface PermissionFlags {
  can_view: boolean; // ดูข้อมูล
  can_create: boolean; // เพิ่มข้อมูล
  can_update: boolean; // แก้ไขข้อมูล
  can_delete: boolean; // ลบข้อมูล
  can_export: boolean; // ส่งออกข้อมูล (Excel, PDF, ฯลฯ)
  can_print: boolean; // พิมพ์ข้อมูล
  can_approve: boolean; // อนุมัติข้อมูล
}

/**
 * สิทธิ์ของผู้ใช้สำหรับเมนูหนึ่งๆ
 * รวมข้อมูลเมนูและสิทธิ์เข้าด้วยกัน
 */
export interface AccountPermission extends PermissionFlags {
  menu_id: number; // รหัสเมนู
  menu_code: string; // รหัสเมนู (ภาษาอังกฤษ)
  menu_name: string; // ชื่อเมนู
}

/**
 * โครงสร้างข้อมูลสำหรับบันทึกสิทธิ์ (ส่งไป Backend)
 */
export interface AccountPermissionPayload {
  acc_user: string; // Username ของผู้ใช้ที่จะบันทึกสิทธิ์
  permissions: Array<PermissionFlags & { menu_id: number }>; // สิทธิ์ทั้งหมดพร้อมรหัสเมนู
}