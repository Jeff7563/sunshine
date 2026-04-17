export interface PermissionMenu {
  id: number;
  name: string;
  code: string;
  path: string;
  icon?: string;
  order_num: number;
  parent_id: number | null;
}

export interface MenuTreeItem extends PermissionMenu {
  children: PermissionMenu[];
}

export interface PermissionAccount {
  acc_id: number;
  acc_user: string;
  acc_fname: string;
  acc_lname: string;
  acc_duty: string;
  acc_status?: string;
  on_off?: string;
  email?: string;
}

export interface PermissionFlags {
  can_view: boolean;
  can_create: boolean;
  can_update: boolean;
  can_delete: boolean;
  can_export: boolean;
  can_print: boolean;
  can_approve: boolean;
}

export interface AccountPermission extends PermissionFlags {
  menu_id: number;
  menu_code: string;
  menu_name: string;
}

export interface AccountPermissionPayload {
  acc_user: string;
  permissions: Array<PermissionFlags & { menu_id: number }>;
}