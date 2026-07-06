import { useState, useEffect } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaCircleCheck, FaArrowLeft, FaFloppyDisk, FaPrint, } from 'react-icons/fa6';
import {
  TbCash, TbFileInvoice, TbBuildingBank, TbCreditCard, TbQrcode, } from 'react-icons/tb';
import { LookupField, SectionTitle } from '@/components';

// Type definitions for payment feature
type PaymentMethod = 'cash' | 'transfer' | 'cheque' | 'credit_card' | 'qr';
type PaymentDocumentType = 'booking' | 'order' | 'finance' | 'installment' | 'agent';

interface PaymentLine {
  id: number;
  contract_no: string;
  amount_due: number;
  amount_paid: number;
  discount: number;
  fine_amount: number;
  fine_discount: number;
  withholding_tax: number;
  net: number;
}

interface PaymentFormData {
  payment_ref_no: string;
  document_no: string;
  document_type: PaymentDocumentType;
  payment_date: string;
  branch_id: string;
  customer_id: string;
  prefix: string;
  first_name: string;
  last_name: string;
  amount_due: number;
  amount_paid: number;
  amount_change: number;
  payment_method: PaymentMethod;
  cheque_no: string;
  cheque_bank: string;
  cheque_date: string;
  cheque_bank_branch?: string;
  transfer_ref: string;
  card_ref: string;
  receipt_no: string;
  cashier_code: string;
  remark: string;
  withholding_tax: number;
  payment_lines: PaymentLine[];
  branch_code?: string;
}

interface PaymentItem extends PaymentFormData {
  id: number;
  status: 'pending' | 'completed' | 'cancelled' | 'partial';
  grand_total: number;
}

// ─── ui hook ─────────────────────────────────────────────────────────────────
const useFinancePayment = () => {
  const [items, setItems] = useState<PaymentItem[]>([]);

  const addItem = (data: PaymentFormData) => {
    const newItem: PaymentItem = {
      id: Date.now(),
      payment_ref_no: data.payment_ref_no,
      document_no: data.document_no,
      document_type: data.document_type,
      payment_date: data.payment_date,
      branch_id: Number(data.branch_id),
      customer_id: data.customer_id,
      prefix: data.prefix,
      first_name: data.first_name,
      last_name: data.last_name,
      amount_due: data.amount_due,
      amount_paid: data.amount_paid,
      amount_change: data.amount_change,
      payment_method: data.payment_method,
      cheque_no: data.cheque_no,
      cheque_bank: data.cheque_bank,
      cheque_date: data.cheque_date,
      transfer_ref: data.transfer_ref,
      card_ref: data.card_ref,
      receipt_no: data.receipt_no,
      cashier_code: data.cashier_code,
      remark: data.remark,
      status: 'pending',
      grand_total: data.amount_paid,
    };
    setItems((p) => [newItem, ...p]);
  };

  const updateItem = (id: number, data: Partial<PaymentFormData>) => {
    setItems((p) =>
      p.map((i) =>
        i.id === id
          ? { ...i, ...data, branch_id: data.branch_id ? Number(data.branch_id) : i.branch_id }
          : i,
      ),
    );
  };

  const deleteItem = (id: number) => setItems((p) => p.filter((i) => i.id !== id));

  const completeItem = (id: number) =>
    setItems((p) => p.map((i) => (i.id === id ? { ...i, status: 'completed' } : i)));

  return { items, addItem, updateItem, deleteItem, completeItem };
};

// ─── Constants ─────────────────────────────────────────────────────────────────

const PAYMENT_METHOD_OPTIONS: { code: PaymentMethod; name: string; icon: React.ReactNode }[] = [
  { code: 'cash',        name: 'เงินสด',      icon: <TbCash className="w-4 h-4" /> },
  { code: 'transfer',    name: 'โอนเงิน',     icon: <TbBuildingBank className="w-4 h-4" /> },
  { code: 'cheque',      name: 'เช็ค',        icon: <TbFileInvoice className="w-4 h-4" /> },
  { code: 'credit_card', name: 'บัตรเครดิต', icon: <TbCreditCard className="w-4 h-4" /> },
  { code: 'qr',          name: 'QR Code',     icon: <TbQrcode className="w-4 h-4" /> },
];

const DOCUMENT_TYPE_OPTIONS: { code: PaymentDocumentType; name: string }[] = [
  { code: 'booking',     name: 'ใบจอง' },
  { code: 'order',       name: 'ใบขายสด' },
  { code: 'finance',     name: 'ขายไฟแนนซ์' },
  { code: 'installment', name: 'เช่าซื้อ' },
  { code: 'agent',       name: 'ขายส่งเอเย่นต์' },
];

// ui branch list — replace with real hook
const BRANCH_OPTIONS = [
  { id: 1, branch_code: '01', branch_name: 'บริษัท ซีเนียร์ คอม จำกัด สำนักงานใหญ่' },
  { id: 2, branch_code: '02', branch_name: 'สาขา 2' },
];

// ─── Empty States ──────────────────────────────────────────────────────────────

