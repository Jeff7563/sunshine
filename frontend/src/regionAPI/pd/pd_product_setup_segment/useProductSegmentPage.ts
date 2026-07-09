import { ProductSetupSegmentRecord } from '@/regionAPI/pd/pd_product_setup_segment/types';
import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductSegment } from './hook';
import type { PdProductsegmentRecord, PdProductSegmentUpsertPayload } from './types';

const productSegmentFormSchema = z.object({
  code: requiredText('รหัสและชื่อระบบเกียร์จำเป็นต้องกรอก'),
  name: requiredText('รหัสและชื่อระบบเกียร์จำเป็นต้องกรอก'),
});

const INITIAL_FORM: PdProductSegmentUpsertPayload = {
  code: '',
  name: '',
  is_active: true,
};

export function useProductSegmentPage() {
  const { data, loading, error, createSegment, updateSegment, deleteSegment } =
    usePdProductSegment();

  const crud = useSetupCrud<ProductSetupSegmentRecord, PdProductSegmentUpsertPayload>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      code: form.code.trim(),
      name: form.name.trim(),
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productSegmentFormSchema, form),
    entityLabel: 'ข้อมูล',
    onSave: async (form, id) => {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        is_active: form.is_active,
      };
      if (id !== null) {
        await updateSegment(id, payload);
      } else {
        await createSegment(payload);
      }
    },
    onDelete: async (id) => {
      await deleteSegment(id);
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  return { ...crud, loading, error };
}
