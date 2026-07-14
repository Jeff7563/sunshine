import { useRef, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useNavigate } from 'react-router-dom';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

export interface FinanceSalesDraftPayload {
  formData: any;
}

export const FINANCE_SALES_DRAFT_STORAGE_KEY = 'draft_sl_finance_sales';

const emptyForm = {
  financePriceBeforeTax: 0,
  financePriceTax: 0,
  financePriceTotal: 0,
  hasInvoice: false,
  invoiceDate: '',
  downDiscount: 0,
  downBeforeTax: 0,
  downTax: 0,
  downTotal: 0,
  reservationNo: '',
  tradeInCarNo: '',
  advancePayment: 0,
  remainingBalance: 0,
  
  actPaymentType: '',
  actFee: 0,
  insurancePaymentType: '',
  insuranceYears: 1,
  insuranceFee: 0,
  netPayable: 0,
  deliveryFee: 0,
  financeCommission: 0,
  
  chassisNo: '',
  engineNo: '',
  brand: '',
  model: '',
  variant: '',
  color: '',
  cc: '',
  condition: '',
  grade: '',
  
  accessories: [],
  attachments: {}
};

export const useFinanceSalesForm = () => {
  const navigate = useNavigate();
  const { account } = useAuth();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [activeTab, setActiveTab] = useState('financial');
  const [modalOpen, setModalOpen] = useState<{ field: string; open: boolean }>({ field: '', open: false });

  const [formData, setFormData] = useState<any>(emptyForm);

  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<FinanceSalesDraftPayload>(FINANCE_SALES_DRAFT_STORAGE_KEY);

  const setField = (key: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleSetModalOpen = (field: string, open: boolean) => {
    setModalOpen({ field, open });
  };

  const resetForm = () => {
    currentDraftIdRef.current = null;
    setFormData(emptyForm);
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const saveDraft = () => {
    if (!formData.chassisNo) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาเลือกเลขตัวถังรถก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const draftName = `ร่าง: ${formData.reservationNo || 'ยังไม่มีเลขที่'} - ${formData.chassisNo} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setFormData(draft.payload.formData);
    setIsTransactionActive(true);
  };

  const handleNew = () => {
    const startNew = () => {
      resetForm();
      setActiveTab('financial');
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
        .then((r) => {
          if (r.isConfirmed) {
            resetForm();
            setActiveTab('financial');
          }
        });
      return;
    }
    
    startNew();
  };

  const handleSave = async () => {
    const { showSalesConfirmAlert } = await import('@/utils/alerts/salesConfirmAlert');

    const headerFields = [
      { label: 'อ้างอิงเลขที่จอง', value: formData.reservationNo || '-' },
      { label: 'เลขตัวถัง', value: formData.chassisNo || '-' },
      { label: 'รุ่นรถ', value: formData.model || '-' },
      { label: 'สีรถ', value: formData.color || '-' },
    ];

    const summaryItems = [
      { label: 'ยอดจัดไฟแนนซ์สุทธิ', value: Number(formData.financePriceTotal || 0) },
      { label: 'เงินดาวน์สุทธิ', value: Number(formData.downTotal || 0) },
      { label: 'ยอดที่ต้องชำระสุทธิ', value: Number(formData.netPayable || 0), isTotal: true, colorClass: 'text-primary-600' }
    ];

    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกการซื้อไฟแนนซ์',
      headerTitle: 'ข้อมูลการชำระเงิน',
      headerFields,
      summaryItems,
      note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลการจัดไฟแนนซ์และเงินดาวน์ก่อนยืนยันบันทึก'
    });

    if (result.isConfirmed) {
      Alert.success('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว');
      resetForm();
      navigate('/sales/finance/dashboard');
    }
  };

  return {
    activeTab, setActiveTab,
    modalOpen, setModalOpen, handleSetModalOpen,
    formData, setField, setFormData,
    editingId, isTransactionActive, setIsTransactionActive, resetForm, handleNew, handleSave,
    drafts: draftStorage.drafts, saveDraft, loadDraft, deleteDraft: draftStorage.deleteDraft,
  };
};
