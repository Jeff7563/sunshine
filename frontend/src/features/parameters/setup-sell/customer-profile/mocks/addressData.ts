import type { ThaiTambon } from '../types';

/** ข้อมูลตัวอย่างตำบล/อำเภอ/จังหวัดไทย */
export const THAI_ADDRESS_DATA: ThaiTambon[] = [
    // กรุงเทพมหานคร
    { tambonCode: '100101', tambonName: 'พระบรมมหาราชวัง', amphurCode: '1001', amphurName: 'พระนคร', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10200' },
    { tambonCode: '100102', tambonName: 'วังบูรพาภิรมย์', amphurCode: '1001', amphurName: 'พระนคร', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10200' },
    { tambonCode: '100201', tambonName: 'ดุสิต', amphurCode: '1002', amphurName: 'ดุสิต', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10300' },
    { tambonCode: '100202', tambonName: 'วชิรพยาบาล', amphurCode: '1002', amphurName: 'ดุสิต', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10300' },
    { tambonCode: '100301', tambonName: 'กระทุ่มราย', amphurCode: '1003', amphurName: 'หนองจอก', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10530' },
    { tambonCode: '100302', tambonName: 'หนองจอก', amphurCode: '1003', amphurName: 'หนองจอก', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10530' },
    { tambonCode: '100401', tambonName: 'บางรัก', amphurCode: '1004', amphurName: 'บางรัก', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10500' },
    { tambonCode: '100402', tambonName: 'สีลม', amphurCode: '1004', amphurName: 'บางรัก', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10500' },
    { tambonCode: '100501', tambonName: 'รองเมือง', amphurCode: '1005', amphurName: 'บึงกุ่ม', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10310' },
    { tambonCode: '100601', tambonName: 'ตลาดน้อย', amphurCode: '1006', amphurName: 'สัมพันธวงศ์', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10100' },
    { tambonCode: '100602', tambonName: 'จักรวรรดิ', amphurCode: '1006', amphurName: 'สัมพันธวงศ์', provinceCode: '10', provinceName: 'กรุงเทพมหานคร', zipCode: '10100' },
    // เชียงใหม่
    { tambonCode: '500101', tambonName: 'ศรีภูมิ', amphurCode: '5001', amphurName: 'เมืองเชียงใหม่', provinceCode: '50', provinceName: 'เชียงใหม่', zipCode: '50000' },
    { tambonCode: '500102', tambonName: 'พระสิงห์', amphurCode: '5001', amphurName: 'เมืองเชียงใหม่', provinceCode: '50', provinceName: 'เชียงใหม่', zipCode: '50200' },
    { tambonCode: '500103', tambonName: 'หายยา', amphurCode: '5001', amphurName: 'เมืองเชียงใหม่', provinceCode: '50', provinceName: 'เชียงใหม่', zipCode: '50100' },
    { tambonCode: '500201', tambonName: 'จอมทอง', amphurCode: '5002', amphurName: 'จอมทอง', provinceCode: '50', provinceName: 'เชียงใหม่', zipCode: '50160' },
    { tambonCode: '500202', tambonName: 'บ้านหลวง', amphurCode: '5002', amphurName: 'จอมทอง', provinceCode: '50', provinceName: 'เชียงใหม่', zipCode: '50160' },
    { tambonCode: '500301', tambonName: 'แม่แตง', amphurCode: '5003', amphurName: 'แม่แตง', provinceCode: '50', provinceName: 'เชียงใหม่', zipCode: '50150' },
    { tambonCode: '500302', tambonName: 'ขี้เหล็ก', amphurCode: '5003', amphurName: 'แม่แตง', provinceCode: '50', provinceName: 'เชียงใหม่', zipCode: '50150' },
    // ขอนแก่น
    { tambonCode: '400101', tambonName: 'เมืองเก่า', amphurCode: '4001', amphurName: 'เมืองขอนแก่น', provinceCode: '40', provinceName: 'ขอนแก่น', zipCode: '40000' },
    { tambonCode: '400102', tambonName: 'บ้านทุ่ม', amphurCode: '4001', amphurName: 'เมืองขอนแก่น', provinceCode: '40', provinceName: 'ขอนแก่น', zipCode: '40000' },
    { tambonCode: '400103', tambonName: 'พระลับ', amphurCode: '4001', amphurName: 'เมืองขอนแก่น', provinceCode: '40', provinceName: 'ขอนแก่น', zipCode: '40000' },
    { tambonCode: '400201', tambonName: 'บ้านฝาง', amphurCode: '4002', amphurName: 'บ้านฝาง', provinceCode: '40', provinceName: 'ขอนแก่น', zipCode: '40270' },
    { tambonCode: '400202', tambonName: 'ป่าหวายนั่ง', amphurCode: '4002', amphurName: 'บ้านฝาง', provinceCode: '40', provinceName: 'ขอนแก่น', zipCode: '40270' },
    // ชลบุรี
    { tambonCode: '200101', tambonName: 'บางปลาสร้อย', amphurCode: '2001', amphurName: 'เมืองชลบุรี', provinceCode: '20', provinceName: 'ชลบุรี', zipCode: '20000' },
    { tambonCode: '200102', tambonName: 'มะขามหย่ง', amphurCode: '2001', amphurName: 'เมืองชลบุรี', provinceCode: '20', provinceName: 'ชลบุรี', zipCode: '20000' },
    { tambonCode: '200103', tambonName: 'บ้านโขด', amphurCode: '2001', amphurName: 'เมืองชลบุรี', provinceCode: '20', provinceName: 'ชลบุรี', zipCode: '20000' },
    { tambonCode: '200201', tambonName: 'บางละมุง', amphurCode: '2002', amphurName: 'บางละมุง', provinceCode: '20', provinceName: 'ชลบุรี', zipCode: '20150' },
    { tambonCode: '200202', tambonName: 'หนองปรือ', amphurCode: '2002', amphurName: 'บางละมุง', provinceCode: '20', provinceName: 'ชลบุรี', zipCode: '20150' },
    { tambonCode: '200203', tambonName: 'นาเกลือ', amphurCode: '2002', amphurName: 'บางละมุง', provinceCode: '20', provinceName: 'ชลบุรี', zipCode: '20150' },
    // สงขลา
    { tambonCode: '900101', tambonName: 'บ่อยาง', amphurCode: '9001', amphurName: 'เมืองสงขลา', provinceCode: '90', provinceName: 'สงขลา', zipCode: '90000' },
    { tambonCode: '900102', tambonName: 'เขารูปช้าง', amphurCode: '9001', amphurName: 'เมืองสงขลา', provinceCode: '90', provinceName: 'สงขลา', zipCode: '90000' },
    { tambonCode: '900103', tambonName: 'เกาะแต้ว', amphurCode: '9001', amphurName: 'เมืองสงขลา', provinceCode: '90', provinceName: 'สงขลา', zipCode: '90000' },
    { tambonCode: '900201', tambonName: 'สทิงพระ', amphurCode: '9002', amphurName: 'สทิงพระ', provinceCode: '90', provinceName: 'สงขลา', zipCode: '90190' },
    { tambonCode: '900202', tambonName: 'คลองรี', amphurCode: '9002', amphurName: 'สทิงพระ', provinceCode: '90', provinceName: 'สงขลา', zipCode: '90190' },
];
