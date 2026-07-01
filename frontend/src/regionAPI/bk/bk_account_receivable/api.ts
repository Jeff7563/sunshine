import type { ARSetupFormData } from '@/utils/validation';
import type { BkAccountReceivableRecord } from './types';

/** Mock API — แทนที่ด้วย backend endpoints เมื่อพร้อม */
export const bkAccountReceivableAPI = {
  list: async (): Promise<BkAccountReceivableRecord[]> => [],

  create: async (form: ARSetupFormData): Promise<BkAccountReceivableRecord> => {
    console.log('Created', form);
    return { id: 0, ...form } as BkAccountReceivableRecord;
  },

  update: async (id: number, form: ARSetupFormData): Promise<BkAccountReceivableRecord> => {
    console.log('Updated', id, form);
    return { id, ...form } as BkAccountReceivableRecord;
  },

  delete: async (id: number): Promise<void> => {
    console.log('Deleted', id);
  },
};
