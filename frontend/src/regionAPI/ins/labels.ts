// ชื่อ field ภาษาไทยของโดเมนประกันภัย (Insurverse)
// key ต้องตรงกับชื่อ field ใน formData เป๊ะๆ ไม่งั้น modal จะโชว์ชื่อ key ดิบแทน
export const INS_FIELD_LABELS: Record<string, string> = {
  insurverse_company_code: 'รหัสบริษัทประกัน',
  insurverse_company_name: 'ชื่อบริษัทประกัน',
  insurverse_address_line1: 'ที่อยู่บรรทัดที่ 1',
  insurverse_address_line2: 'ที่อยู่บรรทัดที่ 2',
  insurverse_phone_number1: 'เบอร์โทรศัพท์ 1',
  insurverse_phone_number2: 'เบอร์โทรศัพท์ 2',
  insurverse_tax_id: 'เลขประจำตัวผู้เสียภาษี',
  insurverse_organization_type: 'ประเภทองค์กร',
  insurverse_branch_no: 'รหัสสาขา',
  insurverse_remark: 'หมายเหตุ',
  insurverse_is_active: 'สถานะการใช้งาน',
  insurverse_commission_insurance: 'ค่าคอมมิชชั่นประกันภัย',
  insurverse_commission_comp: 'ค่าคอมมิชชั่น พ.ร.บ.',
  insurverse_commission_insurance_pct: 'คอมมิชชันประกันภัย %',
  insurverse_commission_compulsory_pct: 'คอมมิชชันประกันภัย พ.ร.บ. %',
  insurverse_commission_insurance_sales_pct: 'คอมมิชชันพนักงานขาย %',
  insurverse_commission_compulsory_sales_pct: 'คอมมิชชัน พ.ร.บ. พนักงานขาย %',
};
