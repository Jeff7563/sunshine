export interface ActivityFormData {
  activity_code: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  is_active?: boolean;
}

export interface ActivityResult extends ActivityFormData {
  id: number;
}

export type ActivityItem = ActivityResult;
