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

const MOCK_INITIAL_DATA: DamagedPartItem[] = [
  {
    damaged_part_id: 1,
    item_category: 'vehicle',
    code: 'V-DAM-001',
    name: 'รอยขนข้างถัง',
    remarks: 'รอยขนขนาดเล็ก',
    is_active: true,
  },
  {
    damaged_part_id: 2,
    item_category: 'spare_part',
    code: 'SP-DAM-001',
    name: 'กระจกหักซ้าย',
    remarks: 'กระจกมองข้างหัก',
    is_active: true,
  },
  {
    damaged_part_id: 3,
    item_category: 'freebie',
    code: 'FB-DAM-001',
    name: 'แพ็คเกจหายไป',
    remarks: 'อุปกรณ์แถมไม่ครบ',
    is_active: false,
  },
];

export function useDamagedPartPage() {
  return useSetupCrud<DamagedPartItem, DamagedPartFormData>({
    initialData: MOCK_INITIAL_DATA,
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
