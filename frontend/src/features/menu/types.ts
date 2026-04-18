// Menu Management Types

export interface Menu {
  id: number;
  code: string;
  name: string;
  path: string;
  icon: string;
  parent_id: number | null;
  order_num: number;
  is_active: boolean;
  description?: string;
}

export interface CreateMenuRequest {
  code: string;
  name: string;
  path: string;
  icon: string;
  parent_id: number | null;
  order_num: number;
  description?: string;
  is_active?: boolean;
}

export interface UpdateMenuRequest extends CreateMenuRequest {
  is_active: boolean;
}
