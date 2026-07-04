import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { TransferStatusItem, TransferStatusFormData } from './types';

const transferStatusFormSchema = z.object({
  transfer_status_code: requiredText('กรุณาระบุรหัสสถานะโอนย้าย'),
  transfer_status_name: requiredText('กรุณาระบุชื่อสถานะโอนย้าย'),
});

const INITIAL_FORM: TransferStatusFormData = {
  transfer_status_code: '',
  transfer_status_name: '',
  transfer_status_remarks: '',
  item_type: 'vehicle',
  is_active: true,
};

export function useTransferStatusPage() {
  return useSetupCrud<TransferStatusItem, TransferStatusFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: ['transfer_status_code', 'transfer_status_name', 'transfer_status_remarks', 'item_type'],
    idField: 'transfer_status_id',
    toFormData: (item) => ({
      transfer_status_code: item.transfer_status_code,
      transfer_status_name: item.transfer_status_name,
      transfer_status_remarks: item.transfer_status_remarks ?? '',
      item_type: item.item_type ?? 'vehicle',
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      transfer_status_id: id,
      transfer_status_code: form.transfer_status_code,
      transfer_status_name: form.transfer_status_name,
      transfer_status_remarks: form.transfer_status_remarks,
      item_type: form.item_type,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => getFirstValidationError(transferStatusFormSchema, form),
    deleteConfirmText: 'คุณต้องการลบข้อมูลสถานะโอนย้ายนี้หรือไม่?',
    entityLabel: 'สถานะโอนย้าย',
  });
}
