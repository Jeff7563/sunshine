import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useMenu } from '../../../hooks';

interface ProtectedMenuRouteProps {
  children: ReactNode;
  requiredPath: string; // เช่น "/dashboard", "/permissions"
}

/**
 * Component สำหรับป้องกันเส้นทางตามสิทธิ์เมนู
 * ถ้าไม่มีสิทธิ์เข้าถึงเมนูนี้ จะ redirect ไปหน้าแรกที่มีสิทธิ์
 */
export const ProtectedMenuRoute = ({ children, requiredPath }: ProtectedMenuRouteProps) => {
  const { menus, loading } = useMenu();

  const flatMenus = menus.flatMap((menu) => [menu, ...(menu.children || [])]);

  // รอโหลดข้อมูลเมนู
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  // เช็คว่ามีสิทธิ์เข้าถึง path นี้หรือไม่
  const hasAccess = flatMenus.some((menu) => menu.path === requiredPath);

  if (!hasAccess) {
    // ถ้าไม่มีสิทธิ์ redirect ไปหน้าแรกที่มีสิทธิ์
    const firstMenu = flatMenus[0];
    if (firstMenu) {
      return <Navigate to={firstMenu.path} replace />;
    }
    // ถ้าไม่มีเมนูเลย redirect ไป unauthorized
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">403</h1>
          <p className="text-xl text-gray-600 mb-4">ไม่มีสิทธิ์เข้าถึง</p>
          <p className="text-gray-500">คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedMenuRoute;
