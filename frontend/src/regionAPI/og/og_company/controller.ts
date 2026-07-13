import { companyProfileSchema } from './schemas';
import { useEffect } from 'react';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import {  getFirstValidationError } from '@/utils/schemas';
import { useOgCompany } from './queries';
import type { OgCompanyRecord, OgCompanyUpsertPayload } from './types';

const INITIAL_FORM: OgCompanyUpsertPayload = {
  company_os_name: '',
  prefix_id: undefined,
  company_name: '',
  address_line: '',
  phone_number: '',
  tax_id: '',
  email: '',
  is_active: true,
};

export function useCompanyPage() {
  const {
    data,
    loading,
    error,
    createOgCompany,
    updateOgCompany,
    deleteOgCompany,
  } = useOgCompany();

  const crud = useSetupCrud<OgCompanyRecord, OgCompanyUpsertPayload>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['company_os_name', 'phone_number', 'tax_id'],
    toFormData: (item) => ({
      prefix_id: item.prefix_id,
      company_os_name: item.company_os_name,
      address_line: item.address_line ?? "",
      phone_number: item.phone_number ?? "",
      tax_id: item.tax_id ?? "",
      email: item.email ?? "",
      is_active: item.is_active,
    }),
    toItem: (form, id) => ({ id, ...form }),
    validate: (form) => getFirstValidationError(companyProfileSchema, form),
    entityLabel: 'ข้อมูล',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
    onSave: async (form, id) => {
      if (id !== null) {
        await updateOgCompany(id, form);
      } else {
        await createOgCompany(form);
      }
    },
    onDelete: async (id) => {
      await deleteOgCompany(id);
    },
  });

  useEffect(() => {
    crud.setItems(data);
  }, [data, crud.setItems]);

  return { ...crud, loading, error };
}
