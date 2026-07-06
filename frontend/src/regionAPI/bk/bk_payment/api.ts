import type { BkPaymentFormData, BkPaymentRecord } from './types';

/** Mock API — แทนที่ด้วย backend endpoints เมื่อพร้อม */
export const bkPaymentAPI = {
  list: async (): Promise<BkPaymentRecord[]> => [],

  create: async (form: BkPaymentFormData): Promise<BkPaymentRecord> => {
    console.log('Created payment', form);
    return { id: 0, ...form, branch_id: Number(form.branch_id) || 0, status: 'pending' } as BkPaymentRecord;
  },

  update: async (id: number, form: BkPaymentFormData): Promise<BkPaymentRecord> => {
    console.log('Updated payment', id, form);
    return { id, ...form, branch_id: Number(form.branch_id) || 0, status: 'pending' } as BkPaymentRecord;
  },

  delete: async (id: number): Promise<void> => {
    console.log('Deleted payment', id);
  },
};
