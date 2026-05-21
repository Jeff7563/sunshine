import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthLoadingScreen from './AuthLoadingScreen';

interface AdminRouteProps {
  children: ReactNode;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const { isAdmin, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <AuthLoadingScreen message="กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ..." />;
  }

  if (!isAuthenticated || !isAdmin()) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default AdminRoute;
