import { useState } from 'react';
import { SalesInstallmentCreditRequestFormData, createEmptySalesInstallmentCreditRequestForm } from '../type';
import { Alert } from '@/utils/sweetalert';
import { useNavigate } from 'react-router-dom';
import type { TabKey } from '../components/CreditApprovalTabs/types';

export const useCreditApprovalForm = () => {
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('occupation');
  
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm()
  );

  const setField = <K extends keyof SalesInstallmentCreditRequestFormData>(
    key: K, value: SalesInstallmentCreditRequestFormData[K]
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

  const resetForm = () => {
    setFormData(createEmptySalesInstallmentCreditRequestForm());
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const handleNew = () => {
    const startNew = () => {
      resetForm();
      setActiveTab('occupation');
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
        .then((r) => {
          if (r.isConfirmed) {
            resetForm();
            setActiveTab('occupation');
          }
        });
      return;
    }
    
    startNew();
  };

  const handleSave = () => {
    if (!formData.customerCode) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสลูกค้า');
      return;
    }
    Alert.success('สำเร็จ', 'บันทึกผลการพิจารณาสินเชื่อเรียบร้อยแล้ว');
    resetForm();
    navigate('/sales/installment/dashboard');
  };

  return {
    activeTab, setActiveTab,
    formData, setField, setFormData,
    editingId, isTransactionActive, setIsTransactionActive, resetForm, handleNew, handleSave
  };
};
