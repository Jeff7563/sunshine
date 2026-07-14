import { useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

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

export interface PriceEvaluationRecordDraftPayload {
  // photos/video เป็น blob URL ชั่วคราว ใช้ข้ามหน้าไม่ได้ — ไม่เก็บเข้าร่าง ต้องแนบใหม่ตอน resume
  formData: Omit<PriceEvaluationRecord, 'photos' | 'video'>;
}

export const PRICE_EVALUATION_RECORD_DRAFT_STORAGE_KEY = 'draft_sl_price_evaluation_record';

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
  const { account } = useAuth();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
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

  const draftStorage = useDraftStorage<PriceEvaluationRecordDraftPayload>(PRICE_EVALUATION_RECORD_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.customer) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณากรอกชื่อลูกค้าก่อนบันทึกร่าง');
      return;
    }
    const { photos: _photos, video: _video, ...rest } = formData;
    const draftName = `ร่าง: ${formData.evaluationNo || 'ยังไม่มีเลขที่'} - ${formData.customer} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(formData.evaluationNo || `draft-${Date.now()}`, draftName, { formData: rest }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว (ไม่รวมรูป/วิดีโอที่แนบ — ต้องแนบใหม่)');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    setFormData({ ...draft.payload.formData, photos: [], video: null });
    setEditingId(draft.payload.formData.id || null);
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
    drafts: draftStorage.drafts,
    saveDraft,
    loadDraft,
    deleteDraft: draftStorage.deleteDraft,
  };
};
