// Protected Route Component
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/hooks/useAuth';


interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?: string;
}

const ProtectedRoute = ({ children, requiredPermission: _requiredPermission }: ProtectedRouteProps) => {
  // TODO: เปิด authen กลับมาเมื่อ backend พร้อม
  // const { isAuthenticated, hasPermission, loading } = useAuth();
  // const location = useLocation();

  // TODO: ข้ามล็อกอินชั่วคราว (ลบบล็อกนี้เมื่อเสร็จ dev)
  return <>{children}</>;

  /* eslint-disable no-unreachable */
  if (loading) {
    return null;
  }

  // if (!isAuthenticated) {
  //   return (
  //     <Navigate
  //       to="/login"
  //       state={{ from: location.pathname }}
  //       replace
  //     />
  //   );
  // }

  // Check permission if required
  if (requiredPermission && !hasPermission(requiredPermission!)) {
    return (
      <Navigate
        to="/dashboard"
        state={{ from: location.pathname }}
        replace
      />
    );
  }
  /* eslint-enable no-unreachable */

  return <>{children}</>;
};

export default ProtectedRoute;