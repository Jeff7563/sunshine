import { createSetupSellCrudApi } from '../setup_sell_crud';
import type { SlOtherWorkFormData, SlOtherWorkRecord } from './types';

export const slOtherWorkAPI = createSetupSellCrudApi<SlOtherWorkFormData, SlOtherWorkRecord>(
  'other-work',
  'other work items',
);

export { slOtherWorkAPI as otherWorkApi };
