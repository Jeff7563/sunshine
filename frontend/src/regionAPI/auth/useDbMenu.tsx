// Hook กลาง: แปลงเมนูจาก db (modules ใน useAuth) -> SubNavbarItem[]
// ใช้ร่วมกันทุก layout (parameters/premiums/sales/stock/finance/inquiry)
// แทนการ hardcode menu ในแต่ละ layout
import { useMemo } from 'react';
import type { SubNavbarItem, SubNavbarChild } from '@/components/navigation/SubNavbar';
import { getIconComponent } from '@/utils/ui/iconMapper';
import type { UserModule } from '@/regionAPI/auth/types';
import { useAuth } from './useAuth';

const toChild = (m: UserModule): SubNavbarChild => ({
  label: m.name,
  path: m.path && m.path !== '#' ? m.path : undefined,
  children: m.children?.length ? m.children.map(toChild) : undefined,
});

const toItem = (m: UserModule): SubNavbarItem => ({
  id: m.code || String(m.id),
  label: m.name,
  icon: getIconComponent(m.icon),
  path: m.path && m.path !== '#' ? m.path : undefined,
  children: m.children?.length ? m.children.map(toChild) : undefined,
});

/**
 * คืนเมนู (SubNavbarItem[]) ของ root node ที่ระบุ จาก db
 * @param match ฟังก์ชันหา root module (เช่น code === 'PARAMETERS' หรือ path เริ่มด้วย '/premiums')
 */
export const useDbMenu = (match: (m: UserModule) => boolean): SubNavbarItem[] => {
  const { modules } = useAuth();
  return useMemo(() => {
    const root = modules.find(match);
    if (!root) return [];
    // ถ้า root มีลูก ใช้ลูกเป็นเมนู; ถ้าไม่มี ใช้ root เป็นเมนูเดี่ยว
    return root.children?.length ? root.children.map(toItem) : [toItem(root)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modules]);
};
