import { vatTypeSchema } from './schemas';
import { useEffect } from 'react';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, } from '@/utils/schemas';
import { useVatTypes } from './queries';
import type { VatTypesRecord, VatTypesUpsertPayload } from './types';

type VatTypeFormState = Required<Pick<VatTypesUpsertPayload, 'code' | 'name'>> & {
  is_active: boolean;
};

const INITIAL_FORM: VatTypeFormState = {
  code: '',
  name: '',
  is_active: true,
};

const toUpsertPayload = (form: VatTypeFormState): VatTypesUpsertPayload => ({
  code: form.code.trim(),
  name: form.name.trim(),
  is_active: form.is_active,
});

export function useVatTypesPage() {
  const { data, loading, error, createVatType, updateVatType, deleteVatType } =
    useVatTypes();

  const crud = useSetupCrud<VatTypesRecord, VatTypeFormState>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['id', 'code', 'name'],
    toFormData: (item) => ({
      code: item.code ?? '',
      name: item.name,
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      code: toUpsertPayload(form).code ?? undefined,
      name: toUpsertPayload(form).name,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(vatTypeSchema, form),
    entityLabel: 'ข้อมูล',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบประเภท VAT นี้?',
    onSave: async (form, id) => {
      const payload = toUpsertPayload(form);
      if (id !== null) {
        await updateVatType(id, payload);
      } else {
        await createVatType(payload);
      }
    },
    onDelete: async (id) => {
      await deleteVatType(id);
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  return { ...crud, loading, error };
}
