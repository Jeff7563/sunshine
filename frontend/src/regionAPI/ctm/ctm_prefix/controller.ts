import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useCtmPrefix } from './queries';
import type { CtmPrefixUpsertPayload } from './types';
import type { NamePrefix } from './uiTypes';

const namePrefixFormSchema = z.object({
  name: requiredText('กรุณากรอกคำนำหน้าชื่อ'),
});

const INITIAL_FORM: CtmPrefixUpsertPayload = {
  code: '',
  name: '',
  remark: '',
  is_active: true,
};

export function useNamePrefixPage() {
  const { data, loading, createPrefix, updatePrefix, deletePrefix } = useCtmPrefix();

  const items: NamePrefix[] = useMemo(
    () =>
      data.map((item) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        remark: item.remark ?? null,
        is_active: item.is_active ?? true,
      })),
    [data],
  );

  const crud = useSetupCrud<NamePrefix, CtmPrefixUpsertPayload>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      remark: item.remark ?? '',
      is_active: item.is_active,
    }),
    toItem: (form, id) => ({
      id,
      code: form.code,
      name: form.name,
      remark: form.remark ?? null,
      is_active: form.is_active ?? true,
    }),
    validate: (form) => getFirstValidationError(namePrefixFormSchema, form),
    entityLabel: 'คำนำหน้าชื่อ',
    onSave: async (form, id) => {
      if (id !== null) {
        await updatePrefix(id, form);
      } else {
        await createPrefix(form);
      }
    },
    onDelete: async (id) => {
      await deletePrefix(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
