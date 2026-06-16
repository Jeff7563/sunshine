import { useState } from 'react';
import { Alert } from '@/utils/sweetalert';
import { useNavigate } from 'react-router-dom';

const emptyForm = {
  cashPriceBeforeTax: '',
  cashPriceTax: '',
  cashPriceTotal: '',
  discountAmount: '',
  discountApprovalNo: '',
  approverName: '',
  reservationNo: '',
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
  
  accessories: [],
  attachments: {}
};

export const useCashSalesForm = () => {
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

  const handleSave = () => {
    Alert.success('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว');
    resetForm();
    navigate('/sales/cash/dashboard'); // Mock return URL
  };

  return {
    activeTab, setActiveTab,
    modalOpen, setModalOpen, handleSetModalOpen,
    formData, setField, setFormData,
    editingId, isTransactionActive, setIsTransactionActive, resetForm, handleNew, handleSave
  };
};
