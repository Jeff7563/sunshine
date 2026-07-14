import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductModel } from './queries';
import type { PdProductModelRecord, PdProductModelUpsertPayload } from './types';
import type { ModelFormData } from './uiTypes';
import type { PdProductBrandRecord } from '@/regionAPI/pd/pd_product_brand/types';

const modelFormSchema = z.object({
  model_name: requiredText('กรุณากรอกชื่อรุ่นหลักและเลือกยี่ห้อสินค้า'),
  brand_id: z.number().min(1, 'กรุณากรอกชื่อรุ่นหลักและเลือกยี่ห้อสินค้า'),
});

export const MODEL_INITIAL_FORM: ModelFormData = {
  product_type_id: null,
  model_name: '',
  secondary_model_name: '',
  brand_id: 0,
  remark: '',
  model_year: new Date().getFullYear(),
  is_active: true,
};

const toApiPayload = (form: ModelFormData): PdProductModelUpsertPayload => ({
  brand_id: Number(form.brand_id),
  model_name: form.model_name,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

export function useProductModelPage(brandRows: PdProductBrandRecord[] = []) {
  const { data, loading, error, createModel, updateModel, deleteModel, refetch } =
    usePdProductModel();

  const crud = useSetupCrud<PdProductModelRecord, ModelFormData>({
    initialData: data,
    initialForm: MODEL_INITIAL_FORM,
    idField: 'id',
    searchFields: ['id', 'name', 'remark'],
    toFormData: (item) => {
      const anyItem = item as PdProductModelRecord & {
        brand_id?: number;
        secondary_model_name?: string;
        model_year?: number;
      };
      const modelBrand = brandRows.find((b) => b.id === anyItem.brand_id);
      return {
        product_type_id: modelBrand?.product_type_id ?? null,
        model_name: anyItem.name ?? '',
        secondary_model_name: anyItem.secondary_model_name ?? '',
        brand_id: anyItem.brand_id ?? 0,
        remark: anyItem.remark ?? '',
        model_year: anyItem.model_year ?? new Date().getFullYear(),
        is_active: anyItem.is_active ?? true,
      };
    },
    toItem: (form, id) => ({
      id,
      name: form.model_name,
      remark: form.remark,
      is_active: form.is_active,
      brand_id: form.brand_id,
    } as PdProductModelRecord),
    validate: (form) => getFirstValidationError(modelFormSchema, form),
    entityLabel: 'ข้อมูลรุ่นสินค้า',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้านี้?',
    onSave: async (form, id) => {
      const payload = toApiPayload(form);
      if (id !== null) {
        await updateModel(id, payload);
      } else {
        await createModel(payload);
      }
      await refetch();
    },
    onDelete: async (id) => {
      await deleteModel(id);
      await refetch();
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  return { ...crud, loading, error, refetch };
}
