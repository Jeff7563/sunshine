// ชื่อ field ภาษาไทยของโดเมนองค์กร (บริษัท / ผู้จำหน่าย / เจ้าหนี้ / ไฟแนนซ์)
// key ต้องตรงกับชื่อ field ใน formData เป๊ะๆ ไม่งั้น modal จะโชว์ชื่อ key ดิบแทน
//
// ระวัง: หลาย field ดูซ้ำกัน (phone_no vs phone_number, org_type vs type_company,
// credit_days vs credit_term_days) แต่คนละ entity ใช้คนละชื่อจริงๆ — ห้ามยุบรวม
// ไม่งั้นหน้าที่ใช้อีกชื่อจะกลับไปโชว์ key ดิบ
export const OG_FIELD_LABELS: Record<string, string> = {
  // ข้อมูลบริษัท (Setup Company Profile)
  company_code: 'รหัสบริษัท',
  company_name: 'ชื่อบริษัท',
  website: 'เว็บไซต์',
  tax_id: 'เลขประจำตัวผู้เสียภาษี',
  branch_no: 'เลขที่สาขา',
  type_company: 'ประเภทองค์กร',
  address_line: 'ที่อยู่',
  address_line1: 'ที่อยู่ 1',
  address_line2: 'ที่อยู่ 2',
  phone_number: 'เบอร์โทรศัพท์',
  discount: 'ส่วนลด (%)',
  credit_days: 'เครดิต (วัน)',
  debtor_account_code: 'รหัสบัญชีลูกหนี้',
  account_code: 'รหัสบัญชี',
  commition_rate: 'อัตราคอมมิชชั่น',
  fix_term_years: 'อายุสัญญา',
  fix_term_years_actual: 'อายุสัญญาจริง',

  // ผู้จำหน่าย / เจ้าหนี้ (VendorPage.tsx — snake_case)
  prefix_id: 'รหัสคำนำหน้าบริษัท',
  vendor_code: 'รหัสผู้จำหน่าย',
  vendor_name: 'ชื่อผู้จำหน่าย',
  vendor_type: 'ประเภทผู้จำหน่าย',
  og_vendor_company_types_ids: 'สถานะบริษัท',
  phone_no: 'เบอร์โทรศัพท์',
  credit_term_days: 'เครดิต (วัน)',
  customer_ref_id: 'รหัสด้านลูกหนี้',
  org_type: 'ประเภทองค์กร',
  default_payment_method: 'วิธีการชำระเงิน',
  bank_id: 'ชื่อธนาคาร',
  bank_account_no: 'เลขที่บัญชี',
  bank_account_name: 'ชื่อบัญชี',
  bank_branch: 'สาขาธนาคาร',

  // เจ้าหนี้ / ไฟแนนซ์ (ฟอร์มเก่าใช้ camelCase)
  creditorName: 'ชื่อผู้จำหน่าย',
  creditorType: 'ประเภทเจ้าหนี้',
  creditDays: 'เครดิต (วัน)',
  creditLimit: 'วงเงินเครดิต',
  contactPerson: 'ชื่อผู้ติดต่อ',
  accountCode: 'รหัสบัญชี',
  debtorAccountCode: 'รหัสบัญชีเจ้าหนี้',
  taxId: 'เลขที่ผู้เสียภาษี',
  organizationType: 'ประเภทองค์กร',
  allow_credit: 'อนุญาตวงเงินเครดิต',
  financeCode: 'รหัสบริษัท',
  financeName: 'ชื่อบริษัทไฟแนนซ์',
  financeCommission: 'คอมมิชชั่นไฟแนนซ์',
  fixYears: 'อายุสัญญา',
  address1: 'ที่อยู่ 1',
  address2: 'ที่อยู่ 2',
  prefixCode: 'รหัสคำนำหน้าชื่อ',
  prefixName: 'คำนำหน้าชื่อ',
};
