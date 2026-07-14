import { useMemo } from 'react';
import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductTypeVehicle } from './queries';
import type { ProductGroupFormData, ProductGroupItem } from './types';

const productTypeVehicleFormSchema = z.object({
  group_name: requiredText('กรุณาระบุชื่อกลุ่มประเภทสินค้ารถ'),
});

const INITIAL_FORM: ProductGroupFormData = {
  group_code: '',
  group_name: '',
  group_remark: '',
  is_active: true,
};

const useProductTypeVehicleEntity = () => {
  const { data, loading, create, update, remove } = usePdProductTypeVehicle();

  const items: ProductGroupItem[] = useMemo(
    () =>
      data.map((row) => ({
        id: row.id,
        group_id: row.id,
        group_code: row.code ?? '',
        group_name: row.name,
        group_remark: row.remark ?? '',
        is_active: row.is_active,
        isActive: row.is_active,
      })),
    [data],
  );

  const toPayload = (form: ProductGroupFormData) => ({
    name: form.group_name,
    code: form.group_code,
    remark: form.group_remark,
    is_active: form.is_active,
  });

  return {
    data: items,
    loading,
    createItem: async (form: ProductGroupFormData) => {
      await create(toPayload(form));
    },
    updateItem: async (id: number, form: ProductGroupFormData) => {
      await update(id, toPayload(form));
    },
    deleteItem: async (id: number) => {
      await remove(id);
    },
  };
};

export const useProductTypeVehiclePage = createSetupEntityPageHook<
  ProductGroupItem,
  ProductGroupFormData
>({
  useEntityHook: useProductTypeVehicleEntity,
  initialForm: INITIAL_FORM,
  idField: 'group_id',
  searchFields: ['group_code', 'group_name', 'group_remark'],
  toFormData: (item) => ({
    group_code: item.group_code,
    group_name: item.group_name,
    group_remark: item.group_remark ?? '',
    is_active: item.is_active ?? item.is_active !== false,
  }),
  toItem: (form, id) => ({
    id,
    group_id: id,
    group_code: form.group_code,
    group_name: form.group_name,
    group_remark: form.group_remark,
    isActive: form.is_active,
    is_active: form.is_active,
  }),
  validate: (form) => getFirstValidationError(productTypeVehicleFormSchema, form),
  deleteConfirmText: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
  entityLabel: 'กลุ่มประเภทสินค้ารถ',
});
