import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useBkBankCompany } from './queries';
import type { BankItem, BankFormData } from './types';

const bankCompanyFormSchema = z.object({
  bank_company_code: requiredText('กรุณากรอกรหัสธนาคารและชื่อธนาคาร'),
  bank_company_name: requiredText('กรุณากรอกรหัสธนาคารและชื่อธนาคาร'),
});

const INITIAL_FORM: BankFormData = {
  bank_company_code: '',
  bank_company_name: '',
  description: '',
  is_active: true,
};

function useBkBankCompanyCrud() {
  const { data, loading, createBkBankCompany, updateBkBankCompany, deleteBkBankCompany } =
    useBkBankCompany();

  return {
    data,
    loading,
    createItem: createBkBankCompany,
    updateItem: updateBkBankCompany,
    deleteItem: deleteBkBankCompany,
  };
}

export const useBankCompanyPage = createSetupEntityPageHook<BankItem, BankFormData>({
  useEntityHook: useBkBankCompanyCrud,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['bank_company_code', 'bank_company_name'],
  toFormData: (item) => ({
    bank_company_code: item.bank_company_code || '',
    bank_company_name: item.bank_company_name || '',
    description: item.description || '',
    is_active: item.is_active !== undefined ? item.is_active : true,
  }),
  toItem: (form, id) => ({
    id,
    bank_company_code: form.bank_company_code,
    bank_company_name: form.bank_company_name,
    description: form.description ?? '',
    is_active: form.is_active ?? true,
  }),
  validate: (form) => getFirstValidationError(bankCompanyFormSchema, form),
  entityLabel: 'ธนาคาร',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
