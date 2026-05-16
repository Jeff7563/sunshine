export interface Brand {
  id: number | string;
  name: string;
  updatedDate?: string;
  updatedUser?: string;
}

export interface ProductGroup {
  id: number | string;
  group_code: string;
  group_name: string;
  is_active: boolean;
}

export interface ProductMaster {
  id: string;
  nameTh: string;
  nameEn?: string;
  group: number | string;
  brand: number | string;
  model?: string;
  unitTh: string;
  buyPrice: number;
  sellPrice1: number;
  supplier?: string;
  is_active: boolean;
}

export interface BranchProduct {
  id: number | string;
  branchId: number | string;
  branchName: string;
  code: string;
  name: string;
  stock: number;
  buyPrice: number;
  sellPrice: number;
}
