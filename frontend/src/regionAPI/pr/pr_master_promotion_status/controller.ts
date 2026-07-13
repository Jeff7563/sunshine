import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { MasterPromotionStatusItem, MasterPromotionStatusFormData } from './types';

const masterPromotionStatusFormSchema = z.object({
  master_promotion_status_code: requiredText('กรุณาระบุรหัสสถานะโปรโมชัน'),
  master_promotion_status_name: requiredText('กรุณาระบุชื่อสถานะโปรโมชัน'),
});

const INITIAL_FORM: MasterPromotionStatusFormData = {
  master_promotion_status_code: '',
  master_promotion_status_name: '',
  master_promotion_status_remarks: '',
  is_active: true,
};

export function useMasterPromotionStatusPage() {
  return useSetupCrud<MasterPromotionStatusItem, MasterPromotionStatusFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: ['master_promotion_status_code', 'master_promotion_status_name', 'master_promotion_status_remarks'],
    idField: 'master_promotion_status_id',
    toFormData: (item) => ({
      master_promotion_status_code: item.master_promotion_status_code,
      master_promotion_status_name: item.master_promotion_status_name,
      master_promotion_status_remarks: item.master_promotion_status_remarks ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      master_promotion_status_id: id,
      master_promotion_status_code: form.master_promotion_status_code,
      master_promotion_status_name: form.master_promotion_status_name,
      master_promotion_status_remarks: form.master_promotion_status_remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(masterPromotionStatusFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบข้อมูลสถานะโปรโมชันนี้หรือไม่?',
    entityLabel: 'สถานะโปรโมชันกลาง',
  });
}
