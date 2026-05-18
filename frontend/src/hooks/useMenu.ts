import { useEffect, useState } from 'react';
import { menuApi, type UserMenu } from '../services/menuApi';

/**
 * Custom Hook สำหรับดึงและจัดการเมนูของ User
 */
export const useMenu = () => {
  const [menus, setMenus] = useState<UserMenu[]>([]);
  const [roleCodes, setRoleCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  useEffect(() => {
    const loadMenus = async () => {
      setLoading(true);
      setError(null);

      try {
        const { menus: userMenus, roleCodes: userRoleCodes } = await menuApi.getAccessibleSession();
        setRoleCodes(userRoleCodes);

        const hasAnyPermission = (menu: UserMenu) => {
          const perms = menu.permissions;
          if (!perms) return false;
          return perms.view || perms.create || perms.update || perms.cancel || perms.export || perms.print;
        };
        
        // กรองเมนูที่มีสิทธิ์อย่างน้อย 1 อย่าง
        const accessibleMenus = userMenus.filter(
          (menu) => hasAnyPermission(menu) && menu.is_active === true && menu.show_in_navbar === true
        );
        
        // จัดโครงสร้างหมวดใหญ่ -> เมนูย่อย โดยอิง module_name จาก backend
        const menuByCode = new Map<number, UserMenu>();
        for (const menu of accessibleMenus) {
          menuByCode.set(menu.id, menu);
        }

        const groups = new Map<string, UserMenu[]>();
        for (const menu of accessibleMenus) {
          const groupName = menu.module_name || 'ทั่วไป';
          const list = groups.get(groupName) || [];
          list.push(menu);
          groups.set(groupName, list);
        }

        const menuTree: UserMenu[] = Array.from(groups.entries())
          .sort((a, b) => a[0].localeCompare(b[0], 'th'))
          .map(([groupName, items], groupIndex) => {
            const groupChildren = items
              .sort((a, b) => a.order_num - b.order_num)
              .map((item) => ({ ...item, children: undefined }));

            return {
              id: 900000 + groupIndex,
              name: groupName,
              code: `GROUP_${groupName}`,
              path: groupChildren[0]?.path || '/dashboard',
              icon: 'TbCategory',
              order_num: groupIndex,
              parent_id: null,
              menu_level: 1,
              show_in_navbar: true,
              is_active: true,
              permissions: { view: true, create: false, update: false, cancel: false, export: false, print: false },
              children: groupChildren,
            } as UserMenu;
          });

        setMenus(menuTree);
      } catch (err: any) {
        console.error('Failed to load menus:', err);
        setError(err?.message || 'โหลดเมนูไม่สำเร็จ');
        setMenus([]);
        setRoleCodes([]);
      } finally {
        setLoading(false);
      }
    };

    loadMenus();
  }, [reloadTrigger]);

  useEffect(() => {
    // ฟังเหตุการณ์ menuUpdated เพื่อ reload เมนู
    const handleMenuUpdate = () => {
      setReloadTrigger(prev => prev + 1);
    };

    window.addEventListener('menuUpdated', handleMenuUpdate);
    return () => window.removeEventListener('menuUpdated', handleMenuUpdate);
  }, []);

  return {
    menus,
    roleCodes,
    loading,
    error,
  };
};
