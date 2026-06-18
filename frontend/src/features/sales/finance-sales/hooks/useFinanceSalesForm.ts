import { useState } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useNavigate } from 'react-router-dom';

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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [activeTab, setActiveTab] = useState('financial');
  const [modalOpen, setModalOpen] = useState<{ field: string; open: boolean }>({ field: '', open: false });

  const [formData, setFormData] = useState<any>(emptyForm);

  const setField = (key: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: value }));
  };

  const handleSetModalOpen = (field: string, open: boolean) => {
    setModalOpen({ field, open });
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setIsTransactionActive(false);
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
    const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');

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
      navigate('/sales/finance/dashboard'); // Mock return URL
    }
  };

  return {
    activeTab, setActiveTab,
    modalOpen, setModalOpen, handleSetModalOpen,
    formData, setField, setFormData,
    editingId, isTransactionActive, setIsTransactionActive, resetForm, handleNew, handleSave
  };
};
