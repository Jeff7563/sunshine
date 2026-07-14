import { useRef, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useNavigate } from 'react-router-dom';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

export interface CashSalesDraftPayload {
  formData: any;
}

export const CASH_SALES_DRAFT_STORAGE_KEY = 'draft_sl_cash_sales';

const emptyForm = {
  customerCode: '',
  customerId: '',
  customerName: '',
  prefix: '',
  firstName: '',
  lastName: '',
  idCard: '',
  contactAddress: '',
  address: '',
  phone: '',
  referencePerson: '',
  cashPriceBeforeTax: '',
  cashPriceTax: '',
  cashPriceTotal: '',
  storeCashPrice: '',
  bookingAmount: '',
  remainingAmount: '',
  discountAmount: '',
  discountApprovalNo: '',
  approverName: '',
  reservationNo: '',
  cashRequestNo: '',
  approvalStatus: '',
  discountApproved: false,
  insuranceApproved: false,
  tradeInCarNo: '',
  
  actPaymentType: '',
  actFee: '',
  insurancePaymentType: '',
  insuranceYears: 1,
  insuranceFee: '',
  netPayable: '',
  deliveryFee: '',
  
  chassisNo: '',
  engineNo: '',
  brand: '',
  model: '',
  variant: '',
  color: '',
  cc: '',
  condition: '',
  grade: '',

  giftVehicleType: '',
  giftFamilyLimit: '',
  bringAlongFeeHas: 'no',
  bringAlongFeeAmount: '',

  accessories: [],
  attachments: {}
};

export const useCashSalesForm = () => {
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
  const draftStorage = useDraftStorage<CashSalesDraftPayload>(CASH_SALES_DRAFT_STORAGE_KEY);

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
    if (!formData.firstName && !formData.lastName) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณากรอกชื่อ-นามสกุลลูกค้าก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const customerName = `${formData.firstName || ''} ${formData.lastName || ''}`.trim();
    const draftName = `ร่าง: ${formData.reservationNo || 'ยังไม่มีเลขที่'} - ${customerName} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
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
      { label: 'ราคารถเงินสดสุทธิ', value: Number(formData.cashPriceTotal || 0) },
      { label: 'ส่วนลด', value: Number(formData.discountAmount || 0) },
      { label: 'ยอดที่ต้องชำระสุทธิ', value: Number(formData.netPayable || 0), isTotal: true, colorClass: 'text-primary-600' }
    ];

    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกการซื้อสด',
      headerTitle: 'ข้อมูลการชำระเงิน',
      headerFields,
      summaryItems,
      note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลราคารถและส่วนลดก่อนยืนยันบันทึก'
    });

    if (result.isConfirmed) {
      Alert.success('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว');
      resetForm();
      navigate('/sales/cash/dashboard');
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
