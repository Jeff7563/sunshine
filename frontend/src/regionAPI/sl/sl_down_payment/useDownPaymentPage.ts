import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError } from '@/utils/schemas';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model';
import { useSlDownPayment } from './hook';
import type {
  DownPaymentItem,
  DownPaymentFormData,
  DownPaymentSetupCategory,
} from './uiTypes';

export const CONDITION_OPTIONS = [
  { label: 'รถมือหนึ่ง', value: 'brand_new' as const },
  { label: 'รถมือสอง', value: 'used' as const },
];

export const SETUP_CATEGORY_OPTIONS = [
  { label: 'ประเภทจัดงาน', value: 'event' as const },
  { label: 'โปรโมชัน', value: 'promotion' as const },
];

export const getConditionDisplay = (conditionType: string) => {
  const option = CONDITION_OPTIONS.find((opt) => opt.value === conditionType);
  return option?.label || '-';
};

export const getSetupCategoryDisplay = (setupCategory: string) => {
  const option = SETUP_CATEGORY_OPTIONS.find((opt) => opt.value === setupCategory);
  return option?.label || '-';
};

const downPaymentFormSchema = z.object({
  brand_id: z.number().min(1, 'กรุณากรอกยี่ห้อรถ, รุ่นรถ และราคาเริ่มต้นของการดาวน์'),
  model_id: z.number().min(1, 'กรุณากรอกยี่ห้อรถ, รุ่นรถ และราคาเริ่มต้นของการดาวน์'),
  min_down_payment: z.union([z.number(), z.string()]).refine((val) => {
    const amount = Number(val);
    return val !== '' && !Number.isNaN(amount) && amount > 0;
  }, 'ราคาเริ่มต้นของการดาวน์ต้องมากกว่า 0'),
});

const INITIAL_FORM: DownPaymentFormData = {
  brand_id: 0,
  model_id: 0,
  min_down_payment: '',
  setup_category: 'event',
  condition_type: 'brand_new',
  remark: '',
  is_active: true,
};

export function useDownPaymentPage() {
  const { data: brandData = [] } = usePdProductBrand();
  const { data: allModels = [] } = usePdProductModel();
  const { data, loading, createData, updateData, deleteData } = useSlDownPayment();

  const crud = useSetupCrud<DownPaymentItem, DownPaymentFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    idField: 'down_payment_id',
    searchFields: [
      'down_payment_id',
      'brand_id',
      'model_name',
      'min_down_payment',
      'setup_category',
      'condition_type',
      'remark',
    ],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      min_down_payment: item.min_down_payment,
      setup_category: item.setup_category || 'event',
      condition_type: item.condition_type || 'brand_new',
      remark: item.remark ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      down_payment_id: id,
      brand_id: form.brand_id,
      brand_name: brandData.find((b) => b.id === form.brand_id)?.name,
      model_id: form.model_id,
      model_name: allModels.find((m) => m.id === form.model_id)?.name,
      min_down_payment: form.min_down_payment === '' ? 0 : form.min_down_payment,
      setup_category: form.setup_category,
      setup_category_th: getSetupCategoryDisplay(form.setup_category),
      condition_type: form.condition_type,
      condition_type_th: getConditionDisplay(form.condition_type),
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(downPaymentFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบการตั้งค่าเงินดาวน์นี้?',
    entityLabel: 'การตั้งค่าเงินดาวน์',
    onSave: async (form, id) => {
      const payload = {
        brand_id: form.brand_id,
        model_id: form.model_id,
        min_down_payment: Number(form.min_down_payment),
        setup_category: form.setup_category,
        condition_type: form.condition_type,
        remark: form.remark,
        is_active: form.is_active,
      };
      if (id !== null) {
        await updateData(id, payload);
      } else {
        await createData(payload);
      }
    },
    onDelete: async (id) => {
      await deleteData(id);
    },
  });

  const { data: brandModels = [] } = usePdProductModel(crud.formData.brand_id || undefined);

  const brandOptions = useMemo(
    () =>
      brandData
        .filter((b) => b.is_active !== false)
        .map((b) => ({ value: b.id, label: b.name })),
    [brandData],
  );

  const modelOptions = useMemo(
    () =>
      brandModels
        .filter((m) => m.is_active !== false)
        .map((m) => ({ value: m.id, label: m.name })),
    [brandModels],
  );

  const getBrandDisplay = (brandId: number) => {
    if (!brandId) return '';
    const selected = brandData.find((item) => item.id === brandId);
    return selected ? selected.name : String(brandId);
  };

  const getModelDisplay = (modelId: number) => {
    if (!modelId) return '';
    const selected = allModels.find((item) => item.id === modelId);
    return selected ? selected.name : String(modelId);
  };

  useEffect(() => {
    if (data) {
      crud.setItems(
        data.map((d) => ({
          id: d.id,
          down_payment_id: d.id,
          pd_product_brand_id: d.pd_product_brand_id,
          brand_name: brandData.find((b) => b.id === d.pd_product_brand_id)?.name,
          pd_product_model_id: d.pd_product_model_id,
          model_name: allModels.find((m) => m.id === d.pd_product_model_id)?.name,
          min_down_payment: d.min_down_payment,
          condition_type: (d.condition_type as DownPaymentSetupCategory) || 'event',
          setup_category_th: getSetupCategoryDisplay(d.condition_type || 'event'),
          condition_type: d.condition_type as DownPaymentFormData['condition_type'],
          condition_type_th: getConditionDisplay(d.condition_type),
          remark: d.remark,
          is_active: d.is_active,
          isActive: d.is_active,
        })),
      );
    }
  }, [data, brandData, allModels, crud.setItems]);

  return {
    ...crud,
    loading,
    brandData,
    allModels,
    brandOptions,
    modelOptions,
    getBrandDisplay,
    getModelDisplay,
    CONDITION_OPTIONS,
    SETUP_CATEGORY_OPTIONS,
  };
}
