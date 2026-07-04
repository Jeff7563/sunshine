import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { isAuthBypassEnabled } from '../authBypass';
import { evaluateRouteAccess } from '../utils/modulePath';
import ForbiddenRedirect from './ForbiddenRedirect';

interface RoutePermissionGuardProps {
  children: ReactNode;
}

/**
 * ตรวจสิทธิ์ view ตามเมนูที่ backend ส่งมา (longest path prefix)
 * - ไม่มีสิทธิ์ → /status/403 (replace history ไม่ให้ย้อนกลับแก้หน้าเดิมได้)
 */
export function RoutePermissionGuard({ children }: RoutePermissionGuardProps) {
  const { pathname } = useLocation();
  const { loading, isAuthenticated, modules, isAdmin, requiresCompanySelection } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated && !requiresCompanySelection) {
    return <>{children}</>;
  }

  if (isAuthBypassEnabled() || isAdmin()) {
    return <>{children}</>;
  }

  const access = evaluateRouteAccess(modules, pathname);
  if (access === 'forbidden') {
    return <ForbiddenRedirect from={pathname} />;
  }

  return <>{children}</>;
}

export default RoutePermissionGuard;
