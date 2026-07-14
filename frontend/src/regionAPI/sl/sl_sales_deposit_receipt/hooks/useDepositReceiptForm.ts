import { useRef, useState } from 'react';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { fetchDocNoByPurpose } from '@/regionAPI/doc/doc_set_document_prefixes';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
export interface DepositReceipt {
  id: string;
  branch_code: string;
  deposit_date: string;
  deposit_doc_no: string;
  sales_type: string;
  contract_no: string;
  customer_code: string;
  customer_name: string;
  deposit_category: 'spare_parts' | 'repair' | 'license_plate' | 'daily';
  tax_system: 'vat' | 'no_vat';
  tax_rate: number;
  amount_before_tax: number;
  vat_amount: number;
  total_amount: number;
  tax_invoice_no: string;
  tax_invoice_date: string;
  ref_receipt_no: string;
  receipt_date: string;
  remarks: string;
  parts: any[];
  branch_name?: string;
  salesperson_name?: string;
  deposit_type?: string;
  ref_doc_no?: string;
  payment_method?: string;
}

const INITIAL_RECEIPT: DepositReceipt = {
  id: '',
  branch_code: '',
  deposit_date: '',
  deposit_doc_no: '',
  sales_type: '',
  contract_no: '',
  customer_code: '',
  customer_name: '',
  deposit_category: 'spare_parts',
  tax_system: 'vat',
  tax_rate: 7,
  amount_before_tax: 0,
  vat_amount: 0,
  total_amount: 0,
  tax_invoice_no: '',
  tax_invoice_date: '',
  ref_receipt_no: '',
  receipt_date: '',
  remarks: '',
  parts: [],
};
import { Alert } from '@/utils/alerts/sweetalert';
import { useNavigate } from 'react-router-dom';

export interface DepositReceiptDraftPayload {
  formData: DepositReceipt;
}

export const DEPOSIT_RECEIPT_DRAFT_STORAGE_KEY = 'draft_sl_deposit_receipt';

export function useDepositReceiptForm() {
  const navigate = useNavigate();
  const { account } = useAuth();
  const branchCode = account?.branch_code ?? '';
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [data, setData] = useState<DepositReceipt>({ ...INITIAL_RECEIPT });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'reference_and_customer' | 'deposit_type' | 'tax_and_amount'>('reference_and_customer');

  const setField = (field: keyof DepositReceipt, value: any) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const handleTaxSystemChange = (system: 'vat' | 'no_vat') => {
    setField('tax_system', system);
    if (system === 'no_vat') {
      setField('tax_rate', 0);
      setField('vat_amount', 0);
      setField('total_amount', data.amount_before_tax);
    } else {
      setField('tax_rate', 7);
      const vat = (data.amount_before_tax * 7) / 100;
      setField('vat_amount', vat);
      setField('total_amount', data.amount_before_tax + vat);
    }
  };

  const handleAmountBeforeTaxChange = (amount: number) => {
    setField('amount_before_tax', amount);
    if (data.tax_system === 'vat') {
      const vat = (amount * data.tax_rate) / 100;
      setField('vat_amount', vat);
      setField('total_amount', amount + vat);
    } else {
      setField('total_amount', amount);
    }
  };

  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<DepositReceiptDraftPayload>(DEPOSIT_RECEIPT_DRAFT_STORAGE_KEY);

  const resetForm = () => {
    currentDraftIdRef.current = null;
    setData({ ...INITIAL_RECEIPT });
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const saveDraft = () => {
    if (!data.customer_code) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาระบุลูกค้ารับเงินมัดจำก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const draftName = `ร่าง: ${data.deposit_doc_no || 'ยังไม่มีเลขที่'} - ${data.customer_name || data.customer_code} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData: data }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setData(draft.payload.formData);
    setIsTransactionActive(true);
  };

  const handleNew = () => {
    const startNew = async () => {
      resetForm();
      const docNo = await fetchDocNoByPurpose('deposit_receipt', [], branchCode);
      if (!docNo) return;
      setData(prev => ({ ...prev, deposit_doc_no: docNo }));
      setData(prev => ({ ...prev, deposit_doc_no: `DP-${Date.now().toString().slice(-6)}` }));
      setActiveTab('reference_and_customer');
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
        .then((r) => {
          if (r.isConfirmed) {
            resetForm();
            setActiveTab('reference_and_customer');
          }
        });
      return;
    }

    startNew();
  };

  const handleSave = async () => {
    if (!data.branch_code) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุสาขา');
      return;
    }
    if (!data.customer_code) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุลูกค้ารับเงินมัดจำ');
      return;
    }

    const { showSalesConfirmAlert } = await import('@/utils/alerts/salesConfirmAlert');

    const headerFields = [
      { label: 'สาขา', value: data.branch_name || data.branch_code || '-' },
      { label: 'วันที่รับมัดจำ', value: data.deposit_date || '-' },
      { label: 'ชื่อลูกค้า', value: data.customer_name || '-' },
      { label: 'พนักงานขาย', value: data.salesperson_name || '-' },
      { label: 'ประเภทมัดจำ', value: data.deposit_type === 'spare_part' ? 'อะไหล่' : data.deposit_type === 'vehicle' ? 'รถยนต์' : data.deposit_type === 'repair' ? 'ซ่อมบำรุง' : data.deposit_type || '-' },
      { label: 'อ้างอิงเอกสาร', value: data.ref_doc_no || '-' },
      { label: 'ประเภทการชำระ', value: data.payment_method || '-' }
    ];

    const summaryItems = [
      { label: 'มูลค่าก่อนภาษี', value: data.amount_before_tax },
      { label: `ภาษีมูลค่าเพิ่ม (${data.tax_rate}%)`, value: data.vat_amount },
      { label: 'ยอดรวมรับมัดจำทั้งสิ้น', value: data.total_amount, isTotal: true, colorClass: 'text-primary-600' }
    ];

    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกรับเงินมัดจำ',
      headerTitle: 'ข้อมูลใบรับเงินมัดจำ',
      headerFields,
      summaryItems,
      note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลลูกค้าและยอดเงินรับมัดจำก่อนยืนยันบันทึก'
    });

    if (result.isConfirmed) {
      Alert.success('สำเร็จ', 'บันทึกข้อมูลรับเงินมัดจำเรียบร้อยแล้ว');
      resetForm();
      navigate('/sales/booking/history');
    }
  };

  return {
    data,
    setField,
    handleTaxSystemChange,
    handleAmountBeforeTaxChange,
    editingId,
    isTransactionActive,
    setIsTransactionActive,
    activeTab,
    setActiveTab,
    resetForm,
    handleNew,
    handleSave,
    drafts: draftStorage.drafts,
    saveDraft,
    loadDraft,
    deleteDraft: draftStorage.deleteDraft,
  };
}
