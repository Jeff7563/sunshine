import { useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePdVehicleSource } from './queries';
import type { VehicleSourceItem, VehicleSourceFormData } from './uiTypes';

const vehicleSourceFormSchema = z.object({
  source_code: requiredText('กรุณากรอกรหัสและชื่อที่มาของรถ'),
  source_name: requiredText('กรุณากรอกรหัสและชื่อที่มาของรถ'),
});

const INITIAL_FORM: VehicleSourceFormData = {
  source_code: '',
  source_name: '',
  is_active: true,
};

export function useVehicleSourcePage() {
  const { data, loading, create, update, remove } = usePdVehicleSource();

  const items = useMemo<VehicleSourceItem[]>(
    () =>
      data.map((row) => ({
        source_id: row.id,
        source_code: row.code,
        source_name: row.name,
        is_active: row.is_active,
        isActive: row.is_active,
      })),
    [data],
  );

  const crud = useSetupCrud<VehicleSourceItem, VehicleSourceFormData>({
    initialData: items,
    initialForm: INITIAL_FORM,
    idField: 'source_id',
    searchFields: ['source_id', 'source_code', 'source_name'],
    toFormData: (item) => ({
      source_code: item.source_code,
      source_name: item.source_name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      source_id: id,
      source_code: form.source_code,
      source_name: form.source_name,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(vehicleSourceFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบประเภทที่มาของรถนี้?',
    entityLabel: 'ประเภทที่มาของรถ',
    onSave: async (form, id) => {
      const payload = {
        code: form.source_code,
        name: form.source_name,
        is_active: form.is_active,
      };
      if (id) {
        await update(id, payload);
      } else {
        await create(payload);
      }
    },
    onDelete: async (id) => {
      await remove(id);
    },
  });

  useEffect(() => {
    crud.setItems(items);
  }, [items, crud.setItems]);

  return { ...crud, loading };
}
