import { useState } from 'react';
import { Alert } from '@/utils/sweetalert';

export interface PriceEvaluationRequest {
  id: number;
  requestNo: string;
  requestDate: string;
  branch: string;
  requester: string;
  customer: string;
  vehicleModel: string;
  status: string;
  remark: string;
}

const emptyForm: PriceEvaluationRequest = {
  id: 0,
  requestNo: '',
  requestDate: new Date().toISOString().slice(0, 10),
  branch: '',
  requester: '',
  customer: '',
  vehicleModel: '',
  status: 'รอการประเมิน',
  remark: ''
};

export const useValuationRequestForm = () => {
  const [formData, setFormData] = useState<PriceEvaluationRequest>({ ...emptyForm });
  const [activeTab, setActiveTab] = useState<'general' | 'vehicle'>('general');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);

  const resetForm = () => {
    setFormData({ ...emptyForm, requestNo: `REQ-${Date.now().toString().slice(-6)}` });
    setEditingId(null);
    setIsTransactionActive(false);
    setActiveTab('general');
  };

  const handleNew = (onConfirm?: () => void) => {
    const startNew = () => {
      resetForm();
      setIsTransactionActive(true);
      if (onConfirm) onConfirm();
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          resetForm();
          setIsTransactionActive(false);
        }
      });
      return;
    }

    startNew();
  };

  return {
    formData,
    setFormData,
    activeTab,
    setActiveTab,
    editingId,
    setEditingId,
    isTransactionActive,
    setIsTransactionActive,
    resetForm,
    handleNew
  };
};
