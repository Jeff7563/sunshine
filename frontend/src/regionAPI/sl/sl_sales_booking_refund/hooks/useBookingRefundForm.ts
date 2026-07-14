import { useState, useEffect, useRef } from 'react';
import { BookingRefund } from '../types/booking-refund.types';
import { Alert } from '@/utils/alerts/sweetalert';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { fetchDocNoByPurpose } from '@/regionAPI/doc/doc_set_document_prefixes';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';

export interface BookingRefundDraftPayload {
  // evidence_images เก็บเป็น base64 — ใหญ่เกินไปสำหรับ localStorage ไม่เก็บเข้าร่าง ต้องแนบใหม่ตอน resume
  formData: Omit<any, 'evidence_images'>;
}

export const BOOKING_REFUND_DRAFT_STORAGE_KEY = 'draft_sl_booking_refund';

export function useBookingRefundForm(item?: BookingRefund) {
  const navigate = useNavigate();
  const { account } = useAuth();
  const branchCode = account?.branch_code ?? '';
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [editingId, setEditingId] = useState<string | null>(item ? item.refund_no : null);
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'document_details' | 'financial_details' | 'attachments'>('document_details');

  const [formData, setFormData] = useState<any>({
    refund_no: '',
    refund_date: new Date().toISOString().split('T')[0],
    
    booking_code: '',
    booking_branch_code: '',
    booking_receipt_no: '',
    
    customer_code: '',
    customer_name: '',

    payment_for_code: '',
    payment_for_details: '',
    
    refund_method_code: '',
    refund_method_details: '',

    payer_code: '',
    payer_name: '',
    
    credit_note_reason_code: '',
    credit_note_details: '',
    
    credit_note_no: '',
    credit_note_date: '',
    vat: 0,
    system_type: 'sales',

    original_deposit_amount: 0,
    refund_amount: 0,
    difference_amount: 0,
    
    revenue_recognition_code: '',
    revenue_recognition_details: '',
    remarks: '',
    
    evidence_images: {},
    status: 'pending',
    ...item
  });

  useEffect(() => {
    const diff = (formData.original_deposit_amount || 0) - (formData.refund_amount || 0);
    setFormData((prev: any) => ({ ...prev, difference_amount: diff }));
  }, [formData.original_deposit_amount, formData.refund_amount]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<BookingRefundDraftPayload>(BOOKING_REFUND_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.booking_code) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาระบุเลขที่ใบจองก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const { evidence_images: _evidenceImages, ...rest } = formData;
    const draftName = `ร่าง: ${formData.refund_no || 'ยังไม่มีเลขที่'} - ${formData.booking_code} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData: rest }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว (ไม่รวมไฟล์หลักฐานที่แนบ — ต้องแนบใหม่)');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
    setFormData({ ...draft.payload.formData, evidence_images: {} });
    setIsTransactionActive(true);
  };

  const resetForm = () => {
    currentDraftIdRef.current = null;
    setFormData({
      refund_no: '',
      refund_date: new Date().toISOString().split('T')[0],
      booking_code: '',
      booking_branch_code: '',
      booking_receipt_no: '',
      customer_code: '',
      customer_name: '',
      payment_for_code: '',
      payment_for_details: '',
      refund_method_code: '',
      refund_method_details: '',
      payer_code: '',
      payer_name: '',
      credit_note_reason_code: '',
      credit_note_details: '',
      credit_note_no: '',
      credit_note_date: '',
      vat: 0,
      system_type: 'sales',
      original_deposit_amount: 0,
      refund_amount: 0,
      difference_amount: 0,
      revenue_recognition_code: '',
      revenue_recognition_details: '',
      remarks: '',
      evidence_images: {},
      status: 'pending',
    });
    setEditingId(null);
    setIsTransactionActive(false);
  };

  const handleNew = () => {
    const startNew = async () => {
      resetForm();
      const refundNo = await fetchDocNoByPurpose('deposit_refund', [], branchCode);
      if (!refundNo) return;
      setFormData((prev: any) => ({ ...prev, refund_no: refundNo }));
      setActiveTab('document_details');
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
        .then((r) => {
          if (r.isConfirmed) {
            resetForm();
            setActiveTab('document_details');
          }
        });
      return;
    }

    startNew();
  };

  const handleSave = async () => {
    if (!formData.booking_code) {
      Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุเลขที่ใบจอง');
      return;
    }
    
    const { showSalesConfirmAlert } = await import('@/utils/alerts/salesConfirmAlert');

    const headerFields = [
      { label: 'อ้างอิงเลขที่จอง', value: formData.booking_code || '-' },
      { label: 'วันที่ขอคืนเงิน', value: formData.refund_date || '-' },
      { label: 'ชื่อลูกค้า', value: formData.customer_name || '-' },
      { label: 'ช่องทางการคืนเงิน', value: formData.refund_method_details || formData.refund_method_code || '-' },
      { label: 'เหตุผลการขอคืน', value: formData.credit_note_details || formData.credit_note_reason_code || '-' }
    ];

    const summaryItems = [
      { label: 'ยอดเงินมัดจำเดิม', value: Number(formData.original_deposit_amount || 0) },
      { label: 'ยอดส่วนต่างที่หัก', value: Number(formData.difference_amount || 0) },
      { label: 'ยอดเงินที่คืนสุทธิ', value: Number(formData.refund_amount || 0), isTotal: true, colorClass: 'text-amber-600' }
    ];

    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกขอคืนเงินมัดจำ',
      headerTitle: 'ข้อมูลการคืนเงิน',
      headerFields,
      summaryItems,
      note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลลูกค้าและยอดเงินคืนก่อนยืนยันบันทึก'
    });

    if (result.isConfirmed) {
      Alert.success('สำเร็จ', 'บันทึกคืนเงินมัดจำเรียบร้อยแล้ว');
      resetForm();
      navigate('/sales/booking/history');
    }
  };

  return {
    formData,
    setFormData,
    handleChange,
    editingId,
    isTransactionActive,
    setIsTransactionActive,
    activeTab,
    setActiveTab,
    resetForm,
    handleNew,
    handleSave,
    drafts: draftStorage.drafts,
    saveDraft,
    loadDraft,
    deleteDraft: draftStorage.deleteDraft,
  };
}
