import api from './api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface AccessibleMenuItem {
  menu_code: string;
  menu_name: string;
  permissions: string[];
  parent_menu_code?: string | null;
  module_name?: string | null;
  sort_order?: number | null;
}

interface AccessibleMenusPayload {
  ukh_id: number;
  role_codes: string[];
  menus: AccessibleMenuItem[];
}

export interface AccessibleSession {
  menus: UserMenu[];
  roleCodes: string[];
}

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
  const source = (name || code || '').toLowerCase().trim();
  if (!source) return '/dashboard';
  return `/${source.replace(/[^a-z0-9\s_-]/g, '').replace(/\s+/g, '-')}`;
};

const toPermissions = (codes: string[]): UserMenu['permissions'] => {
  const s = new Set(codes.map((c) => c.toUpperCase()));
  return {
    view: s.has('VIEW'),
    create: s.has('CREATE'),
    update: s.has('UPDATE'),
    cancel: s.has('CANCEL'),
    export: s.has('EXPORT'),
    print: s.has('PRINT'),
  };
};

const buildUserMenus = (menus: AccessibleMenuItem[]): UserMenu[] => {
  const codeToIndex = new Map<string, number>();
  menus.forEach((m, i) => codeToIndex.set(m.menu_code, i));

  return menus
    .filter((m) => toPermissions(m.permissions).view)
    .map((m, i) => {
      const parentIndex = m.parent_menu_code ? codeToIndex.get(m.parent_menu_code) : undefined;
      return {
        id: i + 1,
        module_id: null,
        module_name: m.module_name ?? undefined,
        name: m.menu_name,
        code: m.menu_code,
        path: mapMenuToPath(m.menu_code, m.menu_name),
        icon: 'TbLayoutGrid',
        order_num: m.sort_order ?? i + 1,
        parent_id: parentIndex !== undefined ? parentIndex + 1 : null,
        menu_level: m.parent_menu_code ? 2 : 1,
        show_in_navbar: true,
        is_active: true,
        permissions: toPermissions(m.permissions),
      };
    });
};

export const menuApi = {
  getAccessibleSession: async (): Promise<AccessibleSession> => {
    try {
      const res = await api.get<ApiResponse<AccessibleMenusPayload>>('/auth/accessible-menus');
      const payload = res.data?.data;
      const menus: AccessibleMenuItem[] = payload?.menus ?? [];
      const roleCodes = Array.isArray(payload?.role_codes)
        ? payload.role_codes.map((code) => String(code).trim().toUpperCase()).filter(Boolean)
        : [];

      return {
        menus: buildUserMenus(menus),
        roleCodes,
      };
    } catch (error: any) {
      const serverMessage = error?.response?.data?.message;
      const status = error?.response?.status;
      const detail = serverMessage || error?.message || 'Unknown error while loading menus';
      console.error('Failed to fetch accessible session:', { status, detail, error });
      throw new Error(`โหลดเมนูไม่สำเร็จ (${status ?? 'N/A'}): ${detail}`);
    }
  },

  getUserMenus: async (): Promise<UserMenu[]> => {
    const session = await menuApi.getAccessibleSession();
    return session.menus;
  },
};

export default menuApi;
