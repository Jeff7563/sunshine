import { useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';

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

export interface PriceEvaluationRequestDraftPayload {
  // photos/video เป็น blob URL ชั่วคราว ใช้ข้ามหน้าไม่ได้ — ไม่เก็บเข้าร่าง ต้องแนบใหม่ตอน resume
  formData: Omit<PriceEvaluationRequest, 'photos' | 'video'>;
}

export const PRICE_EVALUATION_REQUEST_DRAFT_STORAGE_KEY = 'draft_sl_price_evaluation_request';

const today = () => new Date().toISOString().slice(0, 10);

const generateRequestNo = () => `RQE-${Date.now().toString().slice(-6)}`;

const createEmptyForm = (): PriceEvaluationRequest => ({
  id: 0,
  requestNo: '',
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
  const { account } = useAuth();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [formData, setFormData] = useState<PriceEvaluationRequest>(createEmptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);

  const resetForm = () => {
    setFormData(createEmptyForm());
    setEditingId(null);
    setIsTransactionActive(false);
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

  const draftStorage = useDraftStorage<PriceEvaluationRequestDraftPayload>(PRICE_EVALUATION_REQUEST_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.customer) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณากรอกชื่อลูกค้าก่อนบันทึกร่าง');
      return;
    }
    const { photos: _photos, video: _video, ...rest } = formData;
    const draftName = `ร่าง: ${formData.requestNo || 'ยังไม่มีเลขที่'} - ${formData.customer} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(formData.requestNo || `draft-${Date.now()}`, draftName, { formData: rest }, userName);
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

    setFormData({ ...createEmptyForm(), requestNo: generateRequestNo() });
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
    resetForm,
    loadEditItem,
    handleNew,
    drafts: draftStorage.drafts,
    saveDraft,
    loadDraft,
    deleteDraft: draftStorage.deleteDraft,
  };
};
