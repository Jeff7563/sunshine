// ชื่อ field ภาษาไทยของโดเมนธนาคาร / การชำระเงิน
// key ต้องตรงกับชื่อ field ใน formData เป๊ะๆ ไม่งั้น modal จะโชว์ชื่อ key ดิบแทน
export const BK_FIELD_LABELS: Record<string, string> = {
  // วิธีชำระเงิน (Payment Type Setup)
  payment_code: 'รหัสการชำระเงิน',
  payment_name: 'ชื่อวิธีชำระเงิน',
  receiving_account_code: 'รหัสบัญชีรับเงิน',
  receiving_account_name: 'ชื่อบัญชีรับเงิน',
  payment_account_code: 'รหัสบัญชีจ่ายเงิน',
  payment_account_name: 'ชื่อบัญชีจ่ายเงิน',
  issue_receipt_immediately: 'ออกใบเสร็จทันที',
  send_to_payin: 'ส่งไป Pay-in',

  // ค่าชำระ (Payment Item Setup)
  payment_item_code: 'รหัสค่าชำระ',
  payment_item_name: 'ค่าชำระ',
  other_receivable_account_code: 'รหัสบัญชีลูกหนี้อื่น',
  other_receivable_account_name: 'ชื่อบัญชีลูกหนี้อื่น',
  wht_percentage: 'หัก ณ ที่จ่าย (%)',
  includes_vat: 'มี VAT (รวมภาษี)',
  is_expense_side: 'เป็นฝั่งค่าใช้จ่าย',
  show_paid_on_behalf_of_finance: 'แสดงจ่ายแทนไฟแนนซ์',
  is_registration_fee: 'เป็นค่าจดทะเบียน',

  // ธนาคาร / สมุดบัญชี
  bank_company_code: 'รหัสธนาคาร',
  bank_company_name: 'ชื่อธนาคาร',
  bank_code: 'รหัสธนาคาร',
  bank_name: 'ชื่อธนาคาร',
  account_number: 'เลขที่บัญชี',
  account_name: 'ชื่อบัญชี',
};
