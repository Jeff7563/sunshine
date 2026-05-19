/**
 * ─── PRODUCT PARAMETERS ──────────────────────────────────────────────────────
 * Common lookups for Brands, Models, Colors, etc.
 */

// Simple Strings (Shared)
export const MOCK_BRANDS_STR = [
  'Honda', 'Yamaha', 'Kawasaki', 'Suzuki', 'Ducati', 'BMW', 'KTM', 'Royal Enfield'
];

export const MOCK_MODELS_STR = [
  'CB150R', 'NMAX', 'Ninja 300', 'GSX-R150', 'R15', 'V-Strom', 'Monster', 'Duke', 'PCX', 'Beat', 'Click', 'Scoopy'
];

export const MOCK_STYLES_STR = [
  'Sport', 'Scooter', 'Touring', 'Commuter', 'Cruiser', 'Adventure', 'Naked', 'Supermoto'
];

export const MOCK_COLORS_STR = [
  'Red', 'Black', 'White', 'Blue', 'Grey', 'Yellow', 'Green', 'Orange', 'Silver', 'Gold'
];

export const MOCK_SIZES_STR = [
  '110', '125', '150', '250', '300', '500', '600', '1000', '1200', '1500'
];

export const MOCK_CONDITIONS_STR = [
  'ยานยนต์ใหม่', 'สภาพดีมาก', 'สภาพดี', 'สภาพปานกลาง', 'ต้องซ่อมแซม'
];

export const MOCK_GRADES_STR = [
  'เกรด A', 'เกรด B', 'เกรด C', 'เกรด D', 'เกรด E'
];

export const MOCK_STATUS_STR = [
  'พร้อมจำหน่าย', 'อยู่ระหว่างซ่อมแซม', 'อยู่ระหว่างตรวจสอบ', 'ขายแล้ว', 'ตัดออก'
];

