import * as XLSX from 'xlsx';
import { permissionColumns } from '../constants';
import type { MenuTreeItem, PermissionFlags, PermissionAccount } from '../types';

/**
 * ฟังก์ชัน Export ข้อมูลสิทธิ์ของผู้ใช้เป็นไฟล์ Excel
 * 
 * @param menuTree - โครงสร้างเมนูแบบ tree (มี parent และ children)
 * @param permissions - ข้อมูลสิทธิ์ของผู้ใช้ที่เลือก
 * @param account - ข้อมูลผู้ใช้ที่เลือก (สำหรับสร้างชื่อไฟล์)
 */
export const exportPermissionsToExcel = (
  menuTree: MenuTreeItem[],
  permissions: Record<number, PermissionFlags>,
  account: PermissionAccount
): void => {
  // เตรียมข้อมูลสำหรับ Excel โดยแปลง tree structure เป็น flat array
  const excelData = menuTree.flatMap((parent) => {
    return [
      // แถวหัวข้อกลุ่มเมนู (Parent Menu)
      {
        'กลุ่มเมนู': parent.name,
        'รหัสเมนู': parent.code,
        'ชื่อเมนู': '',
        // สร้างคอลัมน์สิทธิ์ทั้งหมดแต่เว้นว่าง (เพราะเป็นแถวหัวข้อ)
        ...permissionColumns.reduce((acc, col) => {
          acc[col.label] = '';
          return acc;
        }, {} as Record<string, string>),
      },
      // แถวเมนูย่อย (Children Menus) พร้อมสิทธิ์
      ...parent.children.map((menu) => {
        // ดึงสิทธิ์ของเมนูนี้ หรือใช้ค่าเริ่มต้นถ้าไม่มี
        const perms = permissions[menu.id] || {
          can_view: false,
          can_create: false,
          can_update: false,
          can_delete: false,
          can_export: false,
          can_print: false,
          can_approve: false,
        };
        return {
          'กลุ่มเมนู': '', // เว้นว่าง (เพราะเป็นเมนูย่อย)
          'รหัสเมนู': menu.code,
          'ชื่อเมนู': menu.name,
          // แสดง ✓ ถ้ามีสิทธิ์ เว้นว่างถ้าไม่มี
          ...permissionColumns.reduce((acc, col) => {
            acc[col.label] = perms[col.key] ? '✓' : '';
            return acc;
          }, {} as Record<string, string>),
        };
      }),
    ];
  });

  // สร้าง Workbook และ Worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(excelData);

  // กำหนดความกว้างของแต่ละคอลัมน์
  ws['!cols'] = [
    { wch: 20 }, // กลุ่มเมนู
    { wch: 15 }, // รหัสเมนู
    { wch: 30 }, // ชื่อเมนู
    { wch: 10 }, // ดูข้อมูล
    { wch: 10 }, // เพิ่ม
    { wch: 10 }, // แก้ไข
    { wch: 10 }, // ลบ
    { wch: 10 }, // ส่งออก
    { wch: 10 }, // พิมพ์
    { wch: 10 }, // อนุมัติ
  ];

  // เพิ่ม Worksheet เข้า Workbook
  XLSX.utils.book_append_sheet(wb, ws, 'สิทธิ์การใช้งาน');

  // สร้างชื่อไฟล์ตามรูปแบบ: สิทธิ์_[ชื่อ]_[นามสกุล]_[วันที่].xlsx
  const filename = `สิทธิ์_${account.acc_fname}_${account.acc_lname}_${new Date().toLocaleDateString('th-TH').replace(/\//g, '-')}.xlsx`;

  // บันทึกไฟล์ (จะ download อัตโนมัติ)
  XLSX.writeFile(wb, filename);
};
