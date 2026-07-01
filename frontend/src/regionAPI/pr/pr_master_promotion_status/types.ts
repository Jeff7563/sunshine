export interface MasterPromotionStatusItem {
  id: number;
  master_promotion_status_id: number;
  master_promotion_status_code: string;
  master_promotion_status_name: string;
  master_promotion_status_remarks?: string;
  is_active?: boolean;
  isActive?: boolean;
}

export interface MasterPromotionStatusFormData {
  master_promotion_status_code: string;
  master_promotion_status_name: string;
  master_promotion_status_remarks: string;
  is_active: boolean;
}