// Structured Objects (For tables and forms)
export const MOCK_BRANDS = [
  { id: 1, brand_id: 1, brand_code: 'B01', brand_name: 'HONDA',    remark: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', is_active: true  },
  { id: 2, brand_id: 2, brand_code: 'B02', brand_name: 'YAMAHA',   remark: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', is_active: true  },
  { id: 3, brand_id: 3, brand_code: 'B03', brand_name: 'KAWASAKI', remark: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', is_active: true  },
  { id: 4, brand_id: 4, brand_code: 'B04', brand_name: 'SUZUKI',   remark: 'ยี่ห้อรถจักรยานยนต์จากญี่ปุ่น', is_active: false },
  { id: 5, brand_id: 5, brand_code: 'B05', brand_name: 'DUCATI',   remark: 'ยี่ห้อรถจักรยานยนต์จากอิตาลี',  is_active: true  },
];

export const MOCK_PRODUCT_TYPES = [
  { id: 1, category_id: 1, category_name: 'รถครอบครัว', is_active: true },
  { id: 2, category_id: 2, category_name: 'รถสปอร์ต', is_active: true },
  { id: 3, category_id: 3, category_name: 'บิ๊กไบค์', is_active: true },
];

export const INITIAL_PRODUCT_TYPE_FORM = {
  category_name: '',
  remark: '',
  is_active: true,
};

export const MOCK_STATUSES = [
  { id: 1, status_id: 1, status_name: 'พร้อมจำหน่าย', warehouse_id: 1, is_active: true },
  { id: 2, status_id: 2, status_name: 'ขายแล้ว', warehouse_id: 1, is_active: true },
  { id: 3, status_id: 3, status_name: 'จอง', warehouse_id: 1, is_active: true },
];

export const INITIAL_STATUS_FORM = {
  status_name: '',
  remark: '',
  is_active: true,
};

export const MOCK_CONDITIONS = [
  { id: 1, cond_id: 1, cond_name: 'ใหม่', is_active: true },
  { id: 2, cond_id: 2, cond_name: 'มือสอง', is_active: true },
];

export const INITIAL_CONDITION_FORM = {
  cond_name: '',
  remark: '',
  is_active: true,
};

export const MOCK_STYLES = [
  { design_id: 1, brand_name: 'Honda',  model_name: 'CB150R',   description: 'สไตล์สปอร์ตสีดำ',        is_active: true  },
  { design_id: 2, brand_name: 'Honda',  model_name: 'PCX160',   description: 'สไตล์ซิตี้สีเงิน',       is_active: true  },
  { design_id: 3, brand_name: 'Yamaha', model_name: 'NMAX 155', description: 'สไตล์เออร์แบนสีน้ำเงิน', is_active: true  },
];

export const INITIAL_STYLE_FORM = {
  brand_name: '',
  model_name: '',
  description: '',
  is_active: true,
};

export const MOCK_SIZES = [
  { id: 1, size_id: 1, size_cc: '110', remark: 'รถจักรยานยนต์ขนาดเล็ก' },
  { id: 2, size_id: 2, size_cc: '125', remark: 'รถจักรยานยนต์ขนาดกลางเล็ก' },
  { id: 3, size_id: 3, size_cc: '150', remark: 'รถจักรยานยนต์ขนาดกลาง' },
];

export const INITIAL_SIZE_FORM = {
  size_cc: '',
  remark: '',
  is_active: true,
};

export const MOCK_REJECTION_REASONS = [
  { id: 1, reason_code: 'R001', name: 'เอกสารไม่ครบถ้วน', description: 'ลูกค้าไม่สามารถจัดหาเอกสารประกอบการพิจารณาได้ครบตามกำหนด', is_active: true },
  { id: 2, reason_code: 'R002', name: 'ติดประวัติเครดิต', description: 'ตรวจสอบพบประวัติการค้างชำระหรือมีภาระหนี้สูงเกินเกณฑ์', is_active: true },
  { id: 3, reason_code: 'R003', name: 'รายได้ไม่เพียงพอ', description: 'ฐานเงินเดือนหรือที่มาของรายได้ไม่สัมพันธ์กับค่างวด', is_active: true },
  { id: 4, reason_code: 'R004', name: 'ที่อยู่ไม่ชัดเจน', description: 'ไม่สามารถตรวจสอบที่อยู่ปัจจุบันหรือที่ทำงานได้', is_active: true },
];

export const INITIAL_REJECTION_REASON_FORM = {
  reason_code: '',
  name: '',
  description: '',
  is_active: true,
};

export const MOCK_NAME_PREFIXES = [
  { id: 1, code: '01', name: 'นาย', remark: null, is_active: true },
  { id: 2, code: '02', name: 'นาง', remark: null, is_active: true },
  { id: 3, code: '03', name: 'นางสาว', remark: null, is_active: true },
  { id: 4, code: '04', name: 'ดร.', remark: null, is_active: true },
  { id: 5, code: '05', name: 'ผศ.', remark: null, is_active: true },
  { id: 6, code: '06', name: 'รศ.', remark: null, is_active: true },
  { id: 7, code: '07', name: 'ศ.', remark: null, is_active: true },
];

export const MOCK_BANKS = [
  { id: 1, bank_id: 1, bank_code: 'KBANK', bank_name: 'ธนาคารกสิกรไทย', bank_description: 'Kasikornbank', is_active: true },
  { id: 2, bank_id: 2, bank_code: 'SCB',   bank_name: 'ธนาคารไทยพาณิชย์', bank_description: 'Siam Commercial Bank', is_active: true },
  { id: 3, bank_id: 3, bank_code: 'BBL',   bank_name: 'ธนาคารกรุงเทพ', bank_description: 'Bangkok Bank', is_active: true },
  { id: 4, bank_id: 4, bank_code: 'KTB',   bank_name: 'ธนาคารกรุงไทย', bank_description: 'Krungthai Bank', is_active: true },
];

export const INITIAL_BANK_FORM = {
  bank_code: '',
  bank_name: '',
  bank_description: '',
  is_active: true,
};

export const MOCK_CASHIERS = [
  { id: 1, cashier_id: 1, cashier_code: 'CS01', cashier_name: 'จุดรับชำระ 01 (หน้าเคาน์เตอร์)', branch_id: 1, branch_name: 'สาขาสำนักงานใหญ่ (HQ)', is_active: true },
  { id: 2, cashier_id: 2, cashier_code: 'CS02', cashier_name: 'จุดรับชำระ 02 (ชั้น 2)', branch_id: 1, branch_name: 'สาขาสำนักงานใหญ่ (HQ)', is_active: true },
  { id: 3, cashier_id: 3, cashier_code: 'CS-CM01', cashier_name: 'จุดรับชำระเชียงใหม่', branch_id: 2, branch_name: 'สาขาเชียงใหม่', is_active: true },
];

export const INITIAL_CASHIER_FORM = {
  cashier_code: '',
  cashier_name: '',
  branch_id: '',
  is_active: true,
};


export const MOCK_MODELS = [
  { id: 1, model_id: 1, brand_id: 1, model_name: 'WAVE 110i', secondary_model_name: 'รุ่นยอดนิยม', model_code: 'M01', model_year: 2024, is_active: true },
  { id: 2, model_id: 2, brand_id: 1, model_name: 'PCX 160',   secondary_model_name: 'เอบีเอส',      model_code: 'M02', model_year: 2024, is_active: true },
  { id: 3, model_id: 3, brand_id: 2, model_name: 'NMAX 155',  secondary_model_name: 'เทอร์โบ',      model_code: 'M03', model_year: 2024, is_active: true },
  { id: 4, model_id: 4, brand_id: 3, model_name: 'NINJA 400', secondary_model_name: 'สปอร์ต',      model_code: 'M04', model_year: 2024, is_active: true },
];

export const MOCK_SUB_MODELS = [
  { sub_model_id: 1, sub_model_name: 'WAVE 110i Spoke Wheel', model_id: 1, remark: 'ล้อซี่ลวด', is_active: true },
  { sub_model_id: 2, sub_model_name: 'WAVE 110i Cast Wheel',  model_id: 1, remark: 'ล้อแม็ก',  is_active: true },
  { sub_model_id: 3, sub_model_name: 'PCX 160 Standard',     model_id: 2, remark: 'ตัวธรรมดา', is_active: true },
  { sub_model_id: 4, sub_model_name: 'PCX 160 ABS',          model_id: 2, remark: 'ตัวท็อป',   is_active: true },
];

export const INITIAL_SUB_MODEL_FORM = {
  sub_model_name: '',
  model_id: 0,
  remark: '',
  is_active: true,
};

export const MOCK_COLORS = [
  { id: 1, color_id: 1, color_name: 'สีแดง',   remark: 'สีแดงเข้ม',   is_active: true },
  { id: 2, color_id: 2, color_name: 'สีดำ',    remark: 'สีดำด้าน',    is_active: true },
  { id: 3, color_id: 3, color_name: 'สีขาว',   remark: 'สีขาวมุก',    is_active: true },
  { id: 4, color_id: 4, color_name: 'สีน้ำเงิน', remark: 'สีน้ำเงินสปอร์ต', is_active: true },
  { id: 5, color_id: 5, color_name: 'สีทอง',    remark: 'สีทองพรีเมียม', is_active: true },
];

export const INITIAL_COLOR_FORM = {
  color_name: '',
  remark: '',
  is_active: true,
};

export const INITIAL_NAME_PREFIX_FORM = {
  code: '',
  name: '',
  remark: '',
  is_active: true,
};

export const MOCK_GRADES = [
  { id: 1, grade_id: 1, grade_name: 'เกรด A', grade_description: 'สภาพดีเยี่ยมเหมือนใหม่', is_active: true },
  { id: 2, grade_id: 2, grade_name: 'เกรด B', grade_description: 'สภาพดี มีรอยเล็กน้อย', is_active: true },
  { id: 3, grade_id: 3, grade_name: 'เกรด C', grade_description: 'สภาพใช้งานทั่วไป', is_active: true },
];

export const INITIAL_GRADE_FORM = {
  grade_name: '',
  grade_description: '',
  is_active: true,
};

export const MOCK_PRICES = [
  { 
    id: 1, 
    price_config_id: 1, 
    cond_name: 'ใหม่', 
    brand_id: 1, 
    model_id: 1, 
    design_id: 1, 
    color_id: 1, 
    size_id: 1, 
    cost_exclude_vat: 45000, 
    sale_include_vat: 50000, 
    remark: 'ราคากลาง Wave 110i', 
    is_active: true 
  },
];

export const INITIAL_PRICE_FORM = {
  cond_name: '',
  brand_id: 0,
  model_id: 0,
  design_id: 0,
  color_id: 0,
  size_id: 0,
  cost_exclude_vat: 0,
  sale_include_vat: 0,
  remark: '',
  is_active: true,
};

export const MOCK_CAMPAIGNS = [
  { id: 1, code: 'CMP001', campaign_name: 'โปรโมชั่นปีใหม่ 2026', description: 'ส่วนลดพิเศษสำหรับวันปีใหม่', is_active: true },
  { id: 2, code: 'CMP002', campaign_name: 'แคมเปญ Songkran', description: 'ส่วนลดเทศกาลสงกรานต์', is_active: true },
];

export const MOCK_CONTRACT_STATUSES = [
  { id: 1, code: 'STS001', description: 'ปกติ', is_active: true },
  { id: 2, code: 'STS002', description: 'ชำระเงินแล้ว', is_active: true },
];

export const MOCK_PAYMENT_TYPES = [
  { id: 1, code: 'PAY001', name: 'เงินสด', is_active: true },
  { id: 2, code: 'PAY002', name: 'เช็ค', is_active: true },
  { id: 3, code: 'PAY003', name: 'โอนเงิน', is_active: true },
];

export const MOCK_COLLECTION_ZONES = [
  { id: 1, code: 'Z001', zone_name: 'กรุงเทพฯ และปริมณฑล', is_active: true },
  { id: 2, code: 'Z002', zone_name: 'ภาคกลางตะวันตก', is_active: true },
];

export const MOCK_TAMBONS = [
  { tambonCode: '100302', tambonName: 'บางพลัด' },
  { tambonCode: '100401', tambonName: 'ดินแดง' },
  { tambonCode: '500101', tambonName: 'ศรีภูมิ' },
];

export const MOCK_AMPHOES = [
  { amphurCode: '1003', amphurName: 'บางพลัด' },
  { amphurCode: '1004', amphurName: 'ดินแดง' },
  { amphurCode: '5001', amphurName: 'เมืองเชียงใหม่' },
];

export const MOCK_PROVINCES = [
  { provinceCode: '10', provinceName: 'กรุงเทพมหานคร' },
  { provinceCode: '50', provinceName: 'เชียงใหม่' },
  { provinceCode: '40', provinceName: 'ขอนแก่น' },
];

export const MOCK_DOCUMENT_TYPES = [
  { id: 1, code: 'DOC01', document_name: 'ใบกํากับภาษีเต็มรูป', is_active: true },
  { id: 2, code: 'DOC02', document_name: 'ใบกํากับภาษีอย่างย่อ', is_active: true },
  { id: 3, code: 'DOC03', document_name: 'ใบเสร็จรับเงิน', is_active: true },
];

export const MOCK_CHART_OF_ACCOUNTS = [
  { account_code: '1001', account_name: 'เงินสด', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '1002', account_name: 'เงินฝากกระแสรายวัน', account_type: 'Inbound', account_group: 'สินทรัพย์หมุนเวียน' },
  { account_code: '2001', account_name: 'เจ้าหนี้', account_type: 'Outbound', account_group: 'หนี้สิน' },
];

export const MOCK_PAYMENT_CODES = [
  { code: 'CASH', name: 'เงินสด', description: 'ชำระด้วยเงินสดหน้าเคาน์เตอร์' },
  { code: 'CRD', name: 'บัตรเครดิต', description: 'ชำระด้วยบัตรเครดิต/เดบิต' },
  { code: 'TRF', name: 'เงินโอน', description: 'ชำระด้วยการโอนเงินผ่านธนาคาร' },
];

export const MOCK_RETURNED_CHECK_REASONS = [
  { id: 1, returned_check_code: 'BNC01', description: 'เงินในบัญชีไม่พอจ่าย', is_active: true },
  { id: 2, returned_check_code: 'INSIG01', description: 'ลายเซ็นไม่ถูกต้อง', is_active: true },
];
