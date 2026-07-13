import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useRejectionReason } from './queries';
import type { RejectionReasonItem, RejectionReasonFormData } from './types';

const rejectionReasonFormSchema = z.object({
  name: requiredText('กรุณากรอกชื่อเหตุผล'),
});

const INITIAL_FORM: RejectionReasonFormData = {
  reason_code: '',
  name: '',
  description: '',
  is_active: true,
};

export const useRejectionReasonPage = createSetupEntityPageHook<
  RejectionReasonItem,
  RejectionReasonFormData
>({
  useEntityHook: useRejectionReason,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['reason_code', 'name', 'description'],
  toFormData: (item) => ({
    reason_code: item.reason_code ?? '',
    name: item.name,
    description: item.description ?? '',
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({
    id,
    ...form,
  }),
  validate: (form) => getFirstValidationError(rejectionReasonFormSchema, form),
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบเหตุผลการปฏิเสธนี้?',
  entityLabel: 'เหตุผลการปฏิเสธ',
});
