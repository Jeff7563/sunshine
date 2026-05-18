import type { PermissionCatalogItem, UserMenuActionPermissionItem, UserMenuVisibilityItem } from './permission.types';

export type ActionColumn = {
  actionCode: string;
  label: string;
};

export type CombinedPermissionRow = {
  menu_id: number;
  menu_name: string;
  menu_code: string;
  visibility?: UserMenuVisibilityItem;
  byAction: Map<string, UserMenuActionPermissionItem>;
};

export type SaveSummary = {
  success: number;
  failed: number;
};

export type UsePermissionDraftsArgs = {
  selectedUser: { ukh_id: number } | null;
  menuVisibility: UserMenuVisibilityItem[];
  menuActionPermissions: UserMenuActionPermissionItem[];
  permissionCatalog: PermissionCatalogItem[];
  setUserMenuVisibility: (
    ukh_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean,
    options?: {
      skipReload?: boolean;
      skipFlash?: boolean;
    },
  ) => Promise<void>;
  setUserMenuActionPermission: (
    ukh_id: number,
    menu_id: number,
    permission_id: number,
    is_allow: boolean,
    options?: {
      skipReload?: boolean;
      skipFlash?: boolean;
    },
  ) => Promise<void>;
  refreshSelectedUserAccess: (ukh_id: number) => Promise<void>;
};
