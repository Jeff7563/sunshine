import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { slExpenseEntryAPI } from './api';
import type { SlExpenseEntryFormData, SlExpenseEntryRecord } from './types';

export const useSlExpenseEntry = createCrudEntityHook<SlExpenseEntryFormData, SlExpenseEntryRecord>(
  slExpenseEntryAPI,
  'ไม่สามารถดึงข้อมูลรายการค่าใช้จ่ายได้',
);

export { useSlExpenseEntry as useExpenseEntry };
