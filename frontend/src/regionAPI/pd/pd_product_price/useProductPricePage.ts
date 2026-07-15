import { useEffect, useMemo, useState } from 'react';
import { Alert } from '@/utils/alerts/sweetalert';
import { filterItems } from '@/utils/core/filterUtils';
import { usePdProductPrice } from './queries';
import {
  calcFinanceDerived,
  type InstallmentCalculatorApplyPayload,
} from './financeCalc';
import type {
  PdProductPriceApprovalStatus,
  PdProductPriceCashSection,
  PdProductPriceFinanceSection,
  PdProductPriceFormData,
  PdProductPriceInsuranceSection,
  PdProductPriceRecord,
  PdProductPriceTableRow,
  PdProductPriceUpsertPayload,
} from './types';

export const INITIAL_CASH_SECTION: PdProductPriceCashSection = {
  product_type_id: null,
  brand_id: null,
  model_id: null,
  design_style_id: null,
  cash_price: null,
  remark: '',
};

export const INITIAL_FINANCE_SECTION: PdProductPriceFinanceSection = {
  product_type_id: null,
  brand_id: null,
  model_id: null,
  design_style_id: null,
  finance_amount: null,
  down_payment: null,
  down_percent: null,
  finance_after_down: null,
  interest_rate: null,
  installment_count: null,
  installment_amount: null,
  theft_insurance: null,
};

export const INITIAL_INSURANCE_SECTION: PdProductPriceInsuranceSection = {
  registration_payer: '',
  registration_fee: null,
  theft_pa_1y: null,
};

export const INITIAL_PRICE_FORM: PdProductPriceFormData = {
  price_id: 0,
  is_active: true,
  approval_status: 'draft',
  cash: { ...INITIAL_CASH_SECTION },
  finance: { ...INITIAL_FINANCE_SECTION },
  insurance: { ...INITIAL_INSURANCE_SECTION },
};

export const VAT_RATE = 0.07;

export const mapRecordToForm = (record: PdProductPriceRecord): PdProductPriceFormData => ({
  price_id: record.price_id,
  is_active: record.is_active,
  approval_status: record.approval_status ?? 'draft',
  cash: record.cash
    ? {
        ...record.cash,
        product_type_id:
          record.cash.product_type_id ?? record.product_type_id ?? null,
      }
    : {
        product_type_id: record.product_type_id,
        brand_id: record.brand_id,
        model_id: record.model_id,
        design_style_id: record.design_style_id,
        cash_price: record.retail_price_inc_vat,
        remark: record.remark,
      },
  finance: record.finance
    ? {
        ...record.finance,
        product_type_id:
          record.finance.product_type_id ?? record.product_type_id ?? null,
      }
    : {
        ...INITIAL_FINANCE_SECTION,
        product_type_id: record.product_type_id,
        brand_id: record.brand_id,
        model_id: record.model_id,
        design_style_id: record.design_style_id,
      },
  insurance: record.insurance ?? { ...INITIAL_INSURANCE_SECTION },
});

export const mapFormToUpsertPayload = (
  form: PdProductPriceFormData,
  approvalStatus: PdProductPriceApprovalStatus,
): PdProductPriceUpsertPayload => ({
  product_type_id: form.cash.product_type_id ?? form.finance.product_type_id,
  brand_id: form.cash.brand_id ?? form.finance.brand_id,
  model_id: form.cash.model_id ?? form.finance.model_id,
  design_style_id: form.cash.design_style_id ?? form.finance.design_style_id,
  retail_price_inc_vat: form.cash.cash_price ?? 0,
  remark: form.cash.remark,
  is_active: form.is_active ?? true,
  approval_status: approvalStatus,
  cash: form.cash,
  finance: form.finance,
  insurance: form.insurance,
});

/** @deprecated use mapFormToUpsertPayload */
export const mapRecordToUpsertPayload = (
  record: PdProductPriceRecord,
  approvalStatus: PdProductPriceApprovalStatus,
): PdProductPriceUpsertPayload =>
  mapFormToUpsertPayload(mapRecordToForm(record), approvalStatus);

const isInvalidId = (val: number | null) => val == null || val === 0;

