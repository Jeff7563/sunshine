import http from '@/middleware/http';
import type { CreateMenuRequest, Menu, UpdateMenuRequest } from './types';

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
    og_main_company: '/setup-product',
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
      'ไม่สามารถ' +
        actionLabel +
        'เมนูได้: backend ที่ใช้งานอยู่ยังไม่เปิด endpoint POST/PUT/DELETE /ac/menus (หรือยังไม่ deploy เวอร์ชันล่าสุด)'
    );
  }

  if (backendMsg) {
    return new Error(String(backendMsg));
  }

  return new Error(err?.message || `ไม่สามารถ${actionLabel}เมนูได้`);
};

/**
 * API Service สำหรับหน้า Menu Management
 * อิงโครงสร้าง backend ปัจจุบัน:
 * - GET /ac/menus => ApiResponse<MenuResponse[]>
 * - GET /ac/modules => ApiResponse<ModuleResponse[]>
 * - POST /ac/menus
 * - PUT /ac/menus/:menu_id
 * - DELETE /ac/menus/:menu_id
 */
export const menuManagementApi = {
  getModules: async (): Promise<MenuModule[]> => {
    const moduleRes = await http.get<ApiResponse<BackendModuleRow[]>>('/ac/modules');
    const rows = Array.isArray(moduleRes.data?.data) ? moduleRes.data.data : [];
    return rows.map(toMenuModule).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  },

  getAllMenus: async (): Promise<Menu[]> => {
    const menuRes = await http.get<ApiResponse<BackendMenuRow[]>>('/ac/menus');
    const rows = Array.isArray(menuRes.data?.data) ? menuRes.data.data : [];
    return rows.map(toMenu).sort((a, b) => a.order_num - b.order_num || a.id - b.id);
  },

  createMenu: async (payload: CreateMenuRequest): Promise<Menu> => {
    try {
      const res = await http.post<ApiResponse<BackendMenuRow>>('/ac/menus', payload);
      const row = res.data?.data;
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
      const res = await http.put<ApiResponse<BackendMenuRow>>(`/ac/menus/${menuId}`, payload);
      const row = res.data?.data;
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
      await http.delete<ApiResponse<string>>(`/ac/menus/${menuId}`);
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
      const res = await http.post<ApiResponse<BackendModuleRow>>('/ac/modules', payload);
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
            'ไม่สามารถสร้าง Module ได้: backend ที่ใช้งานอยู่ยังไม่เปิด endpoint POST /ac/modules (หรือยังไม่ deploy เวอร์ชันล่าสุด)'
          )
        );
      }

      if (backendMsg) {
        return Promise.reject(new Error(String(backendMsg)));
      }

      return Promise.reject(new Error(err?.message || 'ไม่สามารถสร้าง Module ได้'));
    }
  },
};

