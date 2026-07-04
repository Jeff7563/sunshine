import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * บังคับให้ผู้ใช้ต้องล็อกอินก่อนเข้าหน้า protected
 */
const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, loading, requiresCompanySelection } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
  }

  if (!isAuthenticated && !requiresCompanySelection) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
