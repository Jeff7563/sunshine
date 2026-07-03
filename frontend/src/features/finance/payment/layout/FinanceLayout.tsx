import { Outlet } from 'react-router-dom';
import SubNavbar from '@/components/navigation/SubNavbar';
import { useDbMenu } from '@/regionAPI/auth/useDbMenu';
import { Outlet, useLocation } from 'react-router-dom';
import SubNavbar, { type SubNavbarChild, type SubNavbarItem } from '@/components/navigation/SubNavbar';
import { FINANCE_SUB_NAV_ITEMS } from '../../config/financeMenuItems';

const findInChildren = (
  children: SubNavbarChild[] | undefined,
  pathname: string,
): SubNavbarChild | undefined => {
  if (!children) return undefined;
  for (const child of children) {
    if (child.path === pathname) return child;
    const nested = findInChildren(child.children, pathname);
    if (nested) return nested;
  }
  return undefined;
};

const FinanceLayout = () => {
  const location = useLocation();
  const menuItems: SubNavbarItem[] = FINANCE_SUB_NAV_ITEMS;

  let activeItem: SubNavbarItem | undefined;
  let activeChild: SubNavbarChild | undefined;

  for (const item of menuItems) {
    if (item.path === location.pathname) {
      activeItem = item;
      break;
    }
    const child = findInChildren(item.children, location.pathname);
    if (child) {
      activeItem = item;
      activeChild = child;
      break;
    }
  }

  const displayLabel = activeChild?.label || activeItem?.label || 'ระบบงานการเงิน';

  return (
    <div className="space-y-6">
      <SubNavbar items={menuItems} title={displayLabel} />

      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default FinanceLayout;
