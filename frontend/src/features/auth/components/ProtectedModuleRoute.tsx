import type { ReactNode } from 'react';
// import { normalizeRoleCodes } from '@/regionAPI/auth/roleCodes';
// import { useAuth } from '../hooks/useAuth';
// import AuthLoadingScreen from './AuthLoadingScreen';

interface ProtectedModuleRouteProps {
  children: ReactNode;
}

/**
 * Component สำหรับป้องกันเส้นทางตามสิทธิ์โมดูล
 * ถ้าไม่มีสิทธิ์เข้าถึงโมดูลนี้ จะแสดงหน้า 403
 */
export const ProtectedModuleRoute = ({ children }: ProtectedModuleRouteProps) => {
  // const { logout, roleCodes } = useAuth();
  // const displayRoleCodes = normalizeRoleCodes(roleCodes);

  // if (loading) {
  //   return <AuthLoadingScreen message="กำลังตรวจสอบสิทธิ์..." />;
  // }

  // Bypass module check to allow access to every page.
  const hasModuleAccess = true;

  if (!hasModuleAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-800">ไม่มีสิทธิ์เข้าถึง</h2>
          <p className="text-slate-500">คุณไม่มีสิทธิ์เข้าถึงโมดูลนี้ กรุณาติดต่อผู้ดูแลระบบ</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedModuleRoute;
