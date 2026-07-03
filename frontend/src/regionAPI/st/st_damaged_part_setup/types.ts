export type ItemCategoryType = 'vehicle' | 'spare_part' | 'freebie';

export interface DamagedPartItem {
  id?: number | string;  // Required by DataGrid component
  damaged_part_id: number;
  item_category: ItemCategoryType;
  code: string;
  name: string;
  remarks?: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface DamagedPartFormData {
  item_category: ItemCategoryType;
  code: string;
  name: string;
  remarks: string;
  is_active: boolean;
}

export interface DamagedPartApiResponse {
  damaged_part_id: number;
  item_category: ItemCategoryType;
  code: string;
  name: string;
  remarks?: string;
  is_active: boolean;
}

export interface DamagedPartApiPayload {
  item_category: ItemCategoryType;
  code: string;
  name: string;
  remarks?: string;
  is_active: boolean;
}
