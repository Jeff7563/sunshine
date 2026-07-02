import { useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';

export interface PriceEvaluationRequest {
  id: number;
  requestNo: string;
  requestDate: string;
  branch: string;
  requester: string;
  customer: string;
  brand: string;
  model: string;
  vehicleModel: string;
  chassisNo: string;
  engineNo: string;
  bodyCondition: string;
  extCondition: string;
  intCondition: string;
  engineCondition: string;
  status: string;
  evaluatedPrice?: string;
  remark: string;
  photos: string[];
  video: string | null;
}

const today = () => new Date().toISOString().slice(0, 10);

const createEmptyForm = (): PriceEvaluationRequest => ({
  id: 0,
  requestNo: `RQE-${Date.now().toString().slice(-6)}`,
  requestDate: today(),
  branch: '',
  requester: '',
  customer: '',
  brand: '',
  model: '',
  vehicleModel: '',
  chassisNo: '',
  engineNo: '',
  bodyCondition: 'good',
  extCondition: 'good',
  intCondition: 'good',
  engineCondition: 'good',
  status: 'รอการประเมิน',
  remark: '',
  photos: [],
  video: null,
});

export const useValuationRequestForm = () => {
  const [formData, setFormData] = useState<PriceEvaluationRequest>(createEmptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(true);

  const resetForm = () => {
    setFormData(createEmptyForm());
    setEditingId(null);
    setIsTransactionActive(true);
  };

  const loadEditItem = (item: any) => {
    setFormData({
      ...createEmptyForm(),
      ...item,
      brand: item.brand || (item.vehicleModel?.split(' ')[0] ?? ''),
      model: item.model || item.vehicleModel?.split(' ').slice(1).join(' ') || '',
    });
    setEditingId(item.id ?? null);
    setIsTransactionActive(true);
  };

  const handleNew = (onConfirm?: () => void) => {
    const startNew = () => {
      resetForm();
      if (onConfirm) onConfirm();
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) startNew();
      });
      return;
    }

    startNew();
  };

  return {
    formData,
    setFormData,
    editingId,
    setEditingId,
    isTransactionActive,
    setIsTransactionActive,
    resetForm,
    loadEditItem,
    handleNew,
  };
};