export function useProductPricePage() {
  const { data: apiData, loading, createPrice, updatePrice } = usePdProductPrice();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<PdProductPriceFormData>(INITIAL_PRICE_FORM);
  const [currentPage, setCurrentPage] = useState(1);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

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
    setFormData({
      ...INITIAL_PRICE_FORM,
      cash: { ...INITIAL_CASH_SECTION },
      finance: { ...INITIAL_FINANCE_SECTION },
      insurance: { ...INITIAL_INSURANCE_SECTION },
    });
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
    setFormData(mapRecordToForm(item));
    setEditingId(item.price_id);
    document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const validateForApproval = () => {
    const { cash, finance, insurance } = formData;

    if (
      isInvalidId(cash.product_type_id) ||
      isInvalidId(cash.brand_id) ||
      isInvalidId(cash.model_id) ||
      cash.cash_price == null ||
      cash.cash_price <= 0
    ) {
      return 'กรุณากรอกข้อมูลเงินสดให้ครบถ้วน (ประเภทรถ, ยี่ห้อ, รุ่น, ราคาสด)';
    }

    if (
      isInvalidId(finance.product_type_id) ||
      isInvalidId(finance.brand_id) ||
      isInvalidId(finance.model_id) ||
      finance.finance_amount == null ||
      finance.finance_amount <= 0 ||
      finance.installment_count == null ||
      finance.installment_count <= 0
    ) {
      return 'กรุณากรอกข้อมูลเงินผ่อนให้ครบถ้วน (ประเภทรถ, ยี่ห้อ, รุ่น, ยอดจัด, จำนวนงวด)';
    }

    if (!insurance.registration_payer) {
      return 'กรุณาเลือกค่าทะเบียนในส่วนประกัน';
    }
    if (
      insurance.registration_payer === 'shop' &&
      (insurance.registration_fee == null || insurance.registration_fee <= 0)
    ) {
      return 'กรุณากรอกราคาค่าทะเบียนเมื่อเลือกร้านออกให้';
    }

    return null;
  };

  const updateField = <K extends keyof PdProductPriceFormData>(
    field: K,
    value: PdProductPriceFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (submitError) setSubmitError(null);
  };

  const updateCashField = <K extends keyof PdProductPriceCashSection>(
    field: K,
    value: PdProductPriceCashSection[K],
  ) => {
    setFormData((prev) => ({
      ...prev,
      cash: { ...prev.cash, [field]: value },
    }));
    if (submitError) setSubmitError(null);
  };

  const updateFinanceField = <K extends keyof PdProductPriceFinanceSection>(
    field: K,
    value: PdProductPriceFinanceSection[K],
  ) => {
    setFormData((prev) => {
      const next = { ...prev.finance, [field]: value };
      const derivedFields: (keyof PdProductPriceFinanceSection)[] = [
        'finance_amount',
        'down_percent',
        'interest_rate',
        'installment_count',
      ];
      if (derivedFields.includes(field)) {
        return { ...prev, finance: calcFinanceDerived(next) };
      }
      return { ...prev, finance: next };
    });
    if (submitError) setSubmitError(null);
  };

  const applyFinanceFromCalculator = (data: InstallmentCalculatorApplyPayload) => {
    setFormData((prev) => ({
      ...prev,
      cash: {
        ...prev.cash,
        product_type_id: data.product_type_id,
        brand_id: data.brand_id,
        model_id: data.model_id,
        design_style_id: data.design_style_id,
        cash_price: data.cash_price,
        remark: data.remark,
      },
      finance: {
        ...prev.finance,
        product_type_id: data.product_type_id,
        brand_id: data.brand_id,
        model_id: data.model_id,
        design_style_id: data.design_style_id,
        finance_amount: data.finance_amount,
        down_percent: data.down_percent,
        down_payment: data.down_payment,
        finance_after_down: data.finance_after_down,
        interest_rate: data.interest_rate,
        installment_count: data.installment_count,
        installment_amount: data.installment_amount,
      },
    }));
    if (submitError) setSubmitError(null);
  };

  const updateInsuranceField = <K extends keyof PdProductPriceInsuranceSection>(
    field: K,
    value: PdProductPriceInsuranceSection[K],
  ) => {
    setFormData((prev) => ({
      ...prev,
      insurance: { ...prev.insurance, [field]: value },
    }));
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
      const payload = mapFormToUpsertPayload(formData, mode);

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
    updateCashField,
    updateFinanceField,
    applyFinanceFromCalculator,
    updateInsuranceField,
    currentPage,
    setCurrentPage,
    submitError,
    isSaving,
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
    mapFormToUpsertPayload,
    mapRecordToForm,
  };
}
