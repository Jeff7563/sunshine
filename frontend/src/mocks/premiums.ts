/**
 * ─── PREMIUM MOCKS ──────────────────────────────────────────────────────────
 * Data for Gifts, Spare Parts, Promotions, and Premium Reports.
 */

export const MOCK_PREMIUM_PRODUCTS = [
  { 
    id: '010501200044', 
    nameTh: 'สายไมล์', 
    nameEn: 'Speedometer Cable', 
    group: 1, 
    brand: 1, // HONDA
    model: 'WAVE 110i', 
    unitTh: 'เส้น', 
    buyPrice: 44, 
    sellPrice1: 85, 
    supplier: 'V001', 
    is_active: true 
  },
  { 
    id: 'GF-0001', 
    nameTh: 'หมวกกันน็อกเต็มใบ (RED)', 
    nameEn: 'Helmet Full Face (Red)', 
    group: 2, 
    brand: 1, // HONDA
    unitTh: 'ใบ', 
    buyPrice: 650, 
    sellPrice1: 950, 
    is_active: true 
  },
  { 
    id: 'GF-0002', 
    nameTh: 'เสื้อกันฝน (BLUE)', 
    nameEn: 'Raincoat (Blue)', 
    group: 2, 
    brand: 2, // YAMAHA
    unitTh: 'ชุด', 
    buyPrice: 120, 
    sellPrice1: 180, 
    is_active: true 
  },
];

export const MOCK_PROMOTIONS = [
  { 
    id: 1, 
    name: 'Summer Sale 2024', 
    type: 'discount', 
    discountPercent: 15, 
    minPurchase: 1000, 
    startDate: '2024-04-01', 
    endDate: '2024-05-31', 
    products: ['PRD-1001', 'PRD-1002'], 
    branch: 'ทุกสาขา', 
    customerGroup: 'ทุกกลุ่ม' 
  },
  { 
    id: 2, 
    name: 'VIP Reward Extra', 
    type: 'buy-gift', 
    discountPercent: 0, 
    minPurchase: 5000, 
    startDate: '2024-01-01', 
    endDate: '2024-12-31', 
    products: ['PRD-2001'], 
    branch: 'สาขากรุงเทพ', 
    customerGroup: 'VIP' 
  },
];

export const MOCK_PREMIUM_GROUPS = [
  { id: 1, group_code: 'PZ', group_name: 'อะไหล่ทั่วไป', is_active: true },
  { id: 2, group_code: 'Gift', group_name: 'ของแถม', is_active: true },
];

export const INITIAL_PREMIUM_GROUP_FORM = {
  group_code: '',
  group_name: '',
  is_active: true,
};


export const MOCK_SALE_RECORDS = [
  { id: 1, promotionId: 1, saleDocNo: 'INV202404001', saleAmount: 1250, giftQty: 0, saleDate: '2024-04-20' },
  { id: 2, promotionId: 2, saleDocNo: 'INV202404042', saleAmount: 8900, giftQty: 1, saleDate: '2024-04-25' },
];

export const MOCK_INQUIRY_PRODUCTS = [
  { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ (RED)', category: 'ของแถม', stock: 4, unitPrice: 950 },
  { code: 'GF-0002', name: 'เสื้อกันฝน (BLUE)', category: 'ของแถม', stock: 30, unitPrice: 180 },
];

export const INITIAL_PROMOTION_FORM = {
  name: '',
  type: 'discount',
  discountPercent: 0,
  minPurchase: 0,
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0],
  products: [],
  branch: 'ทุกสาขา',
  customerGroup: 'ทุกกลุ่ม',
};


export const MOCK_PREMIUM_BRANDS = [
  { id: 1, name: 'HONDA', updatedDate: '15 เม.ย. 2026', updatedUser: 'BA131' },
  { id: 2, name: 'YAMAHA', updatedDate: '10 เม.ย. 2026', updatedUser: 'BA131' },
  { id: 3, name: 'SUZUKI', updatedDate: '05 เม.ย. 2026', updatedUser: 'SP137' },
];

export const INITIAL_PREMIUM_BRAND_FORM = {
  id: '',
  name: ''
};

export const MOCK_BRANCH_PRODUCTS = [
  { id: 1, branchId: 1, branchName: 'สาขาสำนักงานใหญ่ (HQ)', code: 'PRD-1001', name: 'หมวกกันน็อก', stock: 10, buyPrice: 800, sellPrice: 1200 },
];

export const INITIAL_BRANCH_PRODUCT_FORM = {
  branch: '001',
  code: '',
  name: '',
  stock: 0,
  buyPrice: 0,
  sellPrice: 0,
};

export const REPORT_STOCK_BALANCE = [
    { id: 301, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00001', details: 'แบตเตอรี่สำรองไฟ', location: '01', amount: 13, daysIdle: 0 },
    { id: 302, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00002', details: 'สายแลน', location: '01', amount: 2, daysIdle: 0 },
];

export const REPORT_NON_MOVING = [
    { id: 101, date: '-', operator: '-', action: 'edit', target: 'GF-0010', details: 'หมวกกันน็อก (เก่า)', location: 'คลังของแถม', lastActive: '2024-02-15', daysIdle: 69 },
];

export const REPORT_SALES_AUDIT = [
    { id: 201, date: '2024-04-24 11:30', operator: 'รุ่งนภา แจ่มใส', action: 'sale', target: 'GF-0001', details: 'ขายพร้อมรถรุ่น Wave 110i #INV-8820', location: 'คลังสินค้าหลัก', amount: -1 },
];

export const REPORT_GENERAL_AUDIT = [
    { id: 1, date: '2024-04-24 10:15', operator: 'สมชาย สายลม', action: 'add', target: 'GF-0001', details: 'เพิ่มสต๊อกสินค้าใหม่จากใบรับ #IN-9901', location: 'คลังหลัก', amount: 50 },
];
