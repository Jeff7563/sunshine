/** ชื่อหน้าสำหรับ route placeholder ใน finance */
export const FINANCE_ROUTE_TITLES: Record<string, string> = {
  '/finance/cashier-opening-balance': 'บันทึกยอดยกมาเครื่อง Cashier',
  '/finance/bill-collector-invoice': 'บันทึกใบแจ้งหนี้ค่างวด Bill Collector',
  '/finance/bill-collector-payment': 'บันทึกการรับชำระเงินตาม Bill Collector',
  '/finance/pay-in-close': 'บันทึกปิดรอบเงินเพื่อ Pay In',
  '/finance/cancel-installment': 'ยกเลิกการรับค่างวด/ตัดสด',
  '/finance/cheque/record': 'บันทึกเช็ค',
  '/finance/cheque/return': 'เช็คคืน',
  '/finance/cheque/inquiry': 'สอบถามเช็ค',
  '/finance/adjust-missing-installment': 'ปรับปรุงงวดที่ขาด',
  '/finance/adjust-cleared-cheque': 'ปรับปรุงเช็คผ่าน กรณีมาจากการโอนข้อมูล',
  '/finance/reprint-receipt': 'พิมพ์ซ้ำเอกสารการรับเงิน',
  '/finance/inquiry/outstanding-contract': 'ยอดค้างชำระ และ รายละเอียดสัญญา',
  '/finance/inquiry/payment-status': 'สอบถาม Status การรับเงิน',
  '/finance/inquiry/email-status': 'สอบถาม Status การส่ง E-mail',
  '/finance/reports/payment': 'รายงานการรับชำระ',
  '/finance/reports/cashier': 'รายงาน Cashier',
}
