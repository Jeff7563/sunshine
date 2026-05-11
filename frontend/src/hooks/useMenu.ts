import { useEffect, useState } from 'react';
import { menuApi, type UserMenu } from '../services/menuApi';

/**
 * Custom Hook สำหรับดึงและจัดการเมนูของ User
 */
export const useMenu = () => {
  const [menus, setMenus] = useState<UserMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  useEffect(() => {
    const loadMenus = async () => {
      setLoading(true);
      setError(null);

      try {
        const userMenus = await menuApi.getUserMenus();
        
        // กรองเมนูที่มีสิทธิ์ view
        const accessibleMenus = userMenus.filter(
          (menu) => menu.permissions?.view === true && menu.is_active === true && menu.show_in_navbar === true
        );
        
        // แยก Parent และ Child
        const parents = accessibleMenus.filter(m => m.menu_level === 1).sort((a, b) => a.order_num - b.order_num);
        const children = accessibleMenus.filter(m => m.menu_level === 2);

        // จัดโครงสร้าง Tree
        const menuTree = parents.map(parent => {
          const itemChildren = children
            .filter(child => child.parent_id === parent.id)
            .sort((a, b) => a.order_num - b.order_num);

          // ฉีดเมนูเข้าหน้า "จัดการของแถม" (Premiums)
          if (parent.path === '/premiums' || parent.name.includes('ของแถม')) {
            const hasReceive = itemChildren.some(c => c.path === '/premiums/receive');
            if (!hasReceive) {
              itemChildren.push({
                id: 999901,
                name: 'รับของแถมเข้า',
                code: 'PREMIUM_RECEIVE',
                path: '/premiums/receive',
                icon: 'TbTruckDelivery',
                order_num: 1,
                parent_id: parent.id,
                menu_level: 2,
                show_in_sidebar: true,
                is_active: true,
                permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true }
              } as any);
            }

            const hasBacklog = itemChildren.some(c => c.path === '/premiums/backlog');
            if (!hasBacklog) {
              itemChildren.push({
                id: 999902,
                name: 'บันทึกจ่ายค้างของแถม',
                code: 'PREMIUM_BACKLOG',
                path: '/premiums/backlog',
                icon: 'TbClock',
                order_num: 2,
                parent_id: parent.id,
                menu_level: 2,
                show_in_sidebar: true,
                is_active: true,
                permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true }
              } as any);
            }
          }

          return {
            ...parent,
            children: itemChildren.sort((a, b) => a.order_num - b.order_num)
          };
        });

        setMenus(menuTree);
      } catch (err: any) {
        console.error('Failed to load menus:', err);
        setError(err.message || 'โหลดเมนูไม่สำเร็จ');
        setMenus([]);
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
    loading,
    error,
  };
};
