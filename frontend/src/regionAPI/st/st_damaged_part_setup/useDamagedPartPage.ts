import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { DamagedPartItem, DamagedPartFormData } from './types';

const damagedPartFormSchema = z.object({
  code: requiredText('กรุณากรอกรหัส'),
  name: requiredText('กรุณากรอกชื่อ'),
});

const INITIAL_FORM: DamagedPartFormData = {
  item_category: 'vehicle',
  code: '',
  name: '',
  remarks: '',
  is_active: true,
};

export function useDamagedPartPage() {
  return useSetupCrud<DamagedPartItem, DamagedPartFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    idField: 'damaged_part_id',
    searchFields: ['code', 'name', 'remarks', 'item_category'],
    toFormData: (item) => ({
      item_category: item.item_category,
      code: item.code,
      name: item.name,
      remarks: item.remarks ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      damaged_part_id: id,
      item_category: form.item_category,
      code: form.code,
      name: form.name,
      remarks: form.remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(damagedPartFormSchema, form),
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลสภาพสินค้านี้?',
    entityLabel: 'ข้อมูลสภาพสินค้า',
  });
}
