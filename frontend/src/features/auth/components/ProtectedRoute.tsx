import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // ระหว่างที่กำลังโหลดข้อมูล User ให้แสดง Loading ก่อน (เพื่อไม่ให้เด้งไปหน้า Login ทั้งที่ Token ยังเช็คไม่เสร็จ)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold animate-pulse">กำลังตรวจสอบสิทธิ์...</p>
        </div>
      </div>
    );
  }

  // ถ้าไม่มีข้อมูล User (ไม่ได้ Login หรือ Token หมดอายุ) ให้เด้งไปหน้า Login
  if (!isAuthenticated) {
    // บันทึก URL ที่ผู้ใช้พยายามจะเข้าไว้ เพื่อที่พอ Login เสร็จจะได้เด้งกลับมาหน้านี้ถูก
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;