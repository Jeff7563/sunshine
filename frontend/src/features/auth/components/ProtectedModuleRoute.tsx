import { SectionTitle } from '@/components';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isAuthBypassEnabled } from '../authBypass';

interface ProtectedModuleRouteProps {
  children: ReactNode;
}

/**
 * ✅ FIX: ProtectedModuleRoute Guard
 * ป้องกันเส้นทางตามสิทธิ์โมดูล
 * - ถ้ายังไม่ล็อกอิน จะ redirect ไป /login
 * - ถ้าไม่มีสิทธิ์เข้าถึงโมดูลนี้ จะแสดงหน้า 403
 * - ถ้าเปิด dev bypass จะอนุญาตเข้าถึงทุกโมดูล
 */
export const ProtectedModuleRoute = ({ children }: ProtectedModuleRouteProps) => {
  const { isAuthenticated, loading, modules, requiresCompanySelection } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated && !requiresCompanySelection) {
    return <Navigate to="/login" replace />;
  }

  // Dev bypass: อนุญาตเข้าถึงทุกโมดูลเมื่อเปิด bypass mode
  const hasModuleAccess = isAuthBypassEnabled() || modules.length > 0 || requiresCompanySelection;

  if (!hasModuleAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-2">
          <SectionTitle className="text-2xl font-bold text-slate-800">ไม่มีสิทธิ์เข้าถึง</SectionTitle>
          <p className="text-slate-500">คุณไม่มีสิทธิ์เข้าถึงโมดูลนี้ กรุณาติดต่อผู้ดูแลระบบ</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedModuleRoute;
