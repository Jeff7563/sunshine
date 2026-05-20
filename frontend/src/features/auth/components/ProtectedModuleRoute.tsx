import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useModule } from '../../../hooks';
// import { normalizeRoleCodes } from '@/regionAPI/auth/roleCodes';
// import { useAuth } from '../hooks/useAuth';
// import AuthLoadingScreen from './AuthLoadingScreen';

interface ProtectedModuleRouteProps {
  children: ReactNode;
}

const normalizePath = (path: string): string => {
  if (!path) return '/';
  if (path.length > 1 && path.endsWith('/')) {
    return path.slice(0, -1);
  }
  return path;
};

/**
 * Component สำหรับป้องกันเส้นทางตามสิทธิ์โมดูล
 * ถ้าไม่มีสิทธิ์เข้าถึงโมดูลนี้ จะแสดงหน้า 403
 */
export const ProtectedModuleRoute = ({ children }: ProtectedModuleRouteProps) => {
  const { modules, loading, error } = useModule();
  // const { logout, roleCodes } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = normalizePath(location.pathname);
  const flatModules = modules.flatMap((module) => [module, ...(module.children || [])]);
  const firstModule = flatModules[0];
  // const displayRoleCodes = normalizeRoleCodes(roleCodes);
  const accessibleModules = flatModules.slice(0, 8);

  // if (loading) {
  //   return <AuthLoadingScreen message="กำลังตรวจสอบสิทธิ์..." />;
  // }

  const hasModuleAccess = flatModules.some((module) => {
    const modulePath = normalizePath(module.path || '/');
    return currentPath === modulePath || currentPath.startsWith(`${modulePath}/`);
  });

  const reason = (() => {
    if (error) return error;
    if (flatModules.length === 0) {
      return 'ไม่พบโมดูลที่ได้รับสิทธิ์สำหรับบัญชีนี้ หรือยังไม่ได้ผูก role/module permission';
    }
    return `เส้นทาง ${currentPath} ไม่อยู่ในรายการโมดูลที่บัญชีนี้ได้รับสิทธิ์`;
  })();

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
