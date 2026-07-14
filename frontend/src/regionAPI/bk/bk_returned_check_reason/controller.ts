import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useBkReturnedCheckReason } from './queries';
import type { BkReturnedCheckReason, BkReturnedCheckReasonFormData } from './types';

const returnedCheckReasonFormSchema = z.object({
  returned_check_code: requiredText('กรุณากรอกรหัสการคืนเช็คและคำนิยาม'),
  description: requiredText('กรุณากรอกรหัสการคืนเช็คและคำนิยาม'),
});

const INITIAL_FORM: BkReturnedCheckReasonFormData = {
  returned_check_code: '',
  description: '',
  remarks: '',
  is_active: true,
};

export const useReturnedCheckReasonPage = createSetupEntityPageHook<
  BkReturnedCheckReason,
  BkReturnedCheckReasonFormData
>({
  useEntityHook: useBkReturnedCheckReason,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['returned_check_code', 'description'],
  toFormData: (item) => ({
    returned_check_code: item.returned_check_code,
    description: item.description,
    remarks: item.remarks ?? '',
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({
    id,
    returned_check_reason_id: id,
    ...form,
  }),
  validate: (form) => getFirstValidationError(returnedCheckReasonFormSchema, form),
  entityLabel: 'รหัสการคืนเช็ค',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
