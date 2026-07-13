import { useCallback, useEffect } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useStWarehouses } from './queries';
import type { WarehouseRecord, WarehouseUpsertPayload } from './types';

export interface WarehouseFormState {
  og_branch_id: number | null;
  branch_code: string;
  branch_name: string;
  warehouse_code: string;
  warehouse_name: string;
  location_text: string;
  warehouse_type: string;
  is_active: boolean;
}

export const EMPTY_WAREHOUSE_FORM: WarehouseFormState = {
  og_branch_id: null,
  branch_code: '',
  branch_name: '',
  warehouse_code: '',
  warehouse_name: '',
  location_text: '',
  warehouse_type: '',
  is_active: true,
};

const warehouseFormSchema = z.object({
  warehouse_code: requiredText('กรุณาระบุรหัสคลังและชื่อคลังสินค้า'),
  warehouse_name: requiredText('กรุณาระบุรหัสคลังและชื่อคลังสินค้า'),
});

function toPayload(form: WarehouseFormState): WarehouseUpsertPayload {
  return {
    warehouse_code: form.warehouse_code.trim(),
    warehouse_name: form.warehouse_name.trim(),
    main_warehouse_id: 0,
    og_branch_id: form.og_branch_id ?? undefined,
    branch_code: form.branch_code,
    branch_name: form.branch_name,
    location_text: form.location_text.trim(),
    warehouse_type: form.warehouse_type,
    is_active: form.is_active,
  };
}

export function useWarehousePage(initialForm: WarehouseFormState = EMPTY_WAREHOUSE_FORM) {
  const { data, loading, createData, updateData, deleteData } = useStWarehouses();

  const crud = useSetupCrud<WarehouseRecord, WarehouseFormState>({
    initialData: data,
    initialForm,
    idField: 'id',
    searchFields: ['warehouse_code', 'warehouse_name', 'branch_name'],
    toFormData: (item) => ({
      og_branch_id: item.og_branch_id ?? null,
      branch_code: item.branch_code,
      branch_name: item.branch_name,
      warehouse_code: item.warehouse_code,
      warehouse_name: item.warehouse_name,
      location_text: item.location_text || '',
      warehouse_type: item.warehouse_type || '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id): WarehouseRecord => {
      const payload = toPayload(form);
      return {
        id,
        st_warehouses_id: id,
        warehouse_code: payload.warehouse_code,
        warehouse_name: payload.warehouse_name,
        main_warehouse_id: 0,
        og_branch_id: payload.og_branch_id ?? undefined,
        branch_code: payload.branch_code,
        branch_name: payload.branch_name,
        location_text: payload.location_text,
        warehouse_type: payload.warehouse_type ?? '',
        is_active: payload.is_active ?? true,
        company_os_id: undefined,
        created_by: undefined,
        updated_by: undefined,
      };
    },
    validate: (form) => getFirstValidationError(warehouseFormSchema, form),
    entityLabel: 'คลังสินค้า',
    onSave: async (form, id) => {
      const payload = toPayload(form);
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
    if (!window.confirm('คุณแน่ใจหรือไม่ที่จะลบคลังสินค้านี้?')) return;
    await crud.handleDelete(id);
  };

  const resetToBranchForm = useCallback((form: WarehouseFormState) => {
    crud.resetForm();
    crud.setFormData(form);
  }, [crud.resetForm, crud.setFormData]);

  return {
    ...crud,
    handleDelete,
    resetToBranchForm,
    loading,
    warehouses: data,
  };
}
