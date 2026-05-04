export const CUSTOMER_LOOKUP_DATA: Record<string, unknown>[] = [
  {
    customer_code: 'CUST001',
    full_name: 'สมชาย ใจดี',
    first_name: 'สมชาย',
    last_name: 'ใจดี',
    customer_group: 'VIP',
    customer_grade: 'A',
    credit_approval_no: 'CR-2025-001',
    customer_type: 'person',
    is_wholesale: false,
    tax_id: '1234567890123',
    receivable_account_code: '1102002',
    organization_type: 'head-office',
    branch_code: '',
    nickname: 'ชาย',
    birthday: '1985-03-15',
    card_type: 'บัตรประชาชน',
    card_number: '1234567890123',
    issued_by: 'สำนักงานเขตบางรัก',
    card_issued_date: '2020-01-10',
    card_expiry_date: '2030-01-09',
    nationality: 'ไทย',
    occupation_code: 'OCC002',
    workplace: 'บริษัท ตัวอย่าง จำกัด',
    credit_limit: '500000',
    member_no: 'MEM-0001',
    monthly_income: '80000',
    extra_income: '20000',
    mobile_phone: '081-234-5678',
    fax: '02-123-4567',
    customer_status: 'O',
    credit_days: '30',
    credit_branch: 'สาขาหลัก',
    contact_person: 'สมหมาย ใจดี',
    max_score: '5000',
    redeemable_score: '4800',
    earned_score: '4500',
    remarks: 'ลูกค้า VIP ประจำ',
  },
  {
    customer_code: 'CUST002',
    full_name: 'วิภา ศรีสุข',
    first_name: 'วิภา',
    last_name: 'ศรีสุข',
    customer_group: 'ทั่วไป',
    customer_grade: 'B',
    credit_approval_no: '',
    customer_type: 'person',
    is_wholesale: false,
    tax_id: '9876543210123',
    receivable_account_code: '1102001',
    organization_type: 'head-office',
    branch_code: '',
    nickname: 'ภา',
    birthday: '1992-07-22',
    card_type: 'บัตรประชาชน',
    card_number: '9876543210123',
    issued_by: 'สำนักงานเขตลาดพร้าว',
    card_issued_date: '2019-06-01',
    card_expiry_date: '2029-05-31',
    nationality: 'ไทย',
    occupation_code: 'OCC001',
    workplace: 'โรงพยาบาลกรุงเทพ',
    credit_limit: '100000',
    member_no: 'MEM-0002',
    monthly_income: '45000',
    extra_income: '0',
    mobile_phone: '089-876-5432',
    fax: '',
    customer_status: 'N',
    credit_days: '15',
    credit_branch: '',
    contact_person: '',
    max_score: '1000',
    redeemable_score: '950',
    earned_score: '800',
    remarks: '',
  },
  {
    customer_code: 'CUST003',
    full_name: 'บริษัท แสงอรุณ จำกัด',
    first_name: 'บริษัท แสงอรุณ จำกัด',
    last_name: '',
    customer_group: 'Dealer',
    customer_grade: 'A',
    credit_approval_no: 'CR-2025-003',
    customer_type: 'company',
    is_wholesale: true,
    tax_id: '0105567012345',
    receivable_account_code: '1102003',
    organization_type: 'head-office',
    branch_code: '',
    nickname: '',
    birthday: '',
    card_type: 'บัตรประชาชน',
    card_number: '',
    issued_by: '',
    card_issued_date: '',
    card_expiry_date: '',
    nationality: 'ไทย',
    occupation_code: 'OCC002',
    workplace: 'บริษัท แสงอรุณ จำกัด 123 ถนนสุขุมวิท',
    credit_limit: '2000000',
    member_no: 'MEM-0003',
    monthly_income: '0',
    extra_income: '0',
    mobile_phone: '02-999-8888',
    fax: '02-999-8889',
    customer_status: 'O',
    credit_days: '60',
    credit_branch: 'สำนักงานใหญ่',
    contact_person: 'คุณอรุณ แสงทอง',
    max_score: '0',
    redeemable_score: '0',
    earned_score: '0',
    remarks: 'ลูกค้าขายส่งรายใหญ่',
  },
];

