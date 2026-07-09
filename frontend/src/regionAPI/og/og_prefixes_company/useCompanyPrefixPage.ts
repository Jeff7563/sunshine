import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useOgPrefixesCompany } from './hook';
import type { CompanyPrefixFormData, CompanyPrefixItem } from './types';

const companyPrefixFormSchema = z.object({
  prefix_name: requiredText('กรุณาระบุชื่อคำนำหน้า'),
});

const INITIAL_FORM: CompanyPrefixFormData = {
  prefix_code: '',
  prefix_name: '',
  prefix_remark: '',
  is_active: true,
};

export function useCompanyPrefixPage() {
  const {
    data,
    loading,
    createPrefixesCompany,
    updatePrefixesCompany,
    deletePrefixesCompany,
  } = useOgPrefixesCompany();

  const items: CompanyPrefixItem[] = useMemo(
    () =>
      data.map((item) => ({
        og_prefixes_company_id: item.og_prefixes_company_id ?? 0,
        prefix_id: item.og_prefixes_company_id ?? 0,
        prefix_code: item.code_prefix,
        prefix_name: item.prefix_name,
        prefix_remark: '',
        is_active: item.is_active,
      })),
    [data],
  );

  const crud = useSetupCrud<CompanyPrefixItem, CompanyPrefixFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'prefix_id',
    searchFields: ['prefix_code', 'prefix_name', 'prefix_remark'],
    toFormData: (item) => ({
      prefix_code: item.prefix_code,
      prefix_name: item.prefix_name,
      prefix_remark: item.prefix_remark ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      prefix_id: id,
      prefix_code: form.prefix_code,
      prefix_name: form.prefix_name,
      prefix_remark: form.prefix_remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(companyPrefixFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
    entityLabel: 'คำนำหน้าบริษัท',
    onSave: async (form, id) => {
      const payload = {
        code_prefix: form.prefix_code,
        prefix_name: form.prefix_name,
        is_active: form.is_active,
      };
      if (id !== null) {
        await updatePrefixesCompany(id, payload);
      } else {
        await createPrefixesCompany(payload);
      }
    },
    onDelete: async (id) => {
      await deletePrefixesCompany(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
