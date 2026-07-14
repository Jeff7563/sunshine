import { z } from 'zod';
import { useSetupCrud } from '@/regionAPI/hooks/useSetupCrud';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import type { PaymentItemFormData, PaymentItemItem } from './types';

const paymentItemFormSchema = z.object({
  payment_item_code: requiredText('กรุณากรอกรหัสและชื่อรายการชำระเงิน'),
  payment_item_name: requiredText('กรุณากรอกรหัสและชื่อรายการชำระเงิน'),
});

export const INITIAL_PAYMENT_ITEM_FORM: PaymentItemFormData = {
  payment_item_code: '',
  payment_item_name: '',
  receiving_account_code: '',
  receiving_account_name: '',
  payment_account_code: '',
  payment_account_name: '',
  other_receivable_account_code: '',
  other_receivable_account_name: '',
  wht_percentage: '',
  description: '',
  includes_vat: false,
  is_expense_side: false,
  show_paid_on_behalf_of_finance: false,
  is_registration_fee: false,
  is_active: true,
};

export function usePaymentItemPage() {
  return useSetupCrud<PaymentItemItem, PaymentItemFormData>({
    initialData: [],
    initialForm: INITIAL_PAYMENT_ITEM_FORM,
    storageKey: 'bk_payment_item_setup',
    idField: 'id',
    searchFields: ['payment_item_code', 'payment_item_name'],
    toFormData: (item) => ({
      payment_item_code: item.payment_item_code,
      payment_item_name: item.payment_item_name,
      receiving_account_code: item.receiving_account_code,
      receiving_account_name: item.receiving_account_name,
      payment_account_code: item.payment_account_code,
      payment_account_name: item.payment_account_name,
      other_receivable_account_code: item.other_receivable_account_code,
      other_receivable_account_name: item.other_receivable_account_name,
      wht_percentage: item.wht_percentage,
      description: item.description,
      includes_vat: item.includes_vat,
      is_expense_side: item.is_expense_side,
      show_paid_on_behalf_of_finance: item.show_paid_on_behalf_of_finance,
      is_registration_fee: item.is_registration_fee,
      is_active: item.is_active,
    }),
    toItem: (form, id) => ({ id, ...form }),
    validate: (form) => getFirstValidationError(paymentItemFormSchema, form),
    entityLabel: 'ข้อมูล',
    deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
  });
}
