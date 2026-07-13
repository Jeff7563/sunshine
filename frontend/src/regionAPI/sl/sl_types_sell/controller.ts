import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useSlTypesSell } from './queries';
import type { SalesTypeItem, SalesTypeFormData } from './uiTypes';

const salesTypeFormSchema = z.object({
  sales_type_code: requiredText('กรุณากรอกรหัสประเภทการขายและชื่อประเภทการขาย'),
  sales_type_name: requiredText('กรุณากรอกรหัสประเภทการขายและชื่อประเภทการขาย'),
});

const INITIAL_FORM: SalesTypeFormData = {
  sales_type_code: '',
  sales_type_name: '',
  remark: '',
  is_active: true,
};

export function useSalesTypePage() {
  const { data, loading, createData, updateData, deleteData } = useSlTypesSell();

  const items = useMemo<SalesTypeItem[]>(
    () =>
      data.map((d) => ({
        sales_type_id: d.id,
        sales_type_code: d.code || '',
        sales_type_name: d.name,
        remark: d.remark,
        is_active: d.is_active,
        isActive: d.is_active,
      })),
    [data],
  );

  const crud = useSetupCrud<SalesTypeItem, SalesTypeFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'sales_type_id',
    searchFields: ['sales_type_id', 'sales_type_code', 'sales_type_name', 'remark'],
    toFormData: (item) => ({
      sales_type_code: item.sales_type_code,
      sales_type_name: item.sales_type_name,
      remark: item.remark ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      sales_type_id: id,
      sales_type_code: form.sales_type_code,
      sales_type_name: form.sales_type_name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(salesTypeFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบประเภทการขายนี้?',
    entityLabel: 'ประเภทการขาย',
    onSave: async (form, id) => {
      const payload = {
        name: form.sales_type_name,
        code: form.sales_type_code,
        remark: form.remark,
        is_active: form.is_active,
      };
      if (id !== null) {
        await updateData(id, payload);
      } else {
        await createData(payload);
      }
    },
    onDelete: async (id) => {
      await deleteData(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
