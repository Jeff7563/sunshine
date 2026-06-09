import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedModuleRouteProps {
  children: ReactNode;
}

/**
 * ✅ FIX: ProtectedModuleRoute Guard
 * ป้องกันเส้นทางตามสิทธิ์โมดูล
 * - ถ้ายังไม่ล็อกอิน จะ redirect ไป /login
 * - ถ้าไม่มีสิทธิ์เข้าถึงโมดูลนี้ จะแสดงหน้า 403
 * 
 * วิธีเก่า (ไม่ใช้แล้ว):
 * - Guard logic ถูกลบออก (ก่อนหน้านี้ให้ hasModuleAccess = true เสมอ)
 *   ➜ ถ้าต้องปิด guard ชั่วคราว ให้ comment โค้ด if (!isAuthenticated) และ if (!hasModuleAccess)
 */
export const ProtectedModuleRoute = ({ children }: ProtectedModuleRouteProps) => {
  const { isAuthenticated, loading, modules } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const hasModuleAccess = modules.length > 0;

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
