// แปลงค่าดิบใน audit log ให้อ่านออก: ชื่อโมดูล (ชื่อตาราง) → ไทย, ค่า enum/code → ไทย
// ชื่อโมดูลอิงชื่อ entity ใน regionAPI (ตรงกับชื่อตาราง backend)
// ถ้าไม่รู้จัก จะ fallback ไปแสดงค่าดิบเสมอ — ห้าม map มั่ว

export const MODULE_LABELS: Record<string, string> = {
  // องค์กร (og)
  og_company: 'ข้อมูลบริษัท',
  og_main_company: 'บริษัทหลัก',
  og_branch: 'สาขา',
  og_vendor_company: 'ผู้จำหน่าย / เจ้าหนี้',
  og_creditor_profile: 'เจ้าหนี้',
  og_setup_finance_company: 'บริษัทไฟแนนซ์',
  og_set_insurverse_company: 'บริษัทประกัน',
  og_org_types: 'ประเภทองค์กร',
  og_prefixes_company: 'คำนำหน้าบริษัท',
  og_vendor_types: 'ประเภทผู้จำหน่าย',
  og_vendor_company_types: 'สถานะบริษัทผู้จำหน่าย',
  og_vendor_payment_types: 'วิธีชำระเงินผู้จำหน่าย',
  og_province: 'จังหวัด',
  og_zone: 'โซน',
  og_wherework: 'สถานที่ทำงาน',

  // ลูกค้า (ctm)
  ctm_customers: 'ข้อมูลลูกค้า',
  ctm_prefix: 'คำนำหน้าชื่อ',
  ctm_career: 'อาชีพ',
  ctm_occupation_group: 'กลุ่มอาชีพ',
  ctm_grade: 'เกรดลูกค้า',
  ctm_group: 'กลุ่มลูกค้า',
  ctm_nationality: 'สัญชาติ',
  ctm_education: 'ระดับการศึกษา',
  ctm_marital_status: 'สถานภาพสมรส',
  ctm_income_range: 'ช่วงรายได้',
  ctm_age_range: 'ช่วงอายุ',
  ctm_address_type: 'ประเภทที่อยู่',
  ctm_residential_type: 'ประเภทที่พักอาศัย',
  ctm_identification_card_type: 'ประเภทบัตรประจำตัว',
  ctm_card_citizen_type: 'ประเภทบัตรประชาชน',
  ctm_party_type: 'ประเภทบุคคล',
  ctm_activity: 'กิจกรรมลูกค้า',
  ctm_collateral: 'หลักทรัพย์ค้ำประกัน',
  ctm_complimentary_item: 'ของสมนาคุณลูกค้า',
  ctm_country_customer: 'ประเทศ',

  // ธนาคาร / การเงิน (bk)
  bk_bank_company: 'ธนาคาร',
  bk_payment: 'การรับชำระเงิน',
  bk_passbook: 'สมุดบัญชี',
  bk_cashier_register: 'เครื่องเก็บเงิน',
  bk_account_receivable: 'ตั้งค่าลูกหนี้',
  bk_returned_check_reason: 'สาเหตุเช็คคืน',
  bk_payment_item_setup: 'รายการรับชำระ',
  bk_payment_type_setup: 'ประเภทการรับชำระ',
  bk_bank_payment_types: 'ประเภทการชำระของธนาคาร',

  // สินค้า (pd)
  pd_product_brand: 'ยี่ห้อสินค้า',
  pd_product_model: 'รุ่นสินค้า',
  pd_product_submodel: 'รุ่นย่อยสินค้า',
  pd_product_color: 'สีสินค้า',
  pd_product_price: 'ราคาสินค้า',
  pd_product_type: 'ประเภทสินค้า',
  pd_product_status: 'สถานะสินค้า',
  pd_master_vehicle: 'ข้อมูลรถ',
  pd_master_accessory: 'อุปกรณ์ตกแต่ง',
  pd_master_spare_part: 'อะไหล่',

  // เอกสาร (doc)
  doc_number_setup: 'ตั้งค่าเลขที่เอกสาร',
  doc_purposes: 'วัตถุประสงค์เอกสาร',
  doc_document_status_setup: 'สถานะเอกสาร',
  doc_contract_status_types: 'สถานะสัญญา',
  doc_set_document_prefixes: 'คำนำหน้าเอกสาร',

  // ภาษี / อื่นๆ
  vat_config: 'ตั้งค่า VAT',
  vat_types: 'ประเภท VAT',
  web_setting: 'ตั้งค่าเว็บ / แบรนดิ้ง',
};

// ค่า code → ไทย เฉพาะ field ที่รู้ชุดค่าแน่นอน (ไม่รวม FK id — ต้องดูจากตารางต้นทาง)
const FIELD_VALUE_LABELS: Record<string, Record<string, string>> = {
  vendor_type: {
    individual: 'บุคคลธรรมดา',
    corporate: 'นิติบุคคล',
    company: 'นิติบุคคล',
  },
  org_type: {
    'head-office': 'สำนักงานใหญ่',
    branch: 'สาขา',
  },
  default_payment_method: {
    CASH: 'เงินสด',
    TRANSFER: 'โอนเงิน',
    CHEQUE: 'เช็ค',
    CHECK: 'เช็ค',
    CREDIT: 'เครดิต',
  },
  is_active: {
    true: 'ใช้งาน',
    false: 'ไม่ใช้งาน',
  },
};

/** ชื่อโมดูลไทย (คืน null ถ้าไม่รู้จัก — ให้ caller โชว์ค่าดิบ) */
export const moduleLabel = (moduleName: string | null | undefined): string | null =>
  (moduleName && MODULE_LABELS[moduleName]) || null;

/** แปลงค่าใน change row: ถ้ารู้จัก code จะคืน "คำไทย (ค่าดิบ)" ไม่รู้จักคืนค่าดิบเดิม */
export const displayValue = (fieldName: string, value: string | null): string | null => {
  if (value === null) return null;
  const label = FIELD_VALUE_LABELS[fieldName]?.[value];
  return label ? `${label} (${value})` : value;
};
