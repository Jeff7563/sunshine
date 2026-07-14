import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductSize } from './queries';
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from './types';

export interface SizeFormData {
  size_cc: string;
  remark: string;
  is_active: boolean;
}

export interface SizeItem {
  id: number;
  size_id: number;
  size_cc: string;
  remark?: string;
  is_active?: boolean;
}

const productSizeFormSchema = z.object({
  size_cc: requiredText('กรุณากรอกขนาดกระบอกสูบ (ซีซี)'),
});

const INITIAL_FORM: SizeFormData = {
  size_cc: '',
  remark: '',
  is_active: true,
};

const mapToSizeItem = (item: PdProductSizeRecord): SizeItem => ({
  id: item.id,
  size_id: item.id,
  size_cc: item.name,
  remark: item.remark,
  is_active: item.is_active,
});

const mapToApiPayload = (form: SizeFormData): PdProductSizeUpsertPayload => ({
  name: form.size_cc,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

export function useProductSizePage() {
  const { data, loading, createSize, updateSize, deleteSize } = usePdProductSize();
  const items = useMemo(() => data.map(mapToSizeItem), [data]);

  const crud = useSetupCrud<SizeItem, SizeFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['size_id', 'size_cc', 'remark'],
    toFormData: (item) => ({
      size_cc: item.size_cc,
      remark: item.remark ?? '',
      is_active: item.is_active !== false,
    }),
    toItem: (form, id) => ({
      id,
      size_id: id,
      size_cc: form.size_cc,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productSizeFormSchema, form),
    entityLabel: 'ขนาดกระบอกสูบ',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบขนาดกระบอกสูบนี้?',
    onSave: async (form, id) => {
      const payload = mapToApiPayload(form);
      if (id !== null) {
        await updateSize(id, payload);
      } else {
        await createSize(payload);
      }
    },
    onDelete: async (id) => {
      await deleteSize(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
