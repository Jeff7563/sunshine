import { z } from 'zod';
import { createSetupEntityPageHook } from '@/regionAPI/hooks/createSetupEntityPageHook';
import { getFirstValidationError, requiredText } from '@/utils/schemas';
import { useCampaign } from './queries';
import type { CampaignItem, CampaignFormData } from './types';

const campaignFormSchema = z.object({
  code: requiredText('กรุณากรอกรหัสแคมเปญ ชื่อแคมเปญ และช่วงเวลา'),
  campaign_name: requiredText('กรุณากรอกรหัสแคมเปญ ชื่อแคมเปญ และช่วงเวลา'),
  start_time: requiredText('กรุณากรอกรหัสแคมเปญ ชื่อแคมเปญ และช่วงเวลา'),
  end_time: requiredText('กรุณากรอกรหัสแคมเปญ ชื่อแคมเปญ และช่วงเวลา'),
});

const INITIAL_FORM: CampaignFormData = {
  code: '',
  campaign_name: '',
  description: '',
  start_time: '',
  end_time: '',
  is_active: true,
};

export const useCampaignPage = createSetupEntityPageHook<CampaignItem, CampaignFormData>({
  useEntityHook: useCampaign,
  initialForm: INITIAL_FORM,
  idField: 'id',
  searchFields: ['code', 'campaign_name', 'description'],
  toFormData: (item) => ({
    code: item.code,
    campaign_name: item.campaign_name,
    description: item.description,
    start_time: item.start_time,
    end_time: item.end_time,
    is_active: item.is_active ?? true,
  }),
  toItem: (form, id) => ({ id, ...form }),
  validate: (form) => getFirstValidationError(campaignFormSchema, form),
  entityLabel: 'แคมเปญ',
  deleteConfirmText: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
});
