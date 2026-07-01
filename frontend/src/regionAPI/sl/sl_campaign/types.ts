export interface SlCampaignFormData {
  code: string;
  campaign_name: string;
  description: string;
  start_time: string;
  end_time: string;
  is_active?: boolean;
}

export interface SlCampaignRecord extends SlCampaignFormData {
  id: number;
}

export type CampaignFormData = SlCampaignFormData;
export type CampaignItem = SlCampaignRecord;
export type CampaignResult = SlCampaignRecord;
