import { createCrudEntityHook } from '@/regionAPI/hooks/createCrudEntityHook';
import { slCampaignAPI } from './api';
import type { SlCampaignFormData, SlCampaignRecord } from './types';

export const useSlCampaign = createCrudEntityHook<SlCampaignFormData, SlCampaignRecord>(
  slCampaignAPI,
  'ไม่สามารถดึงข้อมูลแคมเปญได้',
);

export { useSlCampaign as useCampaign };