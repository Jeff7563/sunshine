import http from '@/middleware/http';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface MenuResponse {
  menu_id: number;
  parent_id: number | null;
  module_id: number | null;
  ac_modules_id?: number | null;
  menu_code: string;
  menu_name: string;
  resource_type: string | null;
  route_path: string | null;
  icon: string | null;
  sort_order: number;
  description: string | null;
  is_active: boolean;
  role_ids: number[] | null;
  actions: string[] | null;
}

interface MyMenusResponse {
  menus: MenuResponse[];
  role_codes: string[];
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
    /** สิทธิ์แก้ไขวันที่/เวลาเอกสารในหน้านั้น (action code: EDIT_DATE) */
    edit_date: boolean;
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
    edit_date: s.has('EDIT_DATE'),
  };
};

const buildUserMenus = (menus: MenuResponse[]): UserMenu[] => {
  return menus.map((m, i) => {
    const acts = m.actions || [];
    return {
      id: m.menu_id,
      module_id: m.module_id ?? m.ac_modules_id ?? null,
      module_name: undefined,
      name: m.menu_name,
      code: m.menu_code,
      path: m.route_path || mapMenuToPath(m.menu_code, m.menu_name),
      icon: m.icon || 'TbLayoutGrid',
      order_num: m.sort_order ?? i + 1,
      parent_id: m.parent_id,
      menu_level: m.parent_id ? 2 : 1,
      show_in_navbar: true,
      is_active: m.is_active,
      permissions: toPermissions(acts),
    };
  });
};

export const myMenusAPI = {
  getAccessibleSession: async (): Promise<AccessibleSession> => {
    try {
      const res = await http.get<ApiResponse<MyMenusResponse>>('/api/rbac/my-menus');
      const payload = res.data?.data;
      const menus: MenuResponse[] = payload?.menus ?? [];
      const roleCodes = Array.isArray(payload?.role_codes)
        ? payload.role_codes.map((code) => String(code).trim().toUpperCase()).filter(Boolean)
        : [];

      return {
        menus: buildUserMenus(menus),
        roleCodes,
      };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string }; status?: number }; message?: string };
      const serverMessage = err?.response?.data?.message;
      const status = err?.response?.status;
      const detail = serverMessage || err?.message || 'Unknown error while loading menus';
      console.error('Failed to fetch accessible session:', { status, detail, error });
      throw new Error(`โหลดเมนูไม่สำเร็จ (${status ?? 'N/A'}): ${detail}`);
    }
  },

  getUserMenus: async (): Promise<UserMenu[]> => {
    const session = await myMenusAPI.getAccessibleSession();
    return session.menus;
  },
};

export default myMenusAPI;
