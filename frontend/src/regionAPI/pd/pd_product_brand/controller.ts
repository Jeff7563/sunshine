import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductBrand } from './queries';
import type {
  PdProductBrandRecord,
  PdProductBrandUpsertPayload,
  PdProductBrandViewModel,
} from './types';

const productBrandFormSchema = z.object({
  name: requiredText('กรุณากรอกชื่อยี่ห้อ'),
});

const INITIAL_FORM: PdProductBrandUpsertPayload = {
  name: '',
  product_type_id: null,
  remark: '',
  is_active: true,
};

const toViewModel = (item: PdProductBrandRecord): PdProductBrandViewModel => ({
  id: item.id,
  brand_id: item.id,
  brand_name: item.name,
  product_type_id: item.product_type_id,
  product_type_name: item.product_type_name,
  remark: item.remark,
  is_active: item.is_active ?? true,
});

export function useProductBrandPage() {
  const { data, loading, createBrand, updateBrand, deleteBrand } = usePdProductBrand();
  const items = useMemo(() => data.map(toViewModel), [data]);

  const crud = useSetupCrud<PdProductBrandViewModel, PdProductBrandUpsertPayload>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['brand_id', 'brand_name', 'product_type_name', 'remark'],
    toFormData: (item) => ({
      name: item.brand_name,
      product_type_id: item.product_type_id ?? null,
      remark: item.remark ?? '',
      is_active: item.is_active,
    }),
    toItem: (form, id) => ({
      id,
      brand_id: id,
      brand_name: form.name,
      product_type_id: form.product_type_id,
      remark: form.remark,
      is_active: form.is_active ?? true,
    }),
    validate: (form) => getFirstValidationError(productBrandFormSchema, form),
    entityLabel: 'ยี่ห้อ',
    onSave: async (form, id) => {
      if (id !== null) {
        await updateBrand(id, form);
      } else {
        await createBrand(form);
      }
    },
    onDelete: async (id) => {
      await deleteBrand(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
