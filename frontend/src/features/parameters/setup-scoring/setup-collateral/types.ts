export interface CollateralFormData {
  description: string;
  score: number | null;
  is_active?: boolean;
}

export interface CollateralResult extends CollateralFormData {
  id: number;
}

export type CollateralItem = CollateralResult;
