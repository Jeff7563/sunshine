import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';
import ForbiddenRedirect from './ForbiddenRedirect';

interface AdminRouteProps {
  children: ReactNode;
}

/** เฉพาะ admin — ไม่ใช่ admin จะไป /status/403 */
const AdminRoute = ({ children }: AdminRouteProps) => {
  const { pathname } = useLocation();
  const { isAuthenticated, loading, isAdmin, requiresCompanySelection } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated && !requiresCompanySelection) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin()) {
    return <ForbiddenRedirect from={pathname} />;
  }

  return <>{children}</>;
};

export default AdminRoute;
