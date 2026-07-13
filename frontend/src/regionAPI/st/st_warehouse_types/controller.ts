import { useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useStWarehouseTypes } from './queries';
import type { WarehouseTypeRecord, WarehouseTypeUpsertPayload } from './types';

export interface WarehouseTypeFormState {
  type_code: string;
  type_name: string;
  is_active: boolean;
}

const warehouseTypeFormSchema = z.object({
  type_code: requiredText('กรุณาระบุรหัสและชื่อประเภทคลัง'),
  type_name: requiredText('กรุณาระบุรหัสและชื่อประเภทคลัง'),
});

const INITIAL_FORM: WarehouseTypeFormState = {
  type_code: '',
  type_name: '',
  is_active: true,
};

export function useWarehouseTypePage() {
  const { data, loading, createData, updateData, deleteData } = useStWarehouseTypes();

  const crud = useSetupCrud<WarehouseTypeRecord, WarehouseTypeFormState>({
    initialData: data,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['type_code', 'type_name'],
    toFormData: (item) => ({
      type_code: item.type_code,
      type_name: item.type_name,
      is_active: item.is_active,
    }),
    toItem: (form, id) => ({
      id,
      type_code: form.type_code.trim(),
      type_name: form.type_name.trim(),
      is_active: form.is_active,
      company_os_id: undefined,
      created_by: undefined,
      updated_by: undefined,
    }),
    validate: (form) => getFirstValidationError(warehouseTypeFormSchema, form),
    entityLabel: 'ประเภทคลัง',
    onSave: async (form, id) => {
      const payload: WarehouseTypeUpsertPayload = {
        type_code: form.type_code.trim(),
        type_name: form.type_name.trim(),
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
    crud.setItems(data);
  }, [data, crud.setItems]);

  const handleDelete = async (id: number) => {
    if (!window.confirm('คุณแน่ใจหรือไม่ที่จะลบประเภทคลังนี้?')) return;
    await crud.handleDelete(id);
  };

  return { ...crud, handleDelete, loading };
}
