export interface CollateralFormData {
  collateral_code: string | number;
  description: string;
  score: number | null;
  is_active?: boolean;
}

export interface CollateralResult extends CollateralFormData {
  id: number;
  collateral_code: string | number;
}

export type CollateralItem = CollateralResult;