const emptyForm: PaymentFormData = {
  payment_ref_no: '',
  document_no: '',
  document_type: 'booking',
  payment_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: '',
  customer_id: '',
  prefix: '',
  first_name: '',
  last_name: '',
  amount_due: 0,
  amount_paid: 0,
  amount_change: 0,
  payment_method: 'cash',
  cheque_no: '',
  cheque_bank: '',
  cheque_date: '',
  cheque_bank_branch: '',
  transfer_ref: '',
  card_ref: '',
  receipt_no: '',
  cashier_code: '',
  remark: '',
  withholding_tax: 0,
  payment_lines: [],
};

// Extended PaymentLine with extra fields matching legacy UI
interface PaymentLineEx extends PaymentLine {
  contract_no: string;
  fine_amount: number;
  fine_discount: number;
  withholding_tax: number;
}

const emptyLine: Omit<PaymentLineEx, 'id'> = {
  contract_no: '',
  amount_due: 0,
  amount_paid: 0,
  discount: 0,
  fine_amount: 0,
  fine_discount: 0,
  withholding_tax: 0,
  net: 0,
};

// ─── Shared Styles ─────────────────────────────────────────────────────────────

const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

// ─── Status Badge ──────────────────────────────────────────────────────────────

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { cls: string; label: string }> = {
    pending:   { cls: 'bg-amber-100 text-amber-600 border-amber-200',   label: 'รอดำเนินการ' },
    completed: { cls: 'bg-primary-100 text-primary-600 border-primary-200', label: 'เสร็จสิ้น' },
    cancelled: { cls: 'bg-red-100 text-red-500 border-red-200',          label: 'ยกเลิก' },
    partial:   { cls: 'bg-blue-100 text-blue-500 border-blue-200',       label: 'ชำระบางส่วน' },
  };
  const { cls, label } = map[status] ?? { cls: 'bg-gray-100 text-gray-500 border-gray-200', label: status };
  return (
    <span className={`px-3.5 py-1.5 rounded-full text-sm font-bold shadow-sm border ${cls}`}>
      {label}
    </span>
  );
};

// ─── Number Generator ──────────────────────────────────────────────────────────

const generatePaymentRefNo = (existingCodes: string[]) => {
  const year = new Date().getFullYear();
  const prefix = `RV-${year}-`;
  const used = new Set(existingCodes.filter(Boolean));
  const currentYearSeq = existingCodes
    .map((code) => {
      const match = code.match(new RegExp(`^RV-${year}-(\\d{4})$`));
      return match ? Number(match[1]) : 0;
    })
    .filter((seq) => Number.isFinite(seq));
  let nextSeq = (currentYearSeq.length ? Math.max(...currentYearSeq) : 0) + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  while (used.has(candidate)) {
    nextSeq += 1;
    candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }
  return candidate;
};

const generateReceiptNo = (branchCode: string | undefined, existingReceipts: string[]) => {
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  const branch = branchCode || '00';
  const prefix = `RCP-${branch}-${year}${month}-`;
  const used = new Set(existingReceipts.filter(Boolean));
  const currentSeq = existingReceipts
    .map((receipt) => {
      const match = receipt.match(new RegExp(`^RCP-${branch}-${year}${month}-(\\d{4})$`));
      return match ? Number(match[1]) : 0;
    })
    .filter((seq) => Number.isFinite(seq));
  let nextSeq = (currentSeq.length ? Math.max(...currentSeq) : 0) + 1;
  let candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  while (used.has(candidate)) {
    nextSeq += 1;
    candidate = `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }
  return candidate;
};

// Stub hook for form state
const usePaymentForm = () => {
  const { items, addItem, updateItem, deleteItem, completeItem } = useFinancePayment();
  const [viewMode, setViewMode] = useState<'form' | 'dashboard'>('dashboard');
  const [formData, setFormData] = useState<PaymentFormData>(emptyForm);

  const setPatch = (patch: Partial<PaymentFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  return { viewMode, setViewMode, items, formData, setFormData, addItem, updateItem, deleteItem, completeItem, setPatch };
};

// Stub components
const PaymentForm = ({ formState }: any) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold">Payment Form</h1>
    <p className="text-gray-600 mt-2">Form component to be implemented</p>
  </div>
);

const PaymentDashboard = ({ formState }: any) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold">Payment Dashboard</h1>
    <p className="text-gray-600 mt-2">Dashboard component to be implemented</p>
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────

const FinancePaymentPage = () => {
  const formState = usePaymentForm();
  const { viewMode, formData, setPatch } = formState;

  useEffect(() => {
    if (viewMode === 'form' && !formData.payment_ref_no) {
      setPatch({
        payment_ref_no: generatePaymentRefNo(formState.items.map((i) => i.payment_ref_no)),
        receipt_no: generateReceiptNo(formData.branch_code, formState.items.map((i) => i.receipt_no)),
      });
    }
  }, [viewMode, formData.payment_ref_no, formData.branch_code, formState.items, setPatch]);

  if (viewMode === 'form') {
    return <PaymentForm formState={formState} />;
  }

  return <PaymentDashboard formState={formState} />;
}

export default FinancePaymentPage
