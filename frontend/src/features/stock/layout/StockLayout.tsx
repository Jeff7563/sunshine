import { Outlet, useLocation } from 'react-router-dom';
import { SubNavbar } from '@/components';
import { useDbMenu } from '@/features/auth/hooks/useDbMenu';

const StockLayout = () => {
  const location = useLocation();

  // เมนูจาก db (root = stock)
  const menuItems = useDbMenu(
    (m) => m.code === 'STOCK' || m.path === '/stock' || m.name === 'Stock',
  );

  const activeItem = menuItems.find(item => {
    if (item.children) {
      return item.children.some(child => {
        if (child.path && location.pathname.startsWith(child.path)) return true;
        if (child.children) {
          return child.children.some(grandChild => grandChild.path && location.pathname.startsWith(grandChild.path));
        }
        return false;
      });
    }
    return item.path ? location.pathname.startsWith(item.path) : false;
  });

  return (
    <div className="space-y-6">
      {/* Stock Top Navigation Bar */}
      <SubNavbar
        items={menuItems}
        activeId={activeItem?.id}
        title="ระบบจัดการสต็อก"
      />

      {/* Main Content Area */}
      <div className="min-w-0 relative z-[30]">
        <Outlet />
      </div>
    </div>
  );
};

export default StockLayout;
