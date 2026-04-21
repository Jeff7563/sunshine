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
        
        // กรองเฉพาะเมนูหลัก (menu_level = 1) ที่มีสิทธิ์ permissions.view = true และ is_active = true และ show_in_sidebar = true
        const accessibleMenus = userMenus.filter(
          (menu) => menu.permissions?.view === true && menu.menu_level === 1 && menu.is_active === true && menu.show_in_sidebar === true
        );
        
        // เรียงตาม order_num
        const sortedMenus = accessibleMenus.sort((a, b) => a.order_num - b.order_num);
        setMenus(sortedMenus);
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
