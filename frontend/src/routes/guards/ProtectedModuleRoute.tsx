import { SectionTitle } from '@/components';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { isAuthBypassEnabled } from '@/features/auth/authBypass';

interface ProtectedModuleRouteProps {
  children: ReactNode;
}

/**
 * ป้องกันเส้นทางตามสิทธิ์โมดูล
 */
export const ProtectedModuleRoute = ({ children }: ProtectedModuleRouteProps) => {
  const { isAuthenticated, loading, modules, requiresCompanySelection } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated && !requiresCompanySelection) {
    return <Navigate to="/login" replace />;
  }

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
