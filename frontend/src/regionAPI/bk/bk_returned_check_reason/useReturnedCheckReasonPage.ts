import { useEffect } from 'react';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { useBkReturnedCheckReason } from './hook';
import type { BkReturnedCheckReason, BkReturnedCheckReasonFormData } from './types';

const INITIAL_FORM: BkReturnedCheckReasonFormData = {
  returned_check_code: '',
  description: '',
  remarks: '',
  is_active: true,
};

export function useReturnedCheckReasonPage() {
  const { data, loading, createItem, updateItem, deleteItem } = useBkReturnedCheckReason();

  const crud = useSetupCrud<BkReturnedCheckReason, BkReturnedCheckReasonFormData>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['returned_check_code', 'description'],
    toFormData: (item) => ({
      returned_check_code: item.returned_check_code,
      description: item.description,
      remarks: item.remarks ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      returned_check_reason_id: id,
      ...form,
    }),
    validate: (form) =>
      !form.returned_check_code.trim() || !form.description.trim()
        ? 'กรุณากรอกรหัสการคืนเช็คและคำนิยาม'
        : null,
    entityLabel: 'รหัสการคืนเช็ค',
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

  return {
    ...crud,
    loading,
    items: data,
  };
}
