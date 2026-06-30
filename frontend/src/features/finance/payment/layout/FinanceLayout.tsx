import { Outlet } from 'react-router-dom';
import SubNavbar from '@/components/navigation/SubNavbar';
import { useDbMenu } from '@/features/auth/hooks/useDbMenu';

const FinanceLayout = () => {
  // เมนูจาก db (root = finance)
  const menuItems = useDbMenu(
    (m) => m.code === 'FINANCE' || m.path === '/finance' || m.name === 'Finance',
  );

  return (
    <div className="space-y-6">
      <SubNavbar items={menuItems} title="ระบบงานการเงิน" />

      {/* Main Content Area */}
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default FinanceLayout;
