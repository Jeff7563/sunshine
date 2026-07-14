import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { PendingFreebieStatusItem, PendingFreebieStatusFormData } from './types';

const backorderPremiumStatusFormSchema = z.object({
  pending_freebie_status_code: requiredText('กรุณาระบุรหัสสถานะ'),
  pending_freebie_status_name: requiredText('กรุณาระบุชื่อสถานะ'),
});

const INITIAL_FORM: PendingFreebieStatusFormData = {
  pending_freebie_status_code: '',
  pending_freebie_status_name: '',
  pending_freebie_status_remarks: '',
  is_active: true,
};

export function useBackorderPremiumStatusPage() {
  return useSetupCrud<PendingFreebieStatusItem, PendingFreebieStatusFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: ['pending_freebie_status_code', 'pending_freebie_status_name', 'pending_freebie_status_remarks'],
    idField: 'pending_freebie_status_id',
    toFormData: (item) => ({
      pending_freebie_status_code: item.pending_freebie_status_code,
      pending_freebie_status_name: item.pending_freebie_status_name,
      pending_freebie_status_remarks: item.pending_freebie_status_remarks ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      pending_freebie_status_id: id,
      pending_freebie_status_code: form.pending_freebie_status_code,
      pending_freebie_status_name: form.pending_freebie_status_name,
      pending_freebie_status_remarks: form.pending_freebie_status_remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(backorderPremiumStatusFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบข้อมูลสถานะนี้หรือไม่?',
    entityLabel: 'สถานะของแถม',
  });
}
