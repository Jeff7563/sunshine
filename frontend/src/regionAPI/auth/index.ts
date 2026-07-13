// RegionAPI: Module exports
// File: auth\index.ts
// Purpose: Re-export API, hooks, and types for convenient imports.

import { requestJson } from '../shared';
import type {
  Account,
  AccessibleMenuItem,
  BackendAccessibleMenusPayload,
  BackendProfileResponse,
  AccessibleSession,
  ApiResponse,
  AuthSession,
  LoginCredentials,
  LoginPayload,
  UserModule,
  UserCompanyDto,
} from './types';
import { normalizeRoleCodes } from './roleCodes';
import { resolveMenuDisplayName } from './menuDisplayLabels';

const unwrapData = <T>(payload: ApiResponse<T> | T): T => {
  if (payload && typeof payload === 'object' && 'data' in (payload as Record<string, unknown>)) {
    return ((payload as ApiResponse<T>).data ?? payload) as T;
  }

  return payload as T;
};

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
    edit_date: s.has('EDIT_DATE'),
  };
};

const mapBackendModule = (module: UserModule): UserModule => ({
  ...module,
  name: resolveMenuDisplayName(module.name, module.path),
  children: Array.isArray(module.children) ? module.children.map(mapBackendModule) : undefined,
});

const mapBackendModules = (modules: UserModule[] | undefined): UserModule[] => {
  if (!Array.isArray(modules)) return [];
  return modules.map(mapBackendModule);
};

const toAccount = (payload: BackendProfileResponse | null | undefined): Account | null => {
  if (!payload) return null;

  return {
    acc_id: payload.acc_id ?? null,
    ukh_id: payload.ukh_id ?? null,
    dep_id: payload.dep_id ?? null,
    company_os_id: payload.company_os_id ?? null,
    branch_id: payload.branch_id ?? undefined,
    branch_code: payload.branch_code ?? undefined,
    branch_name: payload.branch_name ?? undefined,
    acc_user: payload.acc_user ?? null,
    acc_fname: payload.acc_fname ?? null,
    acc_lname: payload.acc_lname ?? null,
    nickname: payload.nickname ?? null,
    department: payload.department ?? null,
    department_key: payload.department_key ?? undefined,
    role_codes: Array.isArray(payload.role_codes) ? payload.role_codes : [],
    companies: [],
  };
};

const buildUserModules = (menus: AccessibleMenuItem[]): UserModule[] => {
  const menuByCode = new Map<string, AccessibleMenuItem>();
  menus.forEach((menu) => menuByCode.set(menu.menu_code, menu));

  const includedCodes = new Set<string>();

  menus.forEach((menu) => {
    if (!toPermissions(menu.permissions).view) {
      return;
    }

    let current: AccessibleMenuItem | undefined = menu;
    while (current) {
      includedCodes.add(current.menu_code);

      const parentCode: string | undefined = current.parent_menu_code?.trim();
      current = parentCode ? menuByCode.get(parentCode) : undefined;
    }
  });

  const visibleMenus = menus.filter((m) => includedCodes.has(m.menu_code));
  const codeToIndex = new Map<string, number>();
  visibleMenus.forEach((m, i) => codeToIndex.set(m.menu_code, i));

  const nodes: UserModule[] = visibleMenus.map((m, i) => {
    const parentIndex = m.parent_menu_code ? codeToIndex.get(m.parent_menu_code) : undefined;
    const path = normalizeRoutePath(m.route_path, m.menu_name, m.menu_code);
    return {
      id: i + 1,
      group_id: null,
      group_name: m.module_name ?? undefined,
      name: resolveMenuDisplayName(m.menu_name, path),
      code: m.menu_code,
      path,
      icon: m.icon || 'TbLayoutGrid',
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

const getAccessibleSession = async (tokenOverride?: string): Promise<AccessibleSession> => {
  const payload = unwrapData(
    await requestJson<ApiResponse<BackendAccessibleMenusPayload> | BackendAccessibleMenusPayload>(
      '/api/auth/accessible-menus',
      {
        method: 'GET',
        headers: tokenOverride ? { Authorization: `Bearer ${tokenOverride}` } : {},
      },
      'Failed to fetch accessible menus'
    )
  );

  const menus: AccessibleMenuItem[] = Array.isArray(payload?.menus) ? payload.menus : [];
  const roleCodes = Array.isArray(payload?.role_codes) ? normalizeRoleCodes(payload.role_codes) : [];

  return {
    modules: buildUserModules(menus),
    roleCodes,
  };
};

const getProfile = async (tokenOverride?: string): Promise<Account> => {
  const payload = unwrapData(
    await requestJson<ApiResponse<BackendProfileResponse> | BackendProfileResponse>(
      '/api/auth/profile',
      {
        method: 'GET',
        headers: tokenOverride ? { Authorization: `Bearer ${tokenOverride}` } : {},
      },
      'Failed to fetch profile'
    )
  );

  const account = toAccount(payload);
  if (!account) {
    throw new Error('No profile received');
  }

  return account;
};

const login = async (credentials: LoginCredentials): Promise<AuthSession> => {
  const loginResponse = unwrapData(
    await requestJson<ApiResponse<LoginPayload> | LoginPayload>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({
          username: credentials.username,
          password: credentials.password,
          company_os_id: credentials.company_os_id,
        }),
      },
      'Login failed'
    )
  );

  const token = loginResponse?.token ?? loginResponse?.uiukhtoken;
  if (!token) {
    throw new Error('Login succeeded but token was not returned');
  }

  let account: Account | null = null;
  try {
    if (loginResponse?.user) {
      account = {
        acc_id: loginResponse.user.user_id,
        acc_user: loginResponse.user.username,
        acc_fname: loginResponse.user.first_name ?? null,
        acc_lname: loginResponse.user.last_name ?? null,
        branch_id: loginResponse.user.branch_id ?? undefined,
        branch_name: loginResponse.user.branch_name ?? undefined,
        role_codes: Array.isArray(loginResponse.role_codes) ? normalizeRoleCodes(loginResponse.role_codes) : [],
        companies: Array.isArray(loginResponse.user.companies) ? loginResponse.user.companies : [],
      };
    }
    if (!account) {
      account = await getProfile(token ?? undefined);
    }
  } catch {
    // Keep login successful even when profile fails.
  }

  let modules: UserModule[] = [];
  let roleCodes: string[] = [];
  try {
    if (Array.isArray(loginResponse?.modules) && loginResponse.modules.length > 0) {
      modules = mapBackendModules(loginResponse.modules);
      roleCodes = Array.isArray(loginResponse.role_codes) ? normalizeRoleCodes(loginResponse.role_codes) : [];
    } else {
      const session = await getAccessibleSession(token ?? undefined);
      modules = session.modules;
      roleCodes = session.roleCodes;
    }
  } catch {
    // Keep login successful even when menus fail.
  }

  return { token, account, modules, roleCodes };
};

const logout = async (): Promise<void> => {
  await requestJson<unknown>(
    '/api/auth/logout',
    {
      method: 'POST',
    },
    'Logout failed'
  );
};

const getCompaniesByUsername = async (username: string): Promise<UserCompanyDto[]> => {
  if (!username.trim()) return [];
  try {
    const payload = unwrapData(
      await requestJson<ApiResponse<UserCompanyDto[]> | UserCompanyDto[]>(
        `/api/auth/companies-by-username?username=${encodeURIComponent(username.trim())}`,
        {
          method: 'GET',
        },
        'Failed to fetch user companies',
        // lookup แบบ soft: ฟังก์ชันนี้ catch แล้วคืน [] เองอยู่แล้ว
        // จึงห้าม redirect ทั้งหน้าไป /status/:code เมื่อ backend สะดุด
        // (ไม่งั้นหน้า login จะเด้ง 503 แทนที่จะแค่โชว์บริษัทว่าง)
        { redirectOnError: false }
      )
    );
    return Array.isArray(payload) ? payload : [];
  } catch (e) {
    console.error(e);
    return [];
  }
};

export const authRegionAPI = {
  login,
  logout,
  getProfile,
  getAccessibleSession,
  getCompaniesByUsername,
};
