export interface CampaignFormData {
  code: string;
  campaign_name: string;
  description: string;
  start_time: string;
  end_time: string;
  is_active?: boolean;
}

export interface CampaignResult extends CampaignFormData {
  id: number;
  code: string;
  campaign_name: string;
  description: string;
  start_time: string;
  end_time: string;
  is_active?: boolean;
}

export type CampaignItem = CampaignResult;
