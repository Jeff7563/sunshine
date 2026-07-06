import type {
  PaymentDocumentType,
  PaymentMethod,
  OutstandingDebtItem,
  PaymentLine,
  InstallmentPaymentListItem,
} from './type'

export const MOCK_CUSTOMERS = [
  { code: '11ARS0000765', name: 'นายคำพอ อุดมไร่' },
  { code: '11ARS0000123', name: 'นางสาวสมใจ ใจดี' },
  { code: '11ARS0000456', name: 'นายวิชัย รักดี' },
]

/** ข้อมูลลูกหนี้ค้างชำระ mock ตามรหัสลูกค้า */
export const MOCK_OUTSTANDING_BY_CUSTOMER: Record<string, OutstandingDebtItem[]> = {
  '11ARS0000765': [
    {
      id: 1,
      contract_no: '1101-220156',
      sales_type: 'เช่าซื้อ',
      reference_no: '',
      date: '01/07/2026',
      pay_item_code: '006',
      pay_item_name: 'รับชำระค่างวด',
      amount: 1840,
    },
  ],
  '11ARS0000123': [
    {
      id: 2,
      contract_no: '1102-230045',
      sales_type: 'ขายสด',
      reference_no: 'SO-2026-001',
      date: '15/06/2026',
      pay_item_code: '001',
      pay_item_name: 'รับชำระเงินจอง',
      amount: 5000,
    },
  ],
}

export const outstandingToPaymentLine = (item: OutstandingDebtItem): PaymentLine => ({
  id: item.id,
  pay_item_code: item.pay_item_code,
  description: item.pay_item_name,
  contract_no: item.contract_no,
  amount_due: item.amount,
  amount_paid: item.amount,
  discount: 0,
  fine_amount: 0,
  fine_discount: 0,
  withholding_tax: 0,
  net: item.amount,
})

const MOCK_INSTALLMENT_PAYMENT_ROWS: InstallmentPaymentListItem[] = [1, 2, 3, 4].map((seq) => ({
  id: seq,
  contract_no: '1101-220156',
  branch: 'PP',
  payment_ref_no: '11BT-23010006',
  payment_date: '03/01/2023',
  amount: 1840,
  discount: 0,
  fine_amount: 0,
  fine_discount: 0,
  net_amount: 1840,
  payment_type: '01',
  cheque_no: '',
  receive_branch: 'PP',
  f_par: '',
  f_pay: seq,
  l_par: '',
  l_pay: seq,
  cancel_status: 'H',
  cancel_date: '',
  record_date: '03/01/2023',
  recorded_by: 'C0180',
}))

/** ดึงรายการชำระค่างวดตามใบรับชั่วคราว (mock) */
export const getInstallmentPaymentList = (
  paymentRefNo?: string,
  contractNo?: string,
): InstallmentPaymentListItem[] => {
  if (paymentRefNo) {
    const byRef = MOCK_INSTALLMENT_PAYMENT_ROWS.filter((row) => row.payment_ref_no === paymentRefNo)
    if (byRef.length) return byRef
  }
  if (contractNo) {
    const byContract = MOCK_INSTALLMENT_PAYMENT_ROWS.filter((row) => row.contract_no === contractNo)
    if (byContract.length) return byContract
  }
  return MOCK_INSTALLMENT_PAYMENT_ROWS
}

export const PAYMENT_METHOD_OPTIONS: {
  code: PaymentMethod
  methodCode: string
  name: string
}[] = [
  { code: 'cash', methodCode: '01', name: 'เงินสด' },
  { code: 'transfer', methodCode: '02', name: 'โอนเงิน' },
  { code: 'cheque', methodCode: '03', name: 'เช็ค' },
  { code: 'credit_card', methodCode: '04', name: 'บัตรเครดิต' },
  { code: 'qr', methodCode: '05', name: 'QR Code' },
]

export const PAYMENT_ITEM_OPTIONS = [
  { code: '006', name: 'รับชำระค่างวด' },
  { code: '001', name: 'รับชำระเงินจอง' },
  { code: '002', name: 'รับชำระเงินดาวน์' },
  { code: '003', name: 'รับชำระค่าประกัน' },
  { code: '004', name: 'รับชำระค่าอื่นๆ' },
]

export const DOCUMENT_TYPE_OPTIONS: { code: PaymentDocumentType; name: string }[] = [
  { code: 'booking', name: 'ใบจอง' },
  { code: 'order', name: 'ใบขายสด' },
  { code: 'finance', name: 'ขายไฟแนนซ์' },
  { code: 'installment', name: 'เช่าซื้อ' },
  { code: 'agent', name: 'ขายส่งเอเย่นต์' },
]

export const BANK_OPTIONS = [
  { code: 'BBL', name: 'ธนาคารกรุงเทพ' },
  { code: 'KBANK', name: 'ธนาคารกสิกรไทย' },
  { code: 'KTB', name: 'ธนาคารกรุงไทย' },
  { code: 'SCB', name: 'ธนาคารไทยพาณิชย์' },
  { code: 'BAY', name: 'ธนาคารกรุงศรีอยุธยา' },
]

export const generatePaymentRefNo = (existingCodes: string[]) => {
  const now = new Date()
  const yy = String(now.getFullYear()).slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const prefix = `11BT-${yy}${mm}`
  const used = new Set(existingCodes.filter(Boolean))
  let seq = existingCodes
    .map((code) => {
      const match = code.match(new RegExp(`^${prefix}(\\d{5})$`))
      return match ? Number(match[1]) : 0
    })
    .filter((n) => Number.isFinite(n))
  let next = (seq.length ? Math.max(...seq) : 0) + 1
  let candidate = `${prefix}${String(next).padStart(5, '0')}`
  while (used.has(candidate)) {
    next += 1
    candidate = `${prefix}${String(next).padStart(5, '0')}`
  }
  return candidate
}

export const generateReceiptNo = (branchCode: string, existingCodes: string[]) => {
  const now = new Date()
  const yy = String(now.getFullYear()).slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const bc = (branchCode || '11').slice(0, 2).toUpperCase()
  const prefix = `${bc}BL-${yy}${mm}`
  const used = new Set(existingCodes.filter(Boolean))
  let seq = existingCodes
    .map((code) => {
      const match = code.match(new RegExp(`^${prefix}(\\d{5})$`))
      return match ? Number(match[1]) : 0
    })
    .filter((n) => Number.isFinite(n))
  let next = (seq.length ? Math.max(...seq) : 0) + 1
  let candidate = `${prefix}${String(next).padStart(5, '0')}`
  while (used.has(candidate)) {
    next += 1
    candidate = `${prefix}${String(next).padStart(5, '0')}`
  }
  return candidate
}

export const calcLineNet = (line: {
  amount_paid: number
  discount: number
  fine_amount: number
  fine_discount: number
  withholding_tax: number
}) =>
  line.amount_paid - line.discount + line.fine_amount - line.fine_discount - line.withholding_tax

export const formatMoney = (value: number) =>
  value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
