/**
 * หน้า Layout หลักของระบบจัดการของแถม
 * ทำหน้าที่จัดการแถบนำทางด้านบน (Top Navigation) และเป็นโครงสร้างหลักสำหรับหน้าย่อยอื่นๆ ในฟีเจอร์ Premiums
 * เมนูมาจาก db (RBAC) ไม่ hardcode
 */

import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import SubNavbar, { SubNavbarItem, SubNavbarChild } from '@/components/navigation/SubNavbar';
import ProductManagementPage from '@/features/premiums/product-management/pages/ProductManagementPage';
import { useDbMenu } from '@/features/auth/hooks/useDbMenu';

const PremiumsLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // เมนูจาก db (root = premiums)
  const menuItems = useDbMenu(
    (m) => m.code === 'PREMIUMS' || m.path === '/premiums' || m.name === 'Premiums',
  );

  // อ่าน query string เพื่อรองรับการแสดงมุมมองพิเศษ เช่น ?view=management
  const query = new URLSearchParams(location.search);
  const viewMode = query.get('view') || '';

  // ค้นหาเมนู/เมนูย่อยที่กำลังใช้งานอยู่ เพื่อนำมาแสดงในชื่อ
  let activeItem: SubNavbarItem | undefined;
  let activeChild: SubNavbarChild | undefined;

  const findInChildren = (children: SubNavbarChild[] | undefined): SubNavbarChild | undefined => {
    if (!children) return undefined;
    for (const child of children) {
      if (child.path === location.pathname) return child;
      const nested = findInChildren(child.children);
      if (nested) return nested;
    }
    return undefined;
  };

  for (const item of menuItems) {
    if (item.path === location.pathname) {
      activeItem = item;
      break;
    }
    const child = findInChildren(item.children);
    if (child) {
      activeItem = item;
      activeChild = child;
      break;
    }
  }

  const displayLabel = activeChild?.label || activeItem?.label || 'จัดการของแถม';

  return (
    <div className="space-y-4">
      <SubNavbar items={menuItems} title={displayLabel} />

      <div className="min-w-0 px-2 sm:px-0">
        {viewMode === 'management' ? (
          <div className="p-4 sm:p-6">
            <ProductManagementPage onBack={() => navigate('/premiums')} />
          </div>
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};

export default PremiumsLayout;
