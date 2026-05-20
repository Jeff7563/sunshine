import api from '@/regionAPI/http';
import type { CreateMenuRequest, Menu, UpdateMenuRequest } from '../types';

interface ApiResponse<T> {
  status?: string;
  data?: T;
  message?: string | null;
}

interface BackendModuleRow {
  ac_module_id: number;
  ac_module_code?: string | null;
  ac_module_name?: string | null;
  ac_sort_order?: number | null;
}

interface BackendMenuRow {
  ac_menu_id: number;
  ac_module_id?: number | null;
  ac_menu_code?: string | null;
  ac_menu_name?: string | null;
  ac_parent_menu_id?: number | null;
  ac_sort_order?: number | null;
}

type HttpErrorLike = Error & {
  status?: number;
  response?: {
    status?: number;
    data?: {
      message?: string;
      error?: string;
    };
  };
};

export interface MenuModule {
  id: number;
  code: string;
  name: string;
  sort_order: number;
}

const mapMenuCodeToPath = (code?: string | null): string => {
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
    OG_SETUP_COMPANY: '/setup-product',
  };

  return byCode[menuCode] || '/dashboard';
};

const toMenu = (row: BackendMenuRow): Menu => {
  const parentId = row.ac_parent_menu_id ?? null;
  return {
    id: row.ac_menu_id,
    module_id: row.ac_module_id ?? null,
    code: row.ac_menu_code || `MENU_${row.ac_menu_id}`,
    name: row.ac_menu_name || row.ac_menu_code || `Menu ${row.ac_menu_id}`,
    path: mapMenuCodeToPath(row.ac_menu_code),
    icon: 'TbLayoutGrid',
    parent_id: parentId,
    order_num: row.ac_sort_order ?? 0,
    menu_level: parentId === null ? 1 : 2,
    show_in_navbar: true,
    is_active: true,
  };
};

const toMenuModule = (row: BackendModuleRow): MenuModule => {
  const id = Number(row.ac_module_id || 0);
  return {
    id,
    code: row.ac_module_code || `MODULE_${id}`,
    name: row.ac_module_name || row.ac_module_code || `Module ${id}`,
    sort_order: row.ac_sort_order ?? 0,
  };
};

const toWriteMenuError = (error: unknown, actionLabel: string): Error => {
  const err = error as HttpErrorLike;
  const status = err?.status ?? err?.response?.status;
  const backendMsg = err?.response?.data?.message || err?.response?.data?.error;

  if (status === 404) {
    return new Error(
      'à¹„à¸¡à¹ˆà¸ªà¸²à¸¡à¸²à¸£à¸–' +
        actionLabel +
        'à¹€à¸¡à¸™à¸¹à¹„à¸”à¹‰: backend à¸—à¸µà¹ˆà¹ƒà¸Šà¹‰à¸‡à¸²à¸™à¸­à¸¢à¸¹à¹ˆà¸¢à¸±à¸‡à¹„à¸¡à¹ˆà¹€à¸›à¸´à¸” endpoint POST/PUT/DELETE /ac/menus (à¸«à¸£à¸·à¸­à¸¢à¸±à¸‡à¹„à¸¡à¹ˆ deploy à¹€à¸§à¸­à¸£à¹Œà¸Šà¸±à¸™à¸¥à¹ˆà¸²à¸ªà¸¸à¸”)'
    );
  }

  if (backendMsg) {
    return new Error(String(backendMsg));
  }

  return new Error(err?.message || `à¹„à¸¡à¹ˆà¸ªà¸²à¸¡à¸²à¸£à¸–${actionLabel}à¹€à¸¡à¸™à¸¹à¹„à¸”à¹‰`);
};

/**
 * API Service à¸ªà¸³à¸«à¸£à¸±à¸šà¸«à¸™à¹‰à¸² Menu Management
 * à¸­à¸´à¸‡à¹‚à¸„à¸£à¸‡à¸ªà¸£à¹‰à¸²à¸‡ backend à¸›à¸±à¸ˆà¸ˆà¸¸à¸šà¸±à¸™:
 * - GET /ac/menus => ApiResponse<MenuResponse[]>
 * - GET /ac/modules => ApiResponse<ModuleResponse[]>
 * - POST /ac/menus
 * - PUT /ac/menus/:menu_id
 * - DELETE /ac/menus/:menu_id
 */
