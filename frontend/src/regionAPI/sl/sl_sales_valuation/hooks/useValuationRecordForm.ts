import { useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';

export interface PriceEvaluationRecord {
  id: number;
  requestNo: string;
  evaluationNo: string;
  evaluationDate: string;
  branch: string;
  evaluator: string;
  customer: string;
  brand: string;
  model: string;
  vehicleModel: string;
  chassisNo: string;
  engineNo: string;
  licensePlate: string;
  mileage: string;
  bodyCondition: string;
  extCondition: string;
  intCondition: string;
  engineCondition: string;
  evaluatedPrice: string;
  status: string;
  remark: string;
  photos?: string[];
  video?: string | null;
}

const today = () => new Date().toISOString().slice(0, 10);

const generateEvaluationNo = () => `EVT-${Date.now().toString().slice(-6)}`;

const createEmptyForm = (): PriceEvaluationRecord => ({
  id: 0,
  requestNo: '',
  evaluationNo: '',
  evaluationDate: today(),
  branch: '',
  evaluator: '',
  customer: '',
  brand: '',
  model: '',
  vehicleModel: '',
  chassisNo: '',
  engineNo: '',
  licensePlate: '',
  mileage: '',
  bodyCondition: 'good',
  extCondition: 'good',
  intCondition: 'good',
  engineCondition: 'good',
  evaluatedPrice: '',
  status: 'ประเมินแล้ว',
  remark: '',
});

export const useValuationRecordForm = () => {
  const [formData, setFormData] = useState<PriceEvaluationRecord>(createEmptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [viewMode, setViewMode] = useState(false);

  const resetForm = () => {
    setFormData(createEmptyForm());
    setEditingId(null);
    setIsTransactionActive(false);
    setViewMode(false);
  };

  const loadEditItem = (item: any, readOnly = false) => {
    setFormData({
      ...createEmptyForm(),
      ...item,
      evaluationDate: item.evaluationDate || today(),
    });
    setEditingId(item.id ?? null);
    setIsTransactionActive(!readOnly);
    setViewMode(readOnly);
  };

  const loadFromRequest = (request: any) => {
    setFormData((prev) => ({
      ...prev,
      evaluationNo: generateEvaluationNo(),
      requestNo: request.requestNo || '',
      branch: request.branch || prev.branch,
      customer: request.customer || prev.customer,
      brand: request.brand || '',
      model: request.model || '',
      vehicleModel: request.vehicleModel || `${request.brand || ''} ${request.model || ''}`.trim(),
      chassisNo: request.chassisNo || '',
      engineNo: request.engineNo || '',
      bodyCondition: request.bodyCondition || request.extCondition || 'good',
      extCondition: request.extCondition || 'good',
      intCondition: request.intCondition || 'good',
      engineCondition: request.engineCondition || 'good',
      photos: request.photos,
      video: request.video,
    }));
    setIsTransactionActive(true);
  };

  const handleNew = (onConfirm?: () => void) => {
    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          resetForm();
          if (onConfirm) onConfirm();
        }
      });
      return;
    }

    setFormData({ ...createEmptyForm(), evaluationNo: generateEvaluationNo() });
    setIsTransactionActive(true);
    if (onConfirm) onConfirm();
  };

  return {
    formData,
    setFormData,
    editingId,
    setEditingId,
    isTransactionActive,
    setIsTransactionActive,
    viewMode,
    setViewMode,
    resetForm,
    loadEditItem,
    loadFromRequest,
    handleNew,
  };
};
