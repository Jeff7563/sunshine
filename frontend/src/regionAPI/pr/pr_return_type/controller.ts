import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { ReturnTypeItem, ReturnTypeFormData } from './types';

const returnTypeFormSchema = z.object({
  return_type_code: requiredText('กรุณาระบุรหัสประเภทการคืน'),
  return_type_name: requiredText('กรุณาระบุชื่อประเภทการคืน'),
});

const INITIAL_FORM: ReturnTypeFormData = {
  return_type_code: '',
  return_type_name: '',
  return_type_remarks: '',
  is_active: true,
};

export function useReturnTypePage() {
  return useSetupCrud<ReturnTypeItem, ReturnTypeFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: ['return_type_code', 'return_type_name', 'return_type_remarks'],
    idField: 'return_type_id',
    toFormData: (item) => ({
      return_type_code: item.return_type_code,
      return_type_name: item.return_type_name,
      return_type_remarks: item.return_type_remarks ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      return_type_id: id,
      return_type_code: form.return_type_code,
      return_type_name: form.return_type_name,
      return_type_remarks: form.return_type_remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(returnTypeFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
    entityLabel: 'ประเภทการคืน',
  });
}
