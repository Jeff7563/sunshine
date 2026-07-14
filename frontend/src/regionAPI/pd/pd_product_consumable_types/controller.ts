// RegionAPI: Page orchestration hook
// File: pd\pd_product_consumable_types\useOfficeSupplyTypePage.ts
// Purpose: CRUD form/table state for office supply type setup.
// Used by: หน้าประเภทของใช้สำนักงาน
//   @/features/parameters/setup-system/setup-office-supply-type/pages/OfficeSupplyTypePage.tsx
//   route: /parameters/setup-system/setup-office-supply-type

import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdProductConsumableTypes } from './queries';
import type {
  OfficeSupplyTypeFormData,
  OfficeSupplyTypeItem,
  PdProductConsumableTypesRecord,
  PdProductConsumableTypesUpsertPayload,
} from './types';


const officeSupplyTypeFormSchema = z.object({
  code: requiredText('กรุณากรอกรหัส'),
  name: requiredText('กรุณากรอกชื่อ'),
});

const INITIAL_FORM: OfficeSupplyTypeFormData = {
  code: '',
  name: '',
  remark: '',
  is_active: true,
};

const mapToItem = (row: PdProductConsumableTypesRecord): OfficeSupplyTypeItem => ({
  id: row.pd_product_consumable_type_id,
  code: row.pd_product_consumable_type_code ?? '',
  name: row.pd_product_consumable_type_name,
  remark: '',
  is_active: row.is_active,
});

const mapToApiPayload = (form: OfficeSupplyTypeFormData): PdProductConsumableTypesUpsertPayload => ({
  code: form.code.trim(),
  name: form.name.trim(),
  remark: form.remark.trim() || undefined,
  is_active: form.is_active,
});

export function useOfficeSupplyTypePage() {
  const { data, loading, error, createConsumable, updateConsumable, deleteConsumable } =
    usePdProductConsumableTypes();
  const items = useMemo(() => data.map(mapToItem), [data]);

  const crud = useSetupCrud<OfficeSupplyTypeItem, OfficeSupplyTypeFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'id',
    searchFields: ['code', 'name', 'remark'],
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      remark: item.remark ?? '',
      is_active: item.is_active !== false,
    }),
    toItem: (form, id) => ({
      id,
      code: form.code,
      name: form.name,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(officeSupplyTypeFormSchema, form),
    entityLabel: 'ประเภทของใช้สำนักงาน',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบประเภทของใช้สำนักงานนี้?',
    onSave: async (form, id) => {
      const payload = mapToApiPayload(form);
      if (id !== null) {
        await updateConsumable(id, payload);
      } else {
        await createConsumable(payload);
      }
    },
    onDelete: async (id) => {
      await deleteConsumable(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading, error };
}
