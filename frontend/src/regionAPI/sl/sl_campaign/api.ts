import { createSetupSellCrudApi } from '../setup_sell_crud';
import type { SlCampaignFormData, SlCampaignRecord } from './types';

export const slCampaignAPI = createSetupSellCrudApi<SlCampaignFormData, SlCampaignRecord>(
  'campaigns',
  'campaigns',
);

export { slCampaignAPI as campaignApi };
