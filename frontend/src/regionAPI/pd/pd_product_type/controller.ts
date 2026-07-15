import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductType } from './queries';
import type { PdProductTypeRecord, PdProductTypeUpsertPayload } from './types';

export interface ProductTypeItem extends PdProductTypeRecord {
  id: number;
}

const productTypeFormSchema = z.object({
  code: requiredText('กรุณากรอกรหัสประเภทสินค้า'),
  name: requiredText('กรุณากรอกชื่อประเภทสินค้า'),
});

const INITIAL_FORM: PdProductTypeUpsertPayload = {
  code: '',
  name: '',
  remark: '',
  is_active: true,
};

const toProductTypeItem = (row: PdProductTypeRecord): ProductTypeItem => ({
  ...row,
  id: row.category_id,
});

export function useProductTypePage() {
  const { data, loading, error, createProductType, updateProductType, deleteProductType } =
    usePdProductType();
  const items = useMemo(() => data.map(toProductTypeItem), [data]);

  const crud = useSetupCrud<ProductTypeItem, PdProductTypeUpsertPayload>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'category_id',
    searchFields: ['category_code', 'category_name', 'remark'],
    toFormData: (item) => ({
      code: item.category_code ?? '',
      name: item.category_name,
      remark: item.remark ?? '',
      is_active: item.is_active !== false,
    }),
    toItem: (form, id) => ({
      category_id: id,
      pd_product_type_id: id,
      category_code: form.code,
      pd_product_type_code: form.code,
      category_name: form.name,
      pd_product_type_name: form.name,
      remark: form.remark,
      is_active: form.is_active ?? true,
      id,
    }),
    validate: (form) => getFirstValidationError(productTypeFormSchema, form),
    entityLabel: 'ประเภทสินค้า',
    onSave: async (form, id) => {
      if (id !== null) {
        await updateProductType(id, form);
      } else {
        await createProductType(form);
      }
    },
    onDelete: async (id) => {
      await deleteProductType(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading, error };
}
