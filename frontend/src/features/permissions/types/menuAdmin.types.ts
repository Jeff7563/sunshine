export type AcModule = {
  module_id: number;
  module_code: string;
  module_name: string;
  icon_name?: string | null;
  sort_order: number;
  is_active: boolean;
};

export type AdminMenu = {
  menu_id: number;
  module_id: number;
  menu_code: string;
  menu_name: string;
  route_path?: string | null;
  icon_name?: string | null;
  parent_menu_id?: number | null;
  sort_order: number;
  is_visible: boolean;
};

export type CreateModuleInput = {
  module_code: string;
  module_name: string;
  icon_name?: string;
  sort_order?: number;
};

export type CreateMenuInput = {
  module_id: number;
  menu_code: string;
  menu_name: string;
  route_path?: string;
  icon_name?: string;
  parent_menu_id?: number | null;
  sort_order?: number;
  is_visible?: boolean;
};
