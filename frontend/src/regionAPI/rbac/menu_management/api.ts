import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { RbacModule } from '../types';
import type { CreateMenuRequest, Menu, UpdateMenuRequest } from './types';

type HttpErrorLike = Error & {
  status?: number;
  message?: string;
};

interface RbacMenuRow {
  menu_id: number;
  module_id?: number | null;
  menu_code?: string | null;
  menu_name?: string | null;
  parent_id?: number | null;
  parent_resource_id?: number | null;
  route_path?: string | null;
  icon?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
}

export interface MenuModule {
  id: number;
  code: string;
  name: string;
  sort_order: number;
}

const noRedirect = { redirectOnError: false as const };

const mapMenuCodeToPath = (code?: string | null, routePath?: string | null): string => {
  if (routePath && routePath.trim()) return routePath.trim();

  const menuCode = (code || '').toUpperCase().trim();
  const byCode: Record<string, string> = {
    ACC_MENUS: '/menu-management',
    ACC_PERMISSIONS: '/permissions',
    ACC_ROLES: '/permissions',
    ACC_ROLE_PERMISSIONS: '/permissions',
    ACC_ACCOUNTS: '/permissions',
    ACC_ACCOUNT_ROLES: '/permissions',
    ACC_MODULES: '/administration',
    ACC_DEPARTMENTS: '/administration',
    ACC_ROLE_TEMPLATES: '/administration',
    ACC_ROLE_TEMPLATE_PERMISSIONS: '/administration',
    PRMT_PARAMETERS: '/setup-product',
    og_main_company: '/setup-product',
  };

  return byCode[menuCode] || '/dashboard';
};

const toMenu = (row: RbacMenuRow): Menu => {
  const parentId = row.parent_id ?? row.parent_resource_id ?? null;
  return {
    id: row.menu_id,
    module_id: row.module_id ?? null,
    code: row.menu_code || `MENU_${row.menu_id}`,
    name: row.menu_name || row.menu_code || `Menu ${row.menu_id}`,
    path: mapMenuCodeToPath(row.menu_code, row.route_path),
    icon: row.icon || 'TbLayoutGrid',
    parent_id: parentId,
    order_num: row.sort_order ?? 0,
    menu_level: parentId === null ? 1 : 2,
    show_in_navbar: true,
    is_active: row.is_active !== false,
  };
};

const toMenuModule = (row: RbacModule): MenuModule => ({
  id: row.module_id,
  code: row.module_code || `MODULE_${row.module_id}`,
  name: row.module_name || row.module_code || `Module ${row.module_id}`,
  sort_order: row.sort_order ?? 0,
});

const toRbacMenuPayload = (payload: CreateMenuRequest | UpdateMenuRequest): Record<string, unknown> => ({
  menu_code: payload.ac_menu_code,
  menu_name: payload.ac_menu_name,
  module_id: payload.ac_module_id,
  parent_id: payload.ac_parent_menu_id ?? null,
  sort_order: payload.ac_sort_order ?? 0,
});

const toWriteMenuError = (error: unknown, actionLabel: string): Error => {
  const err = error as HttpErrorLike;
  const message = err?.message || `ไม่สามารถ${actionLabel}เมนูได้`;

  if (message.includes('404')) {
    return new Error(
      'ไม่สามารถ' +
        actionLabel +
        'เมนูได้: backend ที่ใช้งานอยู่ยังไม่เปิด endpoint POST/PUT/DELETE /api/rbac/menus (หรือยังไม่ deploy เวอร์ชันล่าสุด)'
    );
  }

  return new Error(message);
};

/**
 * API Service สำหรับหน้า Menu Management
 * ใช้ RBAC endpoints มาตรฐานของ backend โดยไม่ redirect ไป /status/:code
 */
export const menuManagementApi = {
  getModules: async (): Promise<MenuModule[]> => {
    const res = await requestJson<ApiResponse<RbacModule[]> | RbacModule[]>(
      '/api/rbac/modules',
      { method: 'GET' },
      'Failed to fetch modules',
      noRedirect,
    );
    const rows = unwrapRows(res);
    return rows.map(toMenuModule).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  },

  getAllMenus: async (): Promise<Menu[]> => {
    const res = await requestJson<ApiResponse<RbacMenuRow[]> | RbacMenuRow[]>(
      '/api/rbac/menus',
      { method: 'GET' },
      'Failed to fetch menus',
      noRedirect,
    );
    const rows = unwrapRows(res) as RbacMenuRow[];
    return rows.map(toMenu).sort((a, b) => a.order_num - b.order_num || a.id - b.id);
  },

  createMenu: async (payload: CreateMenuRequest): Promise<Menu> => {
    try {
      const res = await requestJson<ApiResponse<RbacMenuRow> | RbacMenuRow>(
        '/api/rbac/menus',
        { method: 'POST', body: JSON.stringify(toRbacMenuPayload(payload)) },
        'Failed to create menu',
        noRedirect,
      );
      const row = unwrapRow(res);
      if (!row) {
        throw new Error('Create menu failed: empty response');
      }
      return toMenu(row);
    } catch (error) {
      throw toWriteMenuError(error, 'สร้าง');
    }
  },

  updateMenu: async (menuId: number, payload: UpdateMenuRequest): Promise<Menu> => {
    try {
      const res = await requestJson<ApiResponse<RbacMenuRow> | RbacMenuRow>(
        `/api/rbac/menus/${menuId}`,
        { method: 'PUT', body: JSON.stringify(toRbacMenuPayload(payload)) },
        'Failed to update menu',
        noRedirect,
      );
      const row = unwrapRow(res);
      if (!row) {
        throw new Error('Update menu failed: empty response');
      }
      return toMenu(row);
    } catch (error) {
      throw toWriteMenuError(error, 'แก้ไข/ย้าย');
    }
  },

  deleteMenu: async (menuId: number): Promise<void> => {
    try {
      await requestJson<unknown>(
        `/api/rbac/menus/${menuId}`,
        { method: 'DELETE' },
        'Failed to delete menu',
        noRedirect,
      );
    } catch (error) {
      throw toWriteMenuError(error, 'ลบ');
    }
  },

  createModule: async (payload: {
    module_code: string;
    module_name: string;
    sort_order: number;
  }): Promise<MenuModule> => {
    try {
      const res = await requestJson<ApiResponse<RbacModule> | RbacModule>(
        '/api/rbac/modules',
        { method: 'POST', body: JSON.stringify(payload) },
        'Failed to create module',
        noRedirect,
      );
      const row = unwrapRow(res);
      if (!row) {
        throw new Error('Create module failed: empty response');
      }
      return toMenuModule(row);
    } catch (error) {
      const err = error as HttpErrorLike;
      const message = err?.message || 'ไม่สามารถสร้าง Module ได้';

      if (message.includes('404')) {
        return Promise.reject(
          new Error(
            'ไม่สามารถสร้าง Module ได้: backend ที่ใช้งานอยู่ยังไม่เปิด endpoint POST /api/rbac/modules (หรือยังไม่ deploy เวอร์ชันล่าสุด)'
          )
        );
      }

      return Promise.reject(new Error(message));
    }
  },
};
