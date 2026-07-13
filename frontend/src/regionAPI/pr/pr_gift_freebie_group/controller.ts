import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePrGiftFreebieGroup } from './queries';
import type { FreebieGroupFormData, FreebieGroupItem } from './types';

const freebieGroupFormSchema = z.object({
  group_name: requiredText('กรุณาระบุชื่อกลุ่ม'),
});

const INITIAL_FORM: FreebieGroupFormData = {
  group_code: '',
  group_name: '',
  group_remark: '',
  is_active: true,
};

export const useFreebieGroupPage = createSetupEntityPageHook<
  FreebieGroupItem,
  FreebieGroupFormData
>({
  useEntityHook: usePrGiftFreebieGroup,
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
  validate: (form) => getFirstValidationError(freebieGroupFormSchema, form),
  deleteConfirmText: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
  entityLabel: 'กลุ่มของแถม',
});
