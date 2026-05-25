import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthLoadingScreen from './AuthLoadingScreen';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // ระหว่างที่กำลังโหลดข้อมูล User ให้แสดง Loading ก่อน (เพื่อไม่ให้เด้งไปหน้า Login ทั้งที่ Token ยังเช็คไม่เสร็จ)
  if (loading) {
    return <AuthLoadingScreen message="กำลังตรวจสอบสิทธิ์..." />;
  }

  // ถ้าไม่มี Token (ไม่ได้ Login หรือ Token หมดอายุ) ให้เด้งไปหน้า Login
  if (!isAuthenticated) {
    // บันทึก URL ที่ผู้ใช้พยายามจะเข้าไว้ เพื่อที่พอ Login เสร็จจะได้เด้งกลับมาหน้านี้ถูก
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
