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

export const MOCK_INQUIRY_RECORDS = [
  { id: 1, docNo: 'INV-260400041', customer: 'สมชาย ใจดี', date: '2024-04-24', amount: 4500 },
  { id: 2, docNo: 'INV-260400042', customer: 'สมหญิง รักดี', date: '2024-04-26', amount: 1250 },
];

export const MOCK_PRODUCTS = [
  { code: '010501200044', name: 'สายไมล์', price: 85, category: 'อะไหล่', cost: 44, stock: 50 },
  { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ (RED)', price: 950, category: 'ของแถม', cost: 650, stock: 10 },
];

export const MOCK_GIFT_CONTRACTS = [
  {
    contractNo: 'CN-2604-1001',
    freebies: [
      { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ', qty: 1 },
      { code: 'GF-0002', name: 'เสื้อกันฝน', qty: 1 },
    ],
  },
  {
    contractNo: 'CN-2604-1002',
    freebies: [{ code: 'GF-0002', name: 'เสื้อกันฝน', qty: 1 }],
  },
];

export const MOCK_WITHDRAWAL_RECORDS = [
  { docNo: '01PK-260400265', date: '2026-04-22', customer: 'นางสาว ดวงดาว ดาวค้างฟ้า', total: 0, status: 'ปกติ' },
  { docNo: '01PK-260400266', date: '2026-04-23', customer: 'นาย สมชาย สายสมร', total: 1500, status: 'ปกติ' },
];

export const INITIAL_INVENTORY_FILTERS = {
  branch: 'RT',
  group: 'all',
  brand: 'all',
  model: '',
  type: 'all',
  location: 'all',
  date: new Date().toISOString().split('T')[0],
};

export const PRODUCT_OPTIONS = ['สายไมล์', 'หมวกกันน็อก', 'เสื้อกันฝน', 'น้ำมันเครื่อง', 'ยางนอก'];

export const MOCK_RETURN_RECORDS = [
  { id: 1, docNo: 'RTN-26040001', date: '2026-04-24', time: '10:30', itemCode: '61100-K2J-TH0ZB', itemName: 'หน้ากากหน้าตัวบน', invoiceNo: 'INV-00123', returnQty: 1, amount: 280.15, status: 'เรียบร้อย' },
  { id: 2, docNo: 'RTN-26040002', date: '2026-04-23', time: '14:45', itemCode: '64330-K58-TC0ZD', itemName: 'บังลมด้านหน้า', invoiceNo: 'INV-00124', returnQty: 2, amount: 251.50, status: 'เรียบร้อย' },
];

export const MOCK_INVOICES = [
  { invoiceNo: 'INV-00123', date: '2026-04-20', total: 1500.00 },
  { invoiceNo: 'INV-00124', date: '2026-04-21', total: 850.00 },
];

export const MOCK_PREMIUM_PRODUCTS_EXTENDED = [
  { id: 1, name: 'หมวกกันน็อกเต็มใบ (Premium)', sku: 'HEL-99-BL', category: 'ของแถม', description: 'หมวกกันน็อกมาตรฐาน DOT', stock: 120, retailPrice: 1200, specialPrice: 950, couponDiscount: 50, isFlashSale: true, bundlePromotion: 'ลดเพิ่ม 10%', color: 'Black', size: 'XL', orderStatus: 'processing' },
  { id: 2, name: 'น้ำมันเครื่องรถสายพาน 0.8L', sku: 'OIL-4T-08', category: 'อะไหล่', description: 'น้ำมันเครื่องกึ่งสังเคราะห์', stock: 500, retailPrice: 220, specialPrice: 180, couponDiscount: 0, isFlashSale: false, bundlePromotion: '-', color: 'None', size: '0.8L', orderStatus: 'none' }
];

export const MOCK_TRANSFER_RECORDS = [
  { id: 1, docNo: 'TRF-26040001', date: '2024-04-24', from: 'สำนักงานใหญ่', to: 'สาขาย่อย A', items: 5, approver: 'สมชาย', status: 'เรียบร้อย' },
  { id: 2, docNo: 'TRF-26040002', date: '2024-04-23', from: 'สาขาย่อย B', to: 'สำนักงานใหญ่', items: 2, approver: 'สมชาย', status: 'รอดำเนินการ' },
];

export const MOCK_PREMIUM_STOCK = [
  { id: 101, chassis_no: 'PRM-BK-001', engine_no: 'ENG-001', brand: 'HONDA', model_name: 'หมวกกันน็อก', color: 'ดำ', engine_size: '0', type_code: 'GIFT', condition: 'ใหม่' },
  { id: 102, chassis_no: 'PRM-BK-002', engine_no: 'ENG-002', brand: 'HONDA', model_name: 'หมวกกันน็อก', color: 'ขาว', engine_size: '0', type_code: 'GIFT', condition: 'ใหม่' },
  { id: 201, chassis_no: 'SPR-CH-102', engine_no: 'ENG-102', brand: 'DID', model_name: 'โซ่ขับเคลื่อน', color: 'ทอง', engine_size: '0', type_code: 'SPARE', condition: 'ใหม่' },
];
