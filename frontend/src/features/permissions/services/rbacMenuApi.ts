import api from '../../../services/api';
import { unwrap } from '../../../shared/constants';
import type { AcModule, AdminMenu, CreateMenuInput, CreateModuleInput } from '../types/menuAdmin.types';

export const rbacMenuApi = {
  getModules: async (): Promise<AcModule[]> => {
    const res = await api.get('/api/modules');
    const data = unwrap(res);
    return Array.isArray(data) ? data : [];
  },

  createModule: async (input: CreateModuleInput): Promise<AcModule> => {
    const res = await api.post('/api/modules', {
      module_code: input.module_code.trim().toUpperCase(),
      module_name: input.module_name.trim(),
      icon_name: input.icon_name?.trim() || null,
      sort_order: input.sort_order ?? 100,
    });
    return unwrap(res);
  },

  getAllMenus: async (): Promise<AdminMenu[]> => {
    const res = await api.get('/api/menus/all');
    const data = unwrap(res);
    return Array.isArray(data) ? data : [];
  },

  createMenu: async (input: CreateMenuInput): Promise<AdminMenu> => {
    const res = await api.post('/api/menus', {
      module_id: input.module_id,
      menu_code: input.menu_code.trim().toUpperCase(),
      menu_name: input.menu_name.trim(),
      route_path: input.route_path?.trim() || null,
      icon_name: input.icon_name?.trim() || null,
      parent_menu_id: input.parent_menu_id ?? null,
      sort_order: input.sort_order ?? 100,
      is_visible: input.is_visible ?? true,
    });
    return unwrap(res);
  },
};
