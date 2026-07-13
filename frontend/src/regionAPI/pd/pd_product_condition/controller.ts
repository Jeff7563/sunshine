import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductCondition } from './queries';
import type { PdProductConditionUpsertPayload } from './types';

export interface ConditionItem {
  id: number;
  cond_id: number;
  cond_name: string;
  remark?: string;
  is_active?: boolean;
}

export interface ConditionFormData {
  cond_name: string;
  remark: string;
  is_active: boolean;
}

const productConditionFormSchema = z.object({
  cond_name: requiredText('กรุณากรอกชื่อสภาพรถ'),
});

const INITIAL_FORM: ConditionFormData = {
  cond_name: '',
  remark: '',
  is_active: true,
};

const mapToConditionItem = (item: {
  id: number;
  name: string;
  remark?: string;
  is_active?: boolean;
}): ConditionItem => ({
  id: item.id,
  cond_id: item.id,
  cond_name: item.name,
  remark: item.remark,
  is_active: item.is_active,
});

const mapToApiPayload = (form: ConditionFormData): PdProductConditionUpsertPayload => ({
  name: form.cond_name,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

export function useProductConditionPage() {
  const { data, loading, createCondition, updateCondition, deleteCondition } =
    usePdProductCondition();
  const items = useMemo(() => data.map(mapToConditionItem), [data]);

  const crud = useSetupCrud<ConditionItem, ConditionFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['cond_id', 'cond_name', 'remark'],
    toFormData: (item) => ({
      cond_name: item.cond_name,
      remark: item.remark ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      cond_id: id,
      cond_name: form.cond_name,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(productConditionFormSchema, form),
    entityLabel: 'สภาพ',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบสภาพรถนี้?',
    onSave: async (form, id) => {
      const payload = mapToApiPayload(form);
      if (id !== null) {
        await updateCondition(id, payload);
      } else {
        await createCondition(payload);
      }
    },
    onDelete: async (id) => {
      await deleteCondition(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