export const menuManagementApi = {
  getModules: async (): Promise<MenuModule[]> => {
    const moduleRes = await api.get<ApiResponse<BackendModuleRow[]>>('/ac/modules');
    const rows = Array.isArray(moduleRes.data?.data) ? moduleRes.data.data : [];
    return rows.map(toMenuModule).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  },

  getAllMenus: async (): Promise<Menu[]> => {
    const menuRes = await api.get<ApiResponse<BackendMenuRow[]>>('/ac/menus');
    const rows = Array.isArray(menuRes.data?.data) ? menuRes.data.data : [];
    return rows.map(toMenu).sort((a, b) => a.order_num - b.order_num || a.id - b.id);
  },

  createMenu: async (payload: CreateMenuRequest): Promise<Menu> => {
    try {
      const res = await api.post<ApiResponse<BackendMenuRow>>('/ac/menus', payload);
      const row = res.data?.data;
      if (!row) {
        throw new Error('Create menu failed: empty response');
      }
      return toMenu(row);
    } catch (error) {
      throw toWriteMenuError(error, 'à¸ªà¸£à¹‰à¸²à¸‡');
    }
  },

  updateMenu: async (menuId: number, payload: UpdateMenuRequest): Promise<Menu> => {
    try {
      const res = await api.put<ApiResponse<BackendMenuRow>>(`/ac/menus/${menuId}`, payload);
      const row = res.data?.data;
      if (!row) {
        throw new Error('Update menu failed: empty response');
      }
      return toMenu(row);
    } catch (error) {
      throw toWriteMenuError(error, 'à¹à¸à¹‰à¹„à¸‚/à¸¢à¹‰à¸²à¸¢');
    }
  },

  deleteMenu: async (menuId: number): Promise<void> => {
    try {
      await api.delete<ApiResponse<string>>(`/ac/menus/${menuId}`);
    } catch (error) {
      throw toWriteMenuError(error, 'à¸¥à¸š');
    }
  },

  createModule: async (payload: {
    module_code: string;
    module_name: string;
    sort_order: number;
  }): Promise<MenuModule> => {
    try {
      const res = await api.post<ApiResponse<BackendModuleRow>>('/ac/modules', payload);
      const row = res.data?.data;
      if (!row) {
        throw new Error('Create module failed: empty response');
      }
      return toMenuModule(row);
    } catch (error) {
      const err = error as HttpErrorLike;
      const status = err?.status ?? err?.response?.status;
      const backendMsg = err?.response?.data?.message || err?.response?.data?.error;

      if (status === 404) {
        return Promise.reject(
          new Error(
            'à¹„à¸¡à¹ˆà¸ªà¸²à¸¡à¸²à¸£à¸–à¸ªà¸£à¹‰à¸²à¸‡ Module à¹„à¸”à¹‰: backend à¸—à¸µà¹ˆà¹ƒà¸Šà¹‰à¸‡à¸²à¸™à¸­à¸¢à¸¹à¹ˆà¸¢à¸±à¸‡à¹„à¸¡à¹ˆà¹€à¸›à¸´à¸” endpoint POST /ac/modules (à¸«à¸£à¸·à¸­à¸¢à¸±à¸‡à¹„à¸¡à¹ˆ deploy à¹€à¸§à¸­à¸£à¹Œà¸Šà¸±à¸™à¸¥à¹ˆà¸²à¸ªà¸¸à¸”)'
          )
        );
      }

      if (backendMsg) {
        return Promise.reject(new Error(String(backendMsg)));
      }

      return Promise.reject(new Error(err?.message || 'à¹„à¸¡à¹ˆà¸ªà¸²à¸¡à¸²à¸£à¸–à¸ªà¸£à¹‰à¸²à¸‡ Module à¹„à¸”à¹‰'));
    }
  },
};

