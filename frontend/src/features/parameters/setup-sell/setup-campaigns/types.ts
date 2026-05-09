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
}

export type CampaignItem = CampaignResult;
