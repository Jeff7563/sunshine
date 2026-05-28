/**
 * ข้อมูลจำลองส่วนกลางสำหรับโมดูลพรีเมียม (Global Mock Data for Premiums)
 * รวบรวมข้อมูลที่ใช้งานร่วมกันในหลายหน้า เช่น สาขา, พนักงาน, คลังสินค้า และผู้จำหน่าย
 */

export const MOCK_BRANCHES = [
    { code: '01', name: 'สำนักงานใหญ่' },
    { code: '02', name: 'สาขารัชดาภิเษก' },
    { code: '03', name: 'สาขาบางนา' },
    { code: 'RT', name: 'สาขา RT (Retail)' },
];

export const MOCK_EMPLOYEES = [
    { code: 'SP137', name: 'สมพร ใจดี' },
    { code: 'SP138', name: 'สมชาย รักดี' },
    { code: 'SP044', name: 'วิไลวรรณ ขยัน' },
];

export const MOCK_WAREHOUSES = [
    { code: 'RT', name: 'คลังหน้าร้าน (Main Store)', location: 'อาคาร A ชั้น 1' },
    { code: 'WH1', name: 'คลังสินค้าสำรอง 1', location: 'อาคาร B ชั้น 2' },
    { code: 'WH2', name: 'คลังสินค้าพรีเมียม', location: 'อาคาร C ชั้น 1' },
    { code: 'SP', name: 'คลังอะไหล่/ของแถม', location: 'อาคาร A ชั้น 2' },
];

export const MOCK_SUPPLIERS = [
    { code: 'P089', name: 'บริษัท ไทยฮอนด้า จำกัด', branch: 'สาขาที่ 0000', tel: '02-648-3000', credit: 30, taxId: '0105536071049' },
    { code: 'P045', name: 'บริษัท เอ.พี. ฮอนด้า จำกัด', branch: 'สำนักงานใหญ่', tel: '02-726-7100', credit: 45, taxId: '0105523000556' },
    { code: 'P112', name: 'บริษัท ฮอนด้า ออโตโมบิล (ประเทศไทย) จำกัด', branch: 'สาขาที่ 0001', tel: '038-490-999', credit: 60, taxId: '0107537002127' },
    { code: 'P033', name: 'บริษัท ไทยซูซูกิ มอเตอร์ จำกัด', branch: 'สำนักงานใหญ่', tel: '02-680-6000', credit: 30, taxId: '0105525001234' },
    { code: 'P077', name: 'บริษัท ยามาฮ่า มอเตอร์ เอเชีย จำกัด', branch: 'สาขาที่ 0000', tel: '02-674-0990', credit: 45, taxId: '0105531007890' },
    { code: 'P155', name: 'ห้างหุ้นส่วนจำกัด พีเอส อะไหล่ยนต์', branch: 'สำนักงานใหญ่', tel: '053-123-456', credit: 15, taxId: '0573542000321' },
];

export const MOCK_PO_NUMBERS = [
    { no: 'PO2604001', date: '25/04/2026', supplier: 'บริษัท ไทยฮอนด้า จำกัด', amount: 125000, status: 'รอรับสินค้า' },
    { no: 'PO2604002', date: '26/04/2026', supplier: 'บริษัท เอ.พี. ฮอนด้า จำกัด', amount: 45000, status: 'รอรับสินค้า' },
    { no: 'PO2604003', date: '27/04/2026', supplier: 'บริษัท ไทยซูซูกิ มอเตอร์ จำกัด', amount: 89000, status: 'รับบางส่วน' },
    { no: 'PO2604004', date: '28/04/2026', supplier: 'ห้างหุ้นส่วนจำกัด พีเอส อะไหล่ยนต์', amount: 15000, status: 'รอรับสินค้า' },
];

export const MOCK_PRODUCTS = [
    { code: '61100-K2J-TH0ZB', name: 'บังโคลนหน้า (Front Fender)', unit: 'ชิ้น' },
    { code: '64330-K58-TC0ZD', name: 'ฝาครอบตัวล่าง (Lower Cover)', unit: 'ชิ้น' },
    { code: '81131-K0G-900ZC', name: 'ฝาครอบถังน้ำมัน (Fuel Tank Cover)', unit: 'ชิ้น' },
    { code: '53205-K2J-T10ZE', name: 'ฝาครอบแฮนด์ตัวบน (Upper Handle Cover)', unit: 'ชิ้น' },
    { code: 'GIFT-001', name: 'หมวกกันน็อค Sunshine V.1', unit: 'ใบ' },
    { code: 'GIFT-002', name: 'เสื้อแจ็คเก็ต Sunshine Racing', unit: 'ตัว' },
];

export const MOCK_TAX_RECORDS: any[] = [];
export const MOCK_INQUIRY_RECORDS: any[] = [];
export const MOCK_RETURN_ITEMS: any[] = [];
export const MOCK_BRANCH_EMPLOYEES = MOCK_EMPLOYEES;
export const MOCK_VENDORS = MOCK_SUPPLIERS;
