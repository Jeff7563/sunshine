import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductDesignStyle } from './queries';
import type { PdProductDesignStyleUpsertPayload } from './types';

export interface StyleItem {
  id: number;
  design_id: number;
  name: string;
  remark?: string;
  is_active?: boolean;
}

export interface StyleFormData {
  name: string;
  remark: string;
  is_active: boolean;
}

const productStyleFormSchema = z.object({
  name: requiredText('กรุณากรอกชื่อแบบสินค้า'),
});

const INITIAL_FORM: StyleFormData = {
  name: '',
  remark: '',
  is_active: true,
};

const mapToStyleItem = (item: {
  id: number;
  name: string;
  remark?: string;
  is_active?: boolean;
}): StyleItem => ({
  id: item.id,
  design_id: item.id,
  name: item.name,
  remark: item.remark,
  is_active: item.is_active,
});

const mapToApiPayload = (form: StyleFormData): PdProductDesignStyleUpsertPayload => ({
  name: form.name,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

export function useProductStylePage() {
  const { data, loading, createDesignStyle, updateDesignStyle, deleteDesignStyle } =
    usePdProductDesignStyle();
  const items = useMemo(() => data.map(mapToStyleItem), [data]);

  const crud = useSetupCrud<StyleItem, StyleFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['design_id', 'name', 'remark'],
    toFormData: (item) => ({
      name: item.name,
      remark: item.remark ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      design_id: id,
      name: form.name,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productStyleFormSchema, form),
    entityLabel: 'แบบสินค้า',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบแบบสินค้านี้?',
    onSave: async (form, id) => {
      const payload = mapToApiPayload(form);
      if (id !== null) {
        await updateDesignStyle(id, payload);
      } else {
        await createDesignStyle(payload);
      }
    },
    onDelete: async (id) => {
      await deleteDesignStyle(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
