import { useEffect, useMemo, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { filterItems } from '@/utils/core/filterUtils';
import { usePdProductPrice } from './hook';
import type {
  PdProductPriceApprovalStatus,
  PdProductPriceRecord,
  PdProductPriceTableRow,
  PdProductPriceUpsertPayload,
} from './types';

export const INITIAL_PRICE_FORM: PdProductPriceRecord = {
  price_id: 0,
  brand_id: null,
  model_id: null,
  design_style_id: null,
  color_id: [],
  size_id: null,
  cost_price_ex_vat: null,
  retail_price_inc_vat: null,
  remark: '',
  is_active: true,
  product_type_id: null,
  condition_id: null,
  grade_id: null,
  approval_status: 'draft',
};

export const VAT_RATE = 0.07;

export const mapRecordToUpsertPayload = (
  record: PdProductPriceRecord,
  approvalStatus: PdProductPriceApprovalStatus,
): PdProductPriceUpsertPayload => ({
  product_type_id: record.product_type_id ?? 1,
  condition_id: record.condition_id,
  brand_id: record.brand_id,
  model_id: record.model_id,
  design_style_id: record.design_style_id,
  color_id: record.color_id,
  size_id: record.size_id,
  grade_id: record.grade_id,
  cost_price_ex_vat: record.cost_price_ex_vat ?? 0,
  retail_price_inc_vat: record.retail_price_inc_vat ?? 0,
  remark: record.remark,
  is_active: record.is_active ?? true,
  approval_status: approvalStatus,
});

export function useProductPricePage() {
  const { data: apiData, loading, createPrice, updatePrice } = usePdProductPrice();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<PdProductPriceRecord>(INITIAL_PRICE_FORM);
  const [currentPage, setCurrentPage] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const costIncludeVat = useMemo(() => {
    if (formData.cost_price_ex_vat == null || formData.cost_price_ex_vat <= 0) return null;
    return formData.cost_price_ex_vat * (1 + VAT_RATE);
  }, [formData.cost_price_ex_vat]);

  const saleExcludeVat = useMemo(() => {
    if (formData.retail_price_inc_vat == null || formData.retail_price_inc_vat <= 0) {
      return null;
    }
    return formData.retail_price_inc_vat / (1 + VAT_RATE);
  }, [formData.retail_price_inc_vat]);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items: apiData,
        searchTerm,
        searchFields: ['price_id', 'remark'],
      }),
    [apiData, searchTerm],
  );

  const tableItems = useMemo<PdProductPriceTableRow[]>(
    () => filteredItems.map((item) => ({ ...item, id: item.price_id })),
    [filteredItems],
  );

  const pageSize = 10;
  const totalItems = filteredItems.length;
  const startIndex = (currentPage - 1) * pageSize;
  const pagedItems = tableItems.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const resetForm = () => {
    setFormData(INITIAL_PRICE_FORM);
    setEditingId(null);
    setSubmitError(null);
  };

  const handleEdit = (item: PdProductPriceRecord) => {
    if (item.approval_status === 'pending') {
      void Alert.info(
        'ไม่สามารถแก้ไขได้',
        'รายการนี้อยู่ระหว่างรออนุมัติจาก CEO กรุณารอผลอนุมัติก่อน',
      );
      return;
    }
    if (item.approval_status === 'approved') {
      void Alert.info('ไม่สามารถแก้ไขได้', 'รายการนี้ได้รับการอนุมัติแล้ว');
      return;
    }
    setFormData({
      ...item,
      approval_status: item.approval_status ?? 'draft',
    });
    setEditingId(item.price_id);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const validateForApproval = () => {
    const isInvalidId = (val: number | null) => val == null || val === 0;
    if (
      isInvalidId(formData.brand_id) ||
      isInvalidId(formData.model_id) ||
      formData.color_id.length === 0 ||
      formData.cost_price_ex_vat == null ||
      formData.cost_price_ex_vat <= 0 ||
      formData.retail_price_inc_vat == null ||
      formData.retail_price_inc_vat <= 0
    ) {
      return 'กรุณากรอกข้อมูลให้ครบถ้วน (ยี่ห้อ, รุ่น, สี, ราคาทุน, ราคาขาย)';
    }
    return null;
  };

  const updateField = <K extends keyof PdProductPriceRecord>(
    field: K,
    value: PdProductPriceRecord[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (submitError) setSubmitError(null);
  };

  const handleSave = async (mode: PdProductPriceApprovalStatus) => {
    const isDraft = mode === 'draft';

    if (!isDraft) {
      const errorMsg = validateForApproval();
      if (errorMsg) {
        setSubmitError(errorMsg);
        await Alert.warning('ข้อมูลไม่ครบถ้วน', errorMsg);
        return;
      }
    }

    setIsSaving(true);
    try {
      const payload = mapRecordToUpsertPayload(
        editingId !== null
          ? { ...formData, color_id: formData.color_id.slice(0, 1) }
          : formData,
        mode,
      );

      if (editingId !== null) {
        await updatePrice(editingId, payload);
        await Alert.success(
          isDraft ? 'บันทึกฉบับร่างสำเร็จ' : 'ส่งขออนุมัติสำเร็จ',
          isDraft
            ? 'ข้อมูลถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้'
            : 'ข้อมูลถูกส่งไปรออนุมัติจาก CEO แล้ว',
        );
      } else {
        await createPrice(payload);
        await Alert.success(
          isDraft ? 'บันทึกฉบับร่างสำเร็จ' : 'บันทึกและส่งขออนุมัติสำเร็จ',
          isDraft
            ? 'ข้อมูลถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้'
            : 'ข้อมูลถูกส่งไปรออนุมัติจาก CEO แล้ว',
        );
      }
      resetForm();
      setCurrentPage(1);
    } catch (err) {
      console.error('Error saving price:', err);
      setSubmitError('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      await Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setIsSaving(false);
    }
  };

  return {
    apiData,
    loading,
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    setFormData,
    updateField,
    currentPage,
    setCurrentPage,
    submitError,
    isSaving,
    costIncludeVat,
    saleExcludeVat,
    filteredItems,
    tableItems,
    pagedItems,
    totalItems,
    pageSize,
    resetForm,
    handleEdit,
    handleSaveDraft: () => handleSave('draft'),
    handleSubmitForApproval: () => handleSave('pending'),
    validateForApproval,
    createPrice,
  };
}
