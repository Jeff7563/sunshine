import type { StockCostFormData } from '@/regionAPI/st/st_stock_cost/types';

export const emptyCostForm: StockCostFormData = {
  cost_code: '',
  receive_ref_no: '',
  record_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0,
  supplier_id: '',
  creditor_name: '',
  receiver_id: '',
  delivery_no: '',
  delivery_date: '',
  payment_type: 2,
  credit_days: 0,
  due_date: '',
  tax_invoice_no: '',
  tax_invoice_date: '',
  tax_received_date: '',
  vat_rate: 7,
  status: 'pending',
  note: '',
  amount_before_tax: 0,
  vat_amount: 0,
  total_amount_inc_tax: 0,
};

export const createCostFormWithUser = (userName: string): StockCostFormData => ({
  ...emptyCostForm,
  created_by: userName,
});

export function computeDueDate(formData: Pick<StockCostFormData, 'delivery_date' | 'record_date' | 'credit_days'>): string {
  const startDate = formData.delivery_date || formData.record_date;
  if (!startDate || !formData.credit_days) return startDate || '';
  const d = new Date(startDate);
  d.setDate(d.getDate() + Number(formData.credit_days));
  return d.toISOString().split('T')[0] ?? '';
}
