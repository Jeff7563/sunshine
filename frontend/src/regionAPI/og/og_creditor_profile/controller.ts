import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredPhoneNumber, requiredText } from '@/utils/schemas';
import { useOgCreditorProfile } from './queries';
import type { CreditorProfile, CreditorProfileFormData } from './types';

const creditorProfileFormSchema = z.object({
  creditorName: requiredText('กรุณากรอกข้อมูลที่จำเป็นทั้งหมด'),
  phone: requiredPhoneNumber,
});

const INITIAL_FORM: CreditorProfileFormData = {
  creditorType: 'individual',
  creditorName: '',
  address: '',
  phone: '',
  email: '',
  creditDays: 0,
  discount: 0,
  accountCode: '',
  debtorAccountCode: '',
  taxId: '',
  organizationType: 'head-office',
  defaultPaymentMethod: 'cash',
};

export function useCreditorProfilePage() {
  const { data, loading, error, createItem, updateItem, deleteItem } = useOgCreditorProfile();

  const crud = useSetupCrud<CreditorProfile, CreditorProfileFormData>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['creditorName', 'phone', 'taxId'],
    toFormData: (item) => ({ ...item }),
    toItem: (form, id) => ({ id, ...form }),
    validate: (form) => getFirstValidationError(creditorProfileFormSchema, form),
    entityLabel: 'ข้อมูล',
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
