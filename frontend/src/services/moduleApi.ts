import api from './api';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface AccessibleMenuItem {
  menu_code: string;
  menu_name: string;
  route_path?: string | null;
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
  modules: UserModule[];
  roleCodes: string[];
}

export interface UserModule {
  id: number;
  group_id?: number | null;
  group_name?: string;
  name: string;
  code: string;
  path: string;
  icon: string;
  order_num: number;
  parent_id: number | null;
  module_level: number;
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
  children?: UserModule[];
}

const normalizeRoutePath = (routePath?: string | null, name?: string | null, code?: string | null): string => {
  if (typeof routePath === 'string' && routePath.trim().length > 0) {
    return routePath.trim();
  }

  const source = (name || code || '').toLowerCase().trim();
  if (!source) return '/dashboard';
  return `/${source.replace(/[^a-z0-9\s_-]/g, '').replace(/\s+/g, '-')}`;
};

const toPermissions = (codes: string[]): UserModule['permissions'] => {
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

const buildUserModules = (menus: AccessibleMenuItem[]): UserModule[] => {
  const visibleMenus = menus.filter((m) => toPermissions(m.permissions).view);
  const codeToIndex = new Map<string, number>();
  visibleMenus.forEach((m, i) => codeToIndex.set(m.menu_code, i));

  const nodes: UserModule[] = visibleMenus.map((m, i) => {
    const parentIndex = m.parent_menu_code ? codeToIndex.get(m.parent_menu_code) : undefined;
    return {
      id: i + 1,
      group_id: null,
      group_name: m.module_name ?? undefined,
      name: m.menu_name,
      code: m.menu_code,
      path: normalizeRoutePath(m.route_path, m.menu_name, m.menu_code),
      icon: 'TbLayoutGrid',
      order_num: m.sort_order ?? i + 1,
      parent_id: parentIndex !== undefined ? parentIndex + 1 : null,
      module_level: m.parent_menu_code ? 2 : 1,
      show_in_navbar: true,
      is_active: true,
      permissions: toPermissions(m.permissions),
      children: [],
    };
  });

  const codeToNode = new Map<string, UserModule>();
  nodes.forEach((node) => codeToNode.set(node.code, node));

  const roots: UserModule[] = [];
  nodes.forEach((node) => {
    const source = visibleMenus[node.id - 1];
    const parentCode = source?.parent_menu_code?.trim();
    if (parentCode) {
      const parentNode = codeToNode.get(parentCode);
      if (parentNode) {
        parentNode.children = [...(parentNode.children || []), node];
        return;
      }
    }
    roots.push(node);
  });

  const sortTree = (items: UserModule[]): UserModule[] => {
    return [...items]
      .sort((a, b) => (a.order_num ?? 0) - (b.order_num ?? 0))
      .map((item) => ({
        ...item,
        children: item.children ? sortTree(item.children) : undefined,
      }));
  };

  return sortTree(roots);
};

export const moduleApi = {
  getAccessibleSession: async (): Promise<AccessibleSession> => {
    try {
      const res = await api.get<ApiResponse<AccessibleMenusPayload>>('/api/auth/accessible-menus');
      const payload = res.data?.data;
      const menus: AccessibleMenuItem[] = payload?.menus ?? [];
      const roleCodes = Array.isArray(payload?.role_codes)
        ? payload.role_codes.map((code) => String(code).trim().toUpperCase()).filter(Boolean)
        : [];

      return {
        modules: buildUserModules(menus),
        roleCodes,
      };
    } catch (error: any) {
      const serverMessage = error?.response?.data?.message;
      const status = error?.response?.status;
      const detail = serverMessage || error?.message || 'Unknown error while loading modules';
      console.error('Failed to fetch accessible session:', { status, detail, error });
      throw new Error(`โหลดโมดูลไม่สำเร็จ (${status ?? 'N/A'}): ${detail}`);
    }
  },

  getUserModules: async (): Promise<UserModule[]> => {
    const session = await moduleApi.getAccessibleSession();
    return session.modules;
  },
};

export default moduleApi;