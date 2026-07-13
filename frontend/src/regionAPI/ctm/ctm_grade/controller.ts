import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useCtmGrade } from './queries';
import type { CustomerGrade, CustomerGradeFormData } from './types';

const customerGradeFormSchema = z.object({
  code: requiredText('กรุณากรอกข้อมูลให้ครบถ้วน'),
  name: requiredText('กรุณากรอกข้อมูลให้ครบถ้วน'),
});

const INITIAL_FORM: CustomerGradeFormData = {
  code: '',
  name: '',
  allow_credit: false,
  remark: '',
  is_active: true,
};

export function useCustomerGradePage() {
  const { data, loading, createGrade, updateGrade, deleteGrade } = useCtmGrade();

  const items = useMemo<CustomerGrade[]>(
    () =>
      data.map((item) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        allow_credit: item.allow_credit,
        remark: item.remark ?? '',
        is_active: item.is_active ?? true,
      })),
    [data],
  );

  const crud = useSetupCrud<CustomerGrade, CustomerGradeFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name', 'remark'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      allow_credit: item.allow_credit,
      remark: item.remark ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      code: form.code,
      name: form.name,
      allow_credit: form.allow_credit,
      remark: form.remark,
      is_active: form.is_active ?? true,
    }),
    validate: (form) => getFirstValidationError(customerGradeFormSchema, form),
    entityLabel: 'เกรดลูกค้า',
    onSave: async (form, id) => {
      if (id !== null) {
        await updateGrade(id, form);
      } else {
        await createGrade(form);
      }
    },
    onDelete: async (id) => {
      await deleteGrade(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
