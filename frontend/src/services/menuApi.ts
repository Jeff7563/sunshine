import api from './api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface AccessControlMenuItem {
  ac_menu_id: number;
  ac_module_id?: number | null;
  ac_menu_code?: string | null;
  ac_menu_name?: string | null;
  ac_parent_menu_id?: number | null;
  ac_sort_order?: number | null;
}

interface AccessControlModuleItem {
  ac_module_id: number;
  ac_module_code?: string | null;
  ac_module_name?: string | null;
  ac_sort_order?: number | null;
}

interface AccessibleMenuItem {
  menu_code: string;
  menu_name: string;
  permissions: string[];
}

interface AccessibleMenusPayload {
  subject_id: string;
  role_codes: string[];
  menus: AccessibleMenuItem[];
}

const DEVOPS_ONLY_PATHS = new Set(['/administration', '/permissions', '/menu-management']);

const isForbiddenError = (error: unknown): boolean => {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'status' in error &&
      (error as { status?: number }).status === 403
  );
};

/**
 * ข้อมูลเมนูของ User (พร้อมสิทธิ์การเข้าถึง)
 */
export interface UserMenu {
  id: number;
  module_id?: number | null;
  module_name?: string;
  name: string;
  code: string;
  path: string;
  icon: string;
  order_num: number;
  parent_id: number | null;
  menu_level: number;
  show_in_navbar: boolean;
  is_active: boolean;
  permissions: {
    view: boolean;
    create: boolean;
    update: boolean;
    cancel: boolean;
    export: boolean;
    print: boolean;
  };
  children?: UserMenu[];
}

const mapMenuToPath = (code?: string | null, name?: string | null): string => {
  const menuCode = (code || '').toUpperCase().trim();

  const byCode: Record<string, string> = {
    OG_SETUP_COMPANY: '/setup-product',
    ACC_MODULES: '/administration',
    ACC_MENUS: '/menu-management',
    ACC_PERMISSIONS: '/permissions',
    ACC_ROLES: '/permissions',
    ACC_ROLE_PERMISSIONS: '/permissions',
    ACC_DEPARTMENTS: '/administration',
    ACC_ROLE_TEMPLATES: '/administration',
    ACC_ROLE_TEMPLATE_PERMISSIONS: '/administration',
    ACC_ACCOUNTS: '/accounts',
    ACC_ACCOUNT_ROLES: '/accounts',
    ADMIN_DASHBOARD: '/dashboard',
    ADMIN_SETTINGS: '/administration',
    ADMIN_AUDIT_LOG: '/administration',
  };

  if (menuCode && byCode[menuCode]) {
    return byCode[menuCode];
  }

  const source = (code || name || '').toLowerCase().trim();
  if (!source) {
    return '/dashboard';
  }

  const normalized = source
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/\s+/g, '-');

  return `/${normalized}`;
};

const toPermissions = (codes: string[]): UserMenu['permissions'] => {
  const normalized = new Set(codes.map((code) => code.toUpperCase()));

  return {
    view: normalized.has('VIEW'),
    create: normalized.has('CREATE'),
    update: normalized.has('UPDATE'),
    cancel: normalized.has('CANCEL'),
    export: normalized.has('EXPORT'),
    print: normalized.has('PRINT'),
  };
};

const mapToUserMenu = (
  item: AccessControlMenuItem,
  permissions: UserMenu['permissions'],
  moduleName?: string
): UserMenu => {
  const hasParent = item.ac_parent_menu_id !== null && item.ac_parent_menu_id !== undefined;

  return {
    id: item.ac_menu_id,
    module_id: item.ac_module_id ?? null,
    module_name: moduleName,
    name: item.ac_menu_name || item.ac_menu_code || 'Untitled Menu',
    code: item.ac_menu_code || `MENU_${item.ac_menu_id}`,
    path: mapMenuToPath(item.ac_menu_code, item.ac_menu_name),
    icon: 'TbLayoutGrid',
    order_num: item.ac_sort_order ?? 0,
    parent_id: item.ac_parent_menu_id ?? null,
    menu_level: hasParent ? 2 : 1,
    show_in_navbar: true,
    is_active: true,
    permissions,
  };
};

/**
 * API Service สำหรับจัดการเมนู
 */
export const menuApi = {
  /**
   * ดึงเมนูของผู้ใช้ปัจจุบัน
   * Backend ใหม่ใช้ endpoint /ac/menus (response ห่อด้วย ApiResponse)
   */
  getUserMenus: async (): Promise<UserMenu[]> => {
    try {
      const accessibleRes = await api.get<ApiResponse<AccessibleMenusPayload>>('/auth/accessible-menus');
      const [structureRes, modulesRes] = await Promise.all([
        api.get<ApiResponse<AccessControlMenuItem[]>>('/ac/menus').catch((error) => {
          if (isForbiddenError(error)) {
            return null;
          }
          throw error;
        }),
        api.get<ApiResponse<AccessControlModuleItem[]>>('/ac/modules').catch((error) => {
          if (isForbiddenError(error)) {
            return null;
          }
          throw error;
        }),
      ]);

      const accessibleMenus = Array.isArray(accessibleRes.data?.data?.menus)
        ? accessibleRes.data?.data?.menus
        : [];
      const modulesData = modulesRes && Array.isArray(modulesRes.data?.data)
        ? modulesRes.data.data
        : [];
      const rawMenus = structureRes && Array.isArray(structureRes.data?.data)
        ? structureRes.data.data
        : accessibleMenus.map((item, index) => ({
            ac_menu_id: index + 1,
            ac_module_id: null,
            ac_menu_code: item.menu_code,
            ac_menu_name: item.menu_name,
            ac_parent_menu_id: null,
            ac_sort_order: index + 1,
          }));
      const moduleNameById = new Map<number, string>();
      for (const mod of modulesData) {
        moduleNameById.set(
          mod.ac_module_id,
          mod.ac_module_name || mod.ac_module_code || `Module ${mod.ac_module_id}`
        );
      }
      const roleCodes = Array.isArray(accessibleRes.data?.data?.role_codes)
        ? accessibleRes.data?.data?.role_codes.map((code) => String(code).toUpperCase())
        : [];
      const isDevOps = roleCodes.includes('DEVOPS') || roleCodes.includes('DEVOS');

      const permissionsByCode = new Map<string, UserMenu['permissions']>();
      for (const item of accessibleMenus) {
        permissionsByCode.set(item.menu_code, toPermissions(item.permissions || []));
      }

      return rawMenus
        .filter((item) => {
          const code = item.ac_menu_code || '';
          const perms = permissionsByCode.get(code);
          return !!perms?.view;
        })
        .map((item) => {
          const code = item.ac_menu_code || '';
          const perms = permissionsByCode.get(code) || {
            view: false,
            create: false,
            update: false,
            cancel: false,
            export: false,
            print: false,
          };

          const moduleName =
            typeof item.ac_module_id === 'number'
              ? moduleNameById.get(item.ac_module_id)
              : undefined;

          return mapToUserMenu(item, perms, moduleName);
        })
        .filter((menu) => {
          if (isDevOps) {
            return true;
          }
          return !DEVOPS_ONLY_PATHS.has(menu.path);
        });
    } catch (error) {
      console.error('Failed to fetch user menus:', error);
      return [];
    }
  },
};

export default menuApi;
