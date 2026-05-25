import { useEffect, useState } from 'react';
import { menuApi, type UserMenu } from '../services/menuApi';
import { getEffectiveRoleCodes } from '@/shared/devAccess';

/**
 * Custom Hook สำหรับดึงและจัดการเมนูของ User
 */
export const useMenu = () => {
  const [menus, setMenus] = useState<UserMenu[]>([]);
  const [roleCodes, setRoleCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const buildPermissiveMenus = (sourceMenus: UserMenu[]) => {
    const grouped = new Map<string, UserMenu[]>();

    for (const menu of sourceMenus) {
      const groupName = menu.module_name || 'ทั่วไป';
      const list = grouped.get(groupName) || [];
      list.push({
        ...menu,
        is_active: true,
        show_in_navbar: true,
        permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true },
      });
      grouped.set(groupName, list);
    }

    return Array.from(grouped.entries())
      .sort((a, b) => a[0].localeCompare(b[0], 'th'))
      .map(([groupName, items], groupIndex) => ({
        id: 900000 + groupIndex,
        name: groupName,
        code: `GROUP_${groupName}`,
        path: items[0]?.path || '/dashboard',
        icon: 'TbCategory',
        order_num: groupIndex,
        parent_id: null,
        menu_level: 1,
        show_in_navbar: true,
        is_active: true,
        permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true },
        children: items.sort((a, b) => a.order_num - b.order_num).map((item) => ({ ...item, children: undefined })),
      } as UserMenu));
  };

  useEffect(() => {
    const loadMenus = async () => {
      setLoading(true);
      setError(null);

      try {
        const { menus: userMenus, roleCodes: userRoleCodes } = await menuApi.getAccessibleSession();
        setRoleCodes(getEffectiveRoleCodes(userRoleCodes));
        setMenus(buildPermissiveMenus(userMenus));
      } catch (err: any) {
        console.error('Failed to load menus:', err);
        setError(err?.message || 'โหลดเมนูไม่สำเร็จ');

        // Fallback menus เมื่อ Backend ไม่พร้อม
        const fallbackMenus: UserMenu[] = [
          {
            id: 900001, name: 'แดชบอร์ด', code: 'DASHBOARD', path: '/dashboard',
            icon: 'TbCategory', order_num: 0, parent_id: null, menu_level: 1,
            show_in_navbar: true, is_active: true,
            permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true },
          },
          {
            id: 900002, name: 'สต็อก', code: 'STOCK', path: '/stock',
            icon: 'TbCategory', order_num: 1, parent_id: null, menu_level: 1,
            show_in_navbar: true, is_active: true,
            permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true },
            children: [
              { id: 1001, name: 'รับเข้าสต็อก', code: 'STOCK_RECEIVE', path: '/stock/receive', icon: '', order_num: 1, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 1002, name: 'โอนย้ายสต็อก', code: 'STOCK_TRANSFER', path: '/stock/transfer', icon: '', order_num: 2, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 1003, name: 'ต้นทุน', code: 'STOCK_COST', path: '/stock/cost', icon: '', order_num: 3, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 1004, name: 'ซ่อม', code: 'STOCK_REPAIR', path: '/stock/repair', icon: '', order_num: 4, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 1005, name: 'รายงาน', code: 'STOCK_REPORT', path: '/stock/report', icon: '', order_num: 5, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
            ],
          },
          {
            id: 900003, name: 'พรีเมียม', code: 'PREMIUMS', path: '/premiums',
            icon: 'TbCategory', order_num: 2, parent_id: null, menu_level: 1,
            show_in_navbar: true, is_active: true,
            permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true },
            children: [
              { id: 2001, name: 'แดชบอร์ด', code: 'PREM_DASH', path: '/premiums', icon: '', order_num: 1, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 2002, name: 'รับเข้า', code: 'PREM_RECEIVE', path: '/premiums/receive', icon: '', order_num: 2, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 2003, name: 'โอนย้ายคลัง', code: 'PREM_TRANSFER', path: '/premiums/transfer', icon: '', order_num: 3, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 2004, name: 'คืน-เปลี่ยน', code: 'PREM_RETURN', path: '/premiums/return-exchange', icon: '', order_num: 4, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 2005, name: 'ปรับปรุง', code: 'PREM_ADJUST', path: '/premiums/adjustment', icon: '', order_num: 5, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 2006, name: 'เบิกจ่าย', code: 'PREM_WITHDRAW', path: '/premiums/withdrawal', icon: '', order_num: 6, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 2007, name: 'ลดสภาพ', code: 'PREM_DEPREC', path: '/premiums/depreciation', icon: '', order_num: 7, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
            ],
          },
          {
            id: 900004, name: 'การขาย', code: 'SALES', path: '/sales',
            icon: 'TbCategory', order_num: 3, parent_id: null, menu_level: 1,
            show_in_navbar: true, is_active: true,
            permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true },
            children: [
              { id: 3001, name: 'จองรถ', code: 'SALES_BOOK', path: '/sales/booking', icon: '', order_num: 1, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
              { id: 3002, name: 'สั่งขาย', code: 'SALES_ORDER', path: '/sales/order', icon: '', order_num: 2, parent_id: null, menu_level: 2, show_in_navbar: true, is_active: true, permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true } },
            ],
          },
          {
            id: 900005, name: 'พารามิเตอร์', code: 'PARAMS', path: '/parameters',
            icon: 'TbCategory', order_num: 4, parent_id: null, menu_level: 1,
            show_in_navbar: true, is_active: true,
            permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true },
          },
          {
            id: 900006, name: 'สอบถาม', code: 'INQUIRY', path: '/inquiry',
            icon: 'TbCategory', order_num: 5, parent_id: null, menu_level: 1,
            show_in_navbar: true, is_active: true,
            permissions: { view: true, create: true, update: true, cancel: true, export: true, print: true },
          },
        ] as UserMenu[];

        setMenus(buildPermissiveMenus(fallbackMenus));
        setRoleCodes(getEffectiveRoleCodes([]));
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
