import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { usePrGiftFreebieType } from './queries';
import type { FreebieTypeFormData, FreebieTypeItem } from './types';

const freebieTypeFormSchema = z.object({
  type_name: requiredText('กรุณาระบุชื่อประเภท'),
});

const INITIAL_FORM: FreebieTypeFormData = {
  type_code: '',
  type_name: '',
  type_remark: '',
  is_active: true,
};

export const useFreebieTypePage = createSetupEntityPageHook<
  FreebieTypeItem,
  FreebieTypeFormData
>({
  useEntityHook: usePrGiftFreebieType,
  initialForm: INITIAL_FORM,
  idField: 'type_id',
  searchFields: ['type_code', 'type_name', 'type_remark'],
  toFormData: (item) => ({
    type_code: item.type_code,
    type_name: item.type_name,
    type_remark: item.type_remark ?? '',
    is_active: item.is_active ?? item.isActive !== false,
  }),
  toItem: (form, id) => ({
    id,
    type_id: id,
    type_code: form.type_code,
    type_name: form.type_name,
    type_remark: form.type_remark,
    isActive: form.is_active,
    is_active: form.is_active,
  }),
  validate: (form) => getFirstValidationError(freebieTypeFormSchema, form),
  deleteConfirmText: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
  entityLabel: 'ประเภทของแถม',
});
