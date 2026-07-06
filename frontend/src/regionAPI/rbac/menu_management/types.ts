// Menu Management Types

export interface Menu {
  id: number;
  module_id?: number | null;
  code: string;
  name: string;
  path: string;
  icon: string;
  parent_id: number | null;
  order_num: number;
  menu_level: number;
  show_in_navbar: boolean;
  is_active: boolean;
  description?: string;
}

export interface CreateMenuRequest {
  ac_module_id: number;
  ac_menu_code: string;
  ac_menu_name: string;
  ac_parent_menu_id: number | null;
  ac_sort_order: number | null;
}

export interface UpdateMenuRequest {
  ac_module_id?: number;
  ac_menu_code?: string;
  ac_menu_name?: string;
  ac_parent_menu_id?: number | null;
  ac_sort_order?: number | null;
}
