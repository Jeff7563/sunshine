import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { SalesStatusItem, SalesStatusFormData } from './types';

const newSalesStatusFormSchema = z.object({
  sales_status_code: requiredText('กรุณาระบุรหัสสถานะ'),
  sales_status_name: requiredText('กรุณาระบุชื่อสถานะ'),
});

const INITIAL_FORM: SalesStatusFormData = {
  sales_status_code: '',
  sales_status_name: '',
  sales_status_remarks: '',
  is_active: true,
};

export function useNewSalesStatusPage() {
  return useSetupCrud<SalesStatusItem, SalesStatusFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: ['sales_status_code', 'sales_status_name', 'sales_status_remarks'],
    idField: 'sales_status_id',
    toFormData: (item) => ({
      sales_status_code: item.sales_status_code,
      sales_status_name: item.sales_status_name,
      sales_status_remarks: item.sales_status_remarks ?? '',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      sales_status_id: id,
      sales_status_code: form.sales_status_code,
      sales_status_name: form.sales_status_name,
      sales_status_remarks: form.sales_status_remarks,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(newSalesStatusFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบข้อมูลสถานะนี้หรือไม่?',
    entityLabel: 'สถานะ',
  });
}
