import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useCtmIdentificationCardType } from './queries';
import type {
  CtmIdentificationCardTypeRecord,
  CtmIdentificationCardTypeUpsertPayload,
} from './types';

const identificationCardTypeFormSchema = z.object({
  code: requiredText('กรุณากรอกรหัสประเภทบัตร'),
  name: requiredText('กรุณากรอกชื่อประเภทบัตร'),
});

const INITIAL_FORM: CtmIdentificationCardTypeUpsertPayload = {
  code: '',
  name: '',
};

export function useIdentificationCardTypePage() {
  const { data, loading, error, createItem, updateItem, deleteItem } =
    useCtmIdentificationCardType();

  const crud = useSetupCrud<
    CtmIdentificationCardTypeRecord,
    CtmIdentificationCardTypeUpsertPayload
  >({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
    }),
    toItem: (form, id) => ({ id, ...form }),
    validate: (form) => getFirstValidationError(identificationCardTypeFormSchema, form),
    entityLabel: 'ข้อมูล',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
    onSave: async (form, id) => {
      if (id !== null) {
        await updateItem(id, form);
      } else {
        await createItem(form);
      }
    },
    onDelete: async (id) => {
      await deleteItem(id);
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  return { ...crud, loading, error };
}
