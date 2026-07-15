import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePrGiftPartGroup } from './queries';
import type { PartGroupFormData, PartGroupItem } from './types';

const partGroupFormSchema = z.object({
  group_code: requiredText('กรุณาระบุรหัสกลุ่มอะไหล่'),
  group_name: requiredText('กรุณาระบุชื่อกลุ่มอะไหล่'),
});

const INITIAL_FORM: PartGroupFormData = {
  group_code: '',
  group_name: '',
  group_remark: '',
  is_active: true,
};

export const usePartGroupPage = createSetupEntityPageHook<
  PartGroupItem,
  PartGroupFormData
>({
  useEntityHook: usePrGiftPartGroup,
  initialForm: INITIAL_FORM,
  idField: 'group_id',
  searchFields: ['group_code', 'group_name', 'group_remark'],
  toFormData: (item) => ({
    group_code: item.group_code,
    group_name: item.group_name,
    group_remark: item.group_remark ?? '',
    is_active: item.is_active ?? item.isActive !== false,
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
  validate: (form) => getFirstValidationError(partGroupFormSchema, form),
  deleteConfirmText: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
  entityLabel: 'กลุ่มอะไหล่',
});
