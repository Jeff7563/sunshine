import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedModuleRouteProps {
  children: React.ReactNode;
}

const ProtectedModuleRoute = ({ children }: ProtectedModuleRouteProps) => {
  const { token, loading, isAdmin, modules, hasPermission } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold animate-pulse">กำลังตรวจสอบสิทธิ์โมดูล...</p>
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Admins bypass module-level permission checks
  if (isAdmin()) {
    return <>{children}</>;
  }

  // When modules are loaded, verify view permission for the current path
  const currentPath = location.pathname.replace(/^\//, '');
  if (modules.length > 0 && !hasPermission(currentPath, 'view')) {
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
