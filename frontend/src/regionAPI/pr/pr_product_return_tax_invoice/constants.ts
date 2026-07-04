// Tax Invoice Cut Stock Constants

export const TAX_INVOICE_TYPES = [
  { id: 'receipt', label: 'ใบเสร็จรับเงิน', value: 'receipt' },
  { id: 'tax-invoice', label: 'ใบกำกับภาษี', value: 'tax-invoice' },
  { id: 'combined', label: 'ใบเสร็จรับเงิน/ใบกำกับภาษี', value: 'combined' },
] as const;

export const VAT_OPTIONS = [
  { id: 'exclude', label: 'ไม่รวม VAT', value: 'exclude' },
  { id: 'include', label: 'รวม VAT', value: 'include' },
] as const;

export const DOCUMENT_COLUMNS = [
  { key: 'sequence', label: 'ลำดับ', width: '5%' },
  { key: 'itemCode', label: 'รหัสสินค้า', width: '12%' },
  { key: 'itemName', label: 'ชื่อสินค้า', width: '28%' },
  { key: 'quantity', label: 'จำนวน', width: '10%' },
  { key: 'unit', label: 'หน่วย', width: '8%' },
  { key: 'unitPrice', label: 'ราคา/หน่วย', width: '12%' },
  { key: 'amount', label: 'จำนวนเงิน', width: '12%' },
  { key: 'actions', label: '', width: '8%' },
] as const;

export const INITIAL_TAX_INVOICE_FORM = {
  docNo: '',
  date: new Date().toISOString().split('T')[0] ?? '',
  time: new Date().toTimeString().slice(0, 5),
  warehouse: '',
  customerName: '',
  customerAddress: '',
  customerTaxId: '',
  invoiceRefNo: '',
  invoiceRefDate: '',
  documentType: 'tax-invoice' as const,
  vatOption: 'exclude' as const,
  remarkHeader: '',

  // New Fields Initial Values
  sellingBranch: '',
  invoiceDate: new Date().toISOString().split('T')[0] ?? '',
  salesPerson: '',
  invoiceNo: '',
  withdrawalNo: '',
  customerCode: '',
  salesLevel: '',
  taxRate: 7,
  receiptNo: '',
  dueDate: '',
  referToDeposit: '',
  discountPercent: 0,
  creditDays: 0,
  itemDescription: '',
  depositAmount: 0,
  invoiceNoRefAR: '',
  depositInvoice: '',
  remark: '',
  discountItemsInBaht: false,
  chassisNumber: '',
  paymentType: 'cash' as const,
};

export const REQUIRED_FIELDS = [
  'warehouse',
  'customerName',
  'documentType',
  'sellingBranch',
  'invoiceNo',
] as const;
