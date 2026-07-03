export interface BranchProductItem {
  id?: number;
  branch_id: number;
  product_id: number;
  category_id: number;
  product_name_th: string;
  product_name_en?: string;
  product_group?: string;
  warehouse_name?: string;
  storages: string[];
  is_active: boolean;
}

export interface BranchProductFormData {
  branch_id: number;
  product_id: number;
  category_id: number;
  product_name_th: string;
  product_group: string;
  warehouse_name: string;
  storages: string[];
  is_active: boolean;
}

export type StorageLocation = {
  id: number;
  value: string;
};

export interface BranchLookupItem {
  branch_id: number;
  branch_name: string;
}

export interface ProductLookupItem {
  product_id: number;
  product_name_th: string;
  product_name_en?: string;
}

export interface CategoryLookupItem {
  category_id: number;
  category_name: string;
}