export const CUSTOMER_GROUP_LOOKUP_DATA: Record<string, unknown>[] = [
  { group_code: 'ทั่วไป', group_name: 'ลูกค้าทั่วไป' },
  { group_code: 'VIP', group_name: 'ลูกค้า VIP' },
  { group_code: 'Dealer', group_name: 'ลูกค้าดีลเลอร์' },
];

export const CUSTOMER_GRADE_LOOKUP_DATA: Record<string, unknown>[] = [
  { grade_code: 'A', grade_name: 'เกรด A' },
  { grade_code: 'B', grade_name: 'เกรด B' },
  { grade_code: 'C', grade_name: 'เกรด C' },
];

export const RECEIVABLE_ACCOUNT_LOOKUP_DATA: Record<string, unknown>[] = [
  { account_code: '1102001', account_name: 'ลูกหนี้การค้า - เงินสด' },
  { account_code: '1102002', account_name: 'ลูกหนี้การค้า - เชื่อ 30 วัน' },
  { account_code: '1102003', account_name: 'ลูกหนี้การค้า - เชื่อ 60 วัน' },
];

export const OCCUPATION_LOOKUP_DATA: Record<string, unknown>[] = [
  { occupation_code: 'OCC001', occupation_name: 'พนักงานบริษัท' },
  { occupation_code: 'OCC002', occupation_name: 'เจ้าของกิจการ' },
  { occupation_code: 'OCC003', occupation_name: 'ข้าราชการ' },
  { occupation_code: 'OCC004', occupation_name: 'ฟรีแลนซ์' },
];

export const RESIDENCE_LOOKUP_DATA: Record<string, unknown>[] = [
  { residence_code: 'HOME', residence_name: 'บ้านของตนเอง' },
  { residence_code: 'FAMILY', residence_name: 'อาศัยกับครอบครัว' },
  { residence_code: 'RENT', residence_name: 'บ้านเช่า / คอนโดเช่า' },
  { residence_code: 'DORM', residence_name: 'หอพัก / อพาร์ตเมนต์' },
];

export const MARITAL_STATUS_LOOKUP_DATA: Record<string, unknown>[] = [
  { status_code: 'SINGLE', status_name: 'โสด' },
  { status_code: 'MARRIED', status_name: 'สมรส' },
  { status_code: 'DIVORCED', status_name: 'หย่า' },
  { status_code: 'WIDOWED', status_name: 'หม้าย' },
];

export const SPOUSE_LOOKUP_DATA: Record<string, unknown>[] = [
  { spouse_code: 'SP001', first_name: 'ศิริพร', last_name: 'ใจดี', full_name: 'ศิริพร ใจดี' },
  { spouse_code: 'SP002', first_name: 'กมลชนก', last_name: 'ศรีสุข', full_name: 'กมลชนก ศรีสุข' },
  { spouse_code: 'SP003', first_name: 'อรทัย', last_name: 'รุ่งเรือง', full_name: 'อรทัย รุ่งเรือง' },
];

export const VEHICLE_BRAND_LOOKUP_DATA: Record<string, unknown>[] = [
  { brand_code: 'HONDA', brand_name: 'Honda' },
  { brand_code: 'YAMAHA', brand_name: 'Yamaha' },
  { brand_code: 'SUZUKI', brand_name: 'Suzuki' },
  { brand_code: 'KAWASAKI', brand_name: 'Kawasaki' },
];

export const VEHICLE_MODEL_LOOKUP_DATA: Record<string, unknown>[] = [
  { model_code: 'SCOOPY', model_name: 'Scoopy' },
  { model_code: 'CLICK', model_name: 'Click 160' },
  { model_code: 'NMAX', model_name: 'NMAX' },
  { model_code: 'FAZZIO', model_name: 'Fazzio' },
];

export const VEHICLE_VARIANT_LOOKUP_DATA: Record<string, unknown>[] = [
  { variant_code: 'STD', variant_name: 'Standard' },
  { variant_code: 'ABS', variant_name: 'ABS' },
  { variant_code: 'PREM', variant_name: 'Premium' },
];

export const VEHICLE_COLOR_LOOKUP_DATA: Record<string, unknown>[] = [
  { color_code: 'BLACK', color_name: 'ดำ' },
  { color_code: 'WHITE', color_name: 'ขาว' },
  { color_code: 'RED', color_name: 'แดง' },
  { color_code: 'BLUE', color_name: 'น้ำเงิน' },
  { color_code: 'SILVER', color_name: 'เงิน' },
];