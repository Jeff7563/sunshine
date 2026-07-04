import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { isAuthBypassEnabled } from '@/features/auth/authBypass';
import { hasModulePermission } from '@/features/auth/utils/modulePath';
import { isPathMarkedForbidden } from '@/features/auth/utils/statusRedirect';
import ForbiddenRedirect from '@/features/auth/components/ForbiddenRedirect';

interface ProtectedModuleRouteProps {
  children: ReactNode;
}

/**
 * ป้องกันเส้นทางตามสิทธิ์โมดูล (view บน path ปัจจุบัน)
 * - ยังไม่ล็อกอิน → /login
 * - ไม่มีสิทธิ์ view → /status/403 (replace history)
 */
export const ProtectedModuleRoute = ({ children }: ProtectedModuleRouteProps) => {
  const { pathname } = useLocation();
  const { isAuthenticated, loading, modules, isAdmin, requiresCompanySelection } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated && !requiresCompanySelection) {
    return <Navigate to="/login" replace />;
  }

  if (isAuthBypassEnabled() || isAdmin()) {
    return <>{children}</>;
  }

  if (!hasModulePermission(modules, pathname, 'view') || isPathMarkedForbidden(pathname)) {
    return <ForbiddenRedirect from={pathname} />;
  }

  return <>{children}</>;
};

export default ProtectedModuleRoute;
