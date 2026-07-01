import { createSetupSellCrudApi } from '../setup_sell_crud';
import type { SlExpenseEntryFormData, SlExpenseEntryRecord } from './types';

export const slExpenseEntryAPI = createSetupSellCrudApi<SlExpenseEntryFormData, SlExpenseEntryRecord>(
  'expense-entries',
  'expense entries',
);

export { slExpenseEntryAPI as expenseEntryApi };
