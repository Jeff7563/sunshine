// Layout กลางตัวเดียว สำหรับทุก navbar ที่ดึงเมนูจาก db (RBAC)
// หา root module อัตโนมัติจาก path ปัจจุบัน (เช่น /premiums -> root ที่ path = /premiums)
// ใช้ได้ทุก route โดยไม่ต้องสร้าง layout แยกต่อ feature
import { useMemo } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getIconComponent } from '@/utils/iconMapper';
import type { UserModule } from '@/regionAPI/auth/types';
import SubNavbar, { SubNavbarItem, SubNavbarChild } from './SubNavbar';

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

interface SidebarMenuLayoutProps {
  /** ชื่อแสดงบน navbar (ถ้าไม่ส่ง ใช้ชื่อ root จาก db) */
  title?: string;
}

const SidebarMenuLayout = ({ title }: SidebarMenuLayoutProps) => {
  const { modules, hasPermission, isAdmin } = useAuth();
  const location = useLocation();
  const admin = isAdmin();

  // root section ปัจจุบัน = ส่วนแรกของ path เช่น /premiums/receive -> /premiums
  const rootPath = '/' + (location.pathname.split('/').filter(Boolean)[0] ?? '');

  const root = useMemo(
    () => modules.find((m) => m.path === rootPath || (m.path && rootPath.startsWith(m.path))),
    [modules, rootPath],
  );

  const menuItems: SubNavbarItem[] = useMemo(
    () => (root?.children?.length ? root.children.map(toItem) : root ? [toItem(root)] : []),
    [root],
  );

  const canViewCurrent = admin || hasPermission(location.pathname, 'view');

  return (
    <div className="space-y-6 relative">
      <SubNavbar items={menuItems} title={title || root?.name || 'เมนู'} />

      <div className="relative z-0 min-w-0">
        {canViewCurrent ? (
          <Outlet />
        ) : (
          <div className="flex items-center justify-center py-24">
            <div className="text-center space-y-2">
              <p className="text-2xl font-bold text-slate-800">ไม่มีสิทธิ์เข้าถึง</p>
              <p className="text-slate-500">คุณไม่มีสิทธิ์เข้าถึงเมนูนี้ กรุณาติดต่อผู้ดูแลระบบ</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SidebarMenuLayout;
