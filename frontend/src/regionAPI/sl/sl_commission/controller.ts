import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError } from '@/utils/schemas';
import { useSlCommission } from './queries';
import type { CommissionItem, CommissionFormData } from './uiTypes';

const commissionFormSchema = z.object({
  brand_id: z.number().min(1, 'กรุณากรอกยี่ห้อรถ, รุ่นรถ และค่าคอมมิชชัน'),
  model_id: z.number().min(1, 'กรุณากรอกยี่ห้อรถ, รุ่นรถ และค่าคอมมิชชัน'),
  commission_amount: z.union([z.number(), z.string()]).refine(
    (val) => val !== '' && val !== 0 && !Number.isNaN(Number(val)),
    'กรุณากรอกยี่ห้อรถ, รุ่นรถ และค่าคอมมิชชัน',
  ),
});

const INITIAL_FORM: CommissionFormData = {
  brand_id: 0,
  model_id: 0,
  commission_amount: '',
  remark: '',
  is_active: true,
};

export function useCommissionPage() {
  const { data, loading, createData, updateData, deleteData } = useSlCommission();

  const items = useMemo<CommissionItem[]>(
    () =>
      data.map((d) => ({
        id: d.id,
        commission_id: d.id,
        brand_id: d.pd_product_brand_id,
        model_id: d.pd_product_model_id,
        commission_amount: d.commission_amount,
        remark: d.remark,
        is_active: d.is_active,
        isActive: d.is_active,
      })),
    [data],
  );

  const crud = useSetupCrud<CommissionItem, CommissionFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'commission_id',
    searchFields: ['commission_id', 'brand_id', 'model_id', 'commission_amount', 'remark'],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      commission_amount: item.commission_amount,
      remark: item.remark ?? '',
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      commission_id: id,
      brand_id: form.brand_id,
      model_id: form.model_id,
      commission_amount: form.commission_amount === '' ? 0 : form.commission_amount,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(commissionFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบค่าคอมมิชชันนี้?',
    entityLabel: 'ค่าคอมมิชชัน',
    onSave: async (form, id) => {
      const payload = {
        pd_product_brand_id: form.brand_id,
        pd_product_model_id: form.model_id,
        commission_amount: Number(form.commission_amount),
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
