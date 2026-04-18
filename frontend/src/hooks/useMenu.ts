import { useEffect, useState } from 'react';
import { menuApi, type UserMenu } from '../services/menuApi';

/**
 * Custom Hook สำหรับดึงและจัดการเมนูของ User
 */
export const useMenu = () => {
  const [menus, setMenus] = useState<UserMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMenus = async () => {
      setLoading(true);
      setError(null);

      try {
        const userMenus = await menuApi.getUserMenus();
        
        // กรองเฉพาะเมนูที่มีสิทธิ์ permissions.view = true (แสดงทั้งเมนูหลักและเมนูย่อย)
        const accessibleMenus = userMenus.filter(
          (menu) => menu.permissions?.view === true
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
  }, []);

  return {
    menus,
    loading,
    error,
  };
};
