/**
 * ข้อมูลจำลองและ Interface สำหรับหน้ารายงานสินค้าคงเหลือ (Inventory Balance Report)
 */

export interface InventoryBalanceItem {
    sku: string;
    name: string;
    loc: string;
    onh: number;
    allo: number;
    avail: number;
    unit: string;
}

export const MOCK_INVENTORY_BALANCE: InventoryBalanceItem[] = [
    { sku: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ INDEX', loc: 'คลังของแถม', onh: 45, allo: 5, avail: 40, unit: 'ใบ' },
    { sku: 'GF-0002', name: 'เสื้อแจ็คเก็ต HONDA (L)', loc: 'คลังหลัก', onh: 120, allo: 0, avail: 120, unit: 'ตัว' },
    { sku: 'SP-1201', name: 'น้ำมันเครื่อง 4T (0.8L)', loc: 'คลังอะไหล่', onh: 24, allo: 10, avail: 14, unit: 'ขวด' },
    { sku: 'SP-2240', name: 'ไส้กรองอากาศแท้ (Wave)', loc: 'คลังอะไหล่', onh: 0, allo: 0, avail: 0, unit: 'ชิ้น' },
];

export const INITIAL_INVENTORY_FILTERS = {
    branch: '',             // รหัสสาขา
    productGroup: '',       // กลุ่มสินค้า
    month: '04',            // เดือนที่ตรวจสอบ
    year: '2024',           // ปีที่ตรวจสอบ
    fromPartNo: '',         // เริ่มต้นที่รหัสสินค้า
    toPartNo: '',           // ถึงรหัสสินค้า
    location: '',           // สถานที่เก็บ
    vendor: '',             // ผู้จำหน่าย
    priceLevel: '1',        // ระดับราคาที่ต้องการแสดง
    model: '',              // รุ่นสินค้า
    brand: '',              // ยี่ห้อสินค้า
    warehouse: ''           // รหัสคลังสินค้า
};
