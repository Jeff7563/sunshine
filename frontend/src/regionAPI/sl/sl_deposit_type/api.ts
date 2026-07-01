import { createSetupSellCrudApi } from '../setup_sell_crud';
import type { SlDepositTypeFormData, SlDepositTypeRecord } from './types';

export const slDepositTypeAPI = createSetupSellCrudApi<SlDepositTypeFormData, SlDepositTypeRecord>(
  'deposit-types',
  'deposit types',
);

export { slDepositTypeAPI as depositTypeApi };
