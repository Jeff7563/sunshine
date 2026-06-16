import { useState } from 'react';
import { Alert } from '@/utils/sweetalert';

export interface PriceEvaluationRecord {
  id: number;
  evaluationNo: string;
  evaluationDate: string;
  branch: string;
  evaluator: string;
  customer: string;
  vehicleModel: string;
  chassisNo: string;
  engineNo: string;
  licensePlate: string;
  mileage: string;
  extCondition: string;
  intCondition: string;
  engineCondition: string;
  evaluatedPrice: string;
  remark: string;
}

const emptyForm: PriceEvaluationRecord = {
  id: 0,
  evaluationNo: '',
  evaluationDate: new Date().toISOString().slice(0, 10),
  branch: '',
  evaluator: '',
  customer: '',
  vehicleModel: '',
  chassisNo: '',
  engineNo: '',
  licensePlate: '',
  mileage: '',
  extCondition: 'good',
  intCondition: 'good',
  engineCondition: 'good',
  evaluatedPrice: '',
  remark: ''
};

export const useValuationRecordForm = () => {
  const [formData, setFormData] = useState<PriceEvaluationRecord>({ ...emptyForm });
  const [activeTab, setActiveTab] = useState<'document' | 'vehicle' | 'assessment'>('document');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);

  const resetForm = () => {
    setFormData({ ...emptyForm, evaluationNo: `EVT-${Date.now().toString().slice(-6)}` });
    setEditingId(null);
    setIsTransactionActive(false);
    setActiveTab('document');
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
