import type { ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

interface AdminRouteProps {
  children: ReactNode;
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  useAuth();

  return <>{children}</>;
};

export default AdminRoute;
