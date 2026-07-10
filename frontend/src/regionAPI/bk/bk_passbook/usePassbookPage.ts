import { useEffect } from 'react';
import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useBkPassbook } from './hook';
import type { BkPassbookRecord, BkPassbookUpsertUpsertPayload } from './types';

const passbookFormSchema = z.object({
  account_number: requiredText('กรุณากรอกเลขที่บัญชี ธนาคาร และชื่อบัญชี'),
  bank_code: requiredText('กรุณากรอกเลขที่บัญชี ธนาคาร และชื่อบัญชี'),
  description: requiredText('กรุณากรอกเลขที่บัญชี ธนาคาร และชื่อบัญชี'),
});

const INITIAL_FORM: BkPassbookUpsertUpsertPayload = {
  account_number: '',
  bank_code: '',
  bank_name: '',
  description: '',
  account_code: '',
  account_name: '',
  notes: '',
  is_active: true,
};

function useBkPassbookCrud() {
  const { data, loading, fetchAll, createItem, updateItem, deleteItem } = useBkPassbook();

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  return { data, loading, createItem, updateItem, deleteItem };
}

const usePassbookPageBase = createSetupEntityPageHook<BkPassbookRecord, BkPassbookUpsertUpsertPayload>({
  useEntityHook: useBkPassbookCrud,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['account_number', 'bank_name', 'description', 'account_code'],
  toFormData: (item) => ({
    account_number: item.account_number,
    bank_code: item.bank_code,
    bank_name: item.bank_name,
    description: item.description,
    account_code: item.account_code,
    account_name: item.account_name,
    notes: item.notes ?? '',
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({
    id,
    account_number: form.account_number,
    bank_code: form.bank_code,
    bank_name: form.bank_name,
    description: form.description,
    account_code: form.account_code ?? '',
    account_name: form.account_name ?? '',
    notes: form.notes ?? '',
    is_active: form.is_active ?? true,
  }),
  validate: (form) => getFirstValidationError(passbookFormSchema, form),
  entityLabel: 'บัญชีนำฝาก',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});

export const usePassbookPage = usePassbookPageBase;
