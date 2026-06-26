import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * ✅ FIX: ProtectedRoute Guard
 * บังคับให้ผู้ใช้ต้องล็อกอินก่อนเข้าหน้า protected
 * ถ้ายังไม่ล็อกอิน จะ redirect ไป /login
 * 
 * วิธีเก่า (ไม่ใช้แล้ว):
 * - Comment ของ guard logic ถูกลบออก (ก่อนหน้านี้ bypass ทั้งหมด)
 *   ➜ ถ้าต้องปิด guard ชั่วคราว ให้ comment โค้ดตรง if (!isAuthenticated)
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
