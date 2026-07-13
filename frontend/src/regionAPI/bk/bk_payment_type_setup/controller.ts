import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { PaymentTypeFormData, PaymentTypeItem } from './types';

const paymentTypeFormSchema = z.object({
  payment_code: requiredText('กรุณากรอกรหัสและชื่อวิธีชำระเงิน'),
  payment_name: requiredText('กรุณากรอกรหัสและชื่อวิธีชำระเงิน'),
});

export const INITIAL_PAYMENT_TYPE_FORM: PaymentTypeFormData = {
  payment_code: '',
  payment_name: '',
  receiving_account_code: '',
  receiving_account_name: '',
  payment_account_code: '',
  payment_account_name: '',
  description: '',
  issue_receipt_immediately: false,
  send_to_payin: false,
  is_active: true,
};

export function usePaymentTypePage() {
  return useSetupCrud<PaymentTypeItem, PaymentTypeFormData>({
    initialData: [],
    initialForm: INITIAL_PAYMENT_TYPE_FORM,
    storageKey: 'bk_payment_type_setup',
    idField: 'id',
    searchFields: ['payment_code', 'payment_name'],
    toFormData: (item) => ({
      payment_code: item.payment_code,
      payment_name: item.payment_name,
      receiving_account_code: item.receiving_account_code,
      receiving_account_name: item.receiving_account_name,
      payment_account_code: item.payment_account_code,
      payment_account_name: item.payment_account_name,
      description: item.description,
      issue_receipt_immediately: item.issue_receipt_immediately,
      send_to_payin: item.send_to_payin,
      is_active: item.is_active,
    }),
    toItem: (form, id) => ({ id, ...form }),
    validate: (form) => getFirstValidationError(paymentTypeFormSchema, form),
    entityLabel: 'ข้อมูล',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
  });
}
