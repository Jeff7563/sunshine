import type {
  PaymentDocumentType,
  PaymentMethod,
  OutstandingDebtItem,
  PaymentLine,
  InstallmentPaymentListItem,
  ContractVatScheduleItem,
  ContractOutstandingDetail,
  PaymentTaxInvoiceLine,
} from './type'

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ลูกค้าปลอม
export const MOCK_CUSTOMERS: { code: string; name: string }[] = []

/** ข้อมูลลูกหนี้ค้างชำระ mock ตามรหัสลูกค้า */
export const MOCK_OUTSTANDING_BY_CUSTOMER: Record<string, OutstandingDebtItem[]> = {}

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

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_INSTALLMENT_PAYMENT_ROWS: InstallmentPaymentListItem[] = []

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

/** คำนวณมูลค่าก่อนภาษีและภาษีจากยอดรวม (VAT รวมในยอด) */
export const calcVatFromTotal = (totalAmount: number, vatPercent: number) => {
  if (vatPercent <= 0) {
    return { base_amount: totalAmount, vat_amount: 0 }
  }
  const rate = vatPercent / 100
  const base = totalAmount / (1 + rate)
  const vat = totalAmount - base
  return {
    base_amount: Math.round(base * 100) / 100,
    vat_amount: Math.round(vat * 100) / 100,
  }
}

const buildVatScheduleRow = (
  id: number,
  installmentNo: number,
  dueDate: string,
  totalAmount: number,
  vatPercent: number,
  paidAmount = 0,
): ContractVatScheduleItem => {
  const { base_amount, vat_amount } = calcVatFromTotal(totalAmount, vatPercent)
  return {
    id,
    installment_no: installmentNo,
    due_date: dueDate,
    total_amount: totalAmount,
    vat_percent: vatPercent,
    base_amount,
    vat_amount,
    paid_amount: paidAmount,
  }
}

/** ตารางอัตราภาษีในสัญญา (mock) */
export const getMockContractVatSchedule = (_contractNo?: string): ContractVatScheduleItem[] => {
  const count = 36
  const start = new Date(2025, 0, 5)
  const rows: ContractVatScheduleItem[] = []
  for (let i = 0; i < count; i++) {
    const d = new Date(start)
    d.setMonth(d.getMonth() + i)
    const dueDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
    rows.push(buildVatScheduleRow(i + 1, i + 1, dueDate, 1300, 7, 0))
  }
  return rows
}

const MOCK_CONTRACT_OUTSTANDING: Record<string, ContractOutstandingDetail> = {}

/** รายละเอียดการค้างชำระตามสัญญา (mock) */
export const getMockContractOutstandingDetail = (
  contractNo?: string,
): ContractOutstandingDetail | null => {
  if (!contractNo) return null
  // เดิม fallback เป็นยอดหนี้ตัวอย่างเมื่อหาเลขสัญญาไม่เจอ — หน้ารับชำระจึงโชว์ยอดค้างปลอม
  // ให้ทุกเลขสัญญาที่พิมพ์เข้ามา ตอนนี้ไม่มีข้อมูลก็คือไม่มี
  return MOCK_CONTRACT_OUTSTANDING[contractNo] ?? null
}

/** สร้างรายการใบกำกับจากแถวชำระในฟอร์ม */
export const buildTaxInvoiceLines = (
  lines: PaymentLine[],
  defaultInvoiceNo = '',
  defaultInvoiceDate = '',
  vatPercent = 7,
): PaymentTaxInvoiceLine[] =>
  lines.map((line, index) => {
    const { base_amount, vat_amount } = calcVatFromTotal(line.net, vatPercent)
    return {
      id: line.id,
      line_no: index + 1,
      pay_item_code: line.pay_item_code,
      description: line.description,
      amount: line.amount_paid,
      base_amount,
      vat_amount,
      total_amount: line.net,
      invoice_no: index === 0 ? defaultInvoiceNo : '',
      invoice_date: defaultInvoiceDate,
      print_flag: false,
    }
  })

export const generateInvoiceNo = (branchCode: string, existingCodes: string[]) => {
  const now = new Date()
  const yy = String(now.getFullYear()).slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const bc = (branchCode || '11').slice(0, 2).toUpperCase()
  const prefix = `${bc}IV-${yy}${mm}`
  const used = new Set(existingCodes.filter(Boolean))
  const seq = existingCodes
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
  const seq = existingCodes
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
  const seq = existingCodes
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
