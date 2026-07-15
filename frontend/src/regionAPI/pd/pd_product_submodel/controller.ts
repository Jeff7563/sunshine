import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductType } from '@/regionAPI/pd/pd_product_type/queries';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductSubmodel } from './queries';
import type { PdProductSubmodelRecord } from './types';

export interface PdProductSubmodelFormData {
  product_type_id: number | null;
  brand_id: number | null;
  submodel_name: string;
  model_id: number;
  remark: string;
  is_active: boolean;
}

const submodelFormSchema = z.object({
  submodel_name: requiredText('กรุณากรอกชื่อรุ่นย่อย และเลือกรุ่นหลัก'),
  model_id: z.number().min(1, 'กรุณากรอกชื่อรุ่นย่อย และเลือกรุ่นหลัก'),
});

export const INITIAL_SUB_MODEL_FORM: PdProductSubmodelFormData = {
  product_type_id: null,
  brand_id: null,
  submodel_name: '',
  model_id: 0,
  remark: '',
  is_active: true,
};

export function useProductSubmodelPage() {
  const { data: typeRows = [] } = usePdProductType();
  const { data: brandRows = [] } = usePdProductBrand();
  const { data: submodelData = [], createSubmodel, updateSubmodel, deleteSubmodel } =
    usePdProductSubmodel();

  const crud = useSetupCrud<PdProductSubmodelRecord, PdProductSubmodelFormData>({
    initialData: submodelData,
    initialForm: INITIAL_SUB_MODEL_FORM,
    idField: 'id',
    searchFields: ['id', 'name', 'model_id', 'remark'],
    toFormData: (item) => ({
      product_type_id: null,
      brand_id: null,
      submodel_name: item.name,
      model_id: item.model_id,
      remark: item.remark ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      name: form.submodel_name,
      model_id: form.model_id,
      model_name: undefined,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(submodelFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้าย่อยนี้?',
    entityLabel: 'รุ่นสินค้าย่อย',
    onSave: async (form, id) => {
      const payload = {
        model_id: form.model_id,
        submodel_name: form.submodel_name,
        remark: form.remark,
        is_active: form.is_active,
      };
      if (id) {
        await updateSubmodel(id, payload);
      } else {
        await createSubmodel(payload);
      }
    },
    onDelete: async (id) => {
      await deleteSubmodel(id);
    },
  });

  const { data: brandFilteredModels = [] } = usePdProductModel(crud.formData.brand_id ?? undefined);
  const { data: allModels = [] } = usePdProductModel();

  useEffect(() => {
    crud.setItems(submodelData);
  }, [submodelData, crud.setItems]);

  const productTypeOptions = useMemo(
    () => typeRows.filter((t) => t.is_active !== false).map((t) => ({ value: t.pd_product_type_id, label: t.pd_product_type_name })),
    [typeRows],
  );

  const brandOptions = useMemo(() => {
    let filteredBrands = brandRows.filter((b) => b.is_active !== false);
    if (crud.formData.product_type_id) {
      filteredBrands = filteredBrands.filter((b) => b.product_type_id === crud.formData.product_type_id);
    }
    return filteredBrands.map((b) => ({ value: b.id, label: b.name }));
  }, [brandRows, crud.formData.product_type_id]);

  const modelOptions = useMemo(() => {
    const source = crud.formData.brand_id ? brandFilteredModels : allModels;
    return source
      .filter((m) => m.is_active !== false)
      .map((m) => ({ value: m.id, label: m.name }));
  }, [brandFilteredModels, allModels, crud.formData.brand_id]);

  const getModelDisplay = (modelId: number) => {
    if (!modelId) return '';
    const selected = allModels.find((item) => item.id === modelId);
    return selected ? `${selected.id} - ${selected.name}` : String(modelId);
  };

  return {
    ...crud,
    typeRows,
    brandRows,
    modelRows: allModels,
    productTypeOptions,
    brandOptions,
    modelOptions,
    getModelDisplay,
  };
}
