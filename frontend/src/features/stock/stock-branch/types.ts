export interface BranchItem {
  id: number;
  branch_id?: number;
  branch_code: string;
  branch_name: string;
  address: string;
  is_active: boolean;
}

export interface BranchFormData {
  branch_code: string;
  branch_name: string;
  address: string;
  is_active: boolean;
}

export type StockBranch = BranchItem;
