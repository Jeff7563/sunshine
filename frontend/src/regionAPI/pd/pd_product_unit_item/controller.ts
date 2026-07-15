import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductUnitItem } from './queries';
import type { UnitFormData } from './uiTypes';

export interface UnitItem {
  id: number;
  unit_id: number;
  unit_name: string;
  unit_code: string;
  is_active?: boolean;
}

const unitFormSchema = z.object({
  unit_code: requiredText('กรุณากรอกชื่อรหัสหน่วยนับ'),
  unit_name: requiredText('กรุณากรอกชื่อหน่วยนับ'),
});

const INITIAL_FORM: UnitFormData = {
  unit_code: '',
  unit_name: '',
  is_active: true,
};

export function useProductUnitPage() {
  const {
    data: apiData,
    loading,
    error,
    refetch,
    createUnitItem,
    updateUnitItem,
    deleteUnitItem,
  } = usePdProductUnitItem();

  const crud = useSetupCrud<UnitItem, UnitFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    idField: 'unit_id',
    searchFields: ['unit_id', 'unit_name', 'unit_code'],
    toFormData: (item) => ({
      unit_code: item.unit_code,
      unit_name: item.unit_name,
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      unit_id: id,
      unit_name: form.unit_name,
      unit_code: form.unit_code,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(unitFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบหน่วยนับนี้ใช่ไหม?',
    entityLabel: 'หน่วยนับ',
    onSave: async (form, id) => {
      const payload = {
        pd_product_unit_item_code: form.unit_code,
        pd_product_unit_item_name: form.unit_name,
        is_active: form.is_active,
      };
      if (id !== null) {
        await updateUnitItem(id, payload);
      } else {
        await createUnitItem(payload);
      }
      await refetch();
    },
    onDelete: async (id) => {
      await deleteUnitItem(id);
      await refetch();
    },
  });

  const mappedItems = useMemo(
    () =>
      apiData.map((item) => ({
        id: item.pd_product_unit_item_id,
        unit_id: item.pd_product_unit_item_id,
        unit_name: item.pd_product_unit_item_name,
        unit_code: item.pd_product_unit_item_code,
        is_active: true,
      })),
    [apiData],
  );

  useEffect(() => {
    if (!loading) {
      crud.setItems(mappedItems);
    }
  }, [mappedItems, loading, crud.setItems]);

  return { ...crud, loading, error };
}
