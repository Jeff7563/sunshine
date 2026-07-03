import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductColor } from './hook';
import type { PdProductColorRecord, PdProductColorUpsertPayload } from './types';

export interface ColorFormData {
  color_name: string;
  remark: string;
  is_active: boolean;
}

export interface ColorItem {
  id: number;
  color_id: number;
  color_name: string;
  remark?: string;
  is_active?: boolean;
}

const productColorFormSchema = z.object({
  color_name: requiredText('กรุณากรอกชื่อสี'),
});

const INITIAL_FORM: ColorFormData = {
  color_name: '',
  remark: '',
  is_active: true,
};

const mapToColorItem = (item: PdProductColorRecord): ColorItem => ({
  id: item.id,
  color_id: item.id,
  color_name: item.name,
  remark: item.remark,
  is_active: item.is_active,
});

const mapToApiPayload = (form: ColorFormData): PdProductColorUpsertPayload => ({
  name: form.color_name,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

export function useProductColorPage() {
  const { data, loading, createColor, updateColor, deleteColor } = usePdProductColor();
  const items = useMemo(() => data.map(mapToColorItem), [data]);

  const crud = useSetupCrud<ColorItem, ColorFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['color_id', 'color_name', 'remark'],
    toFormData: (item) => ({
      color_name: item.color_name,
      remark: item.remark ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      color_id: id,
      color_name: form.color_name,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productColorFormSchema, form),
    entityLabel: 'สี',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสีนี้?',
    onSave: async (form, id) => {
      const payload = mapToApiPayload(form);
      if (id !== null) {
        await updateColor(id, payload);
      } else {
        await createColor(payload);
      }
    },
    onDelete: async (id) => {
      await deleteColor(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
