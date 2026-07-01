import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isAuthBypassEnabled } from '../authBypass';
import { hasModulePermission } from '../utils/modulePath';
import { isPathMarkedForbidden } from '../utils/statusRedirect';
import ForbiddenRedirect from './ForbiddenRedirect';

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
