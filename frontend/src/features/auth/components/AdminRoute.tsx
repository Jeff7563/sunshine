import { SectionTitle } from '@/components';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';

interface AdminRouteProps {
  children: ReactNode;
}

/**
 * ✅ FIX: AdminRoute Guard
 * ป้องกันหน้า admin - เฉพาะผู้ใช้ที่มี ADMIN role ถึงเข้าได้
 * - ถ้ายังไม่ล็อกอิน จะ redirect ไป /login
 * - ถ้าไม่ใช่ admin จะแสดงหน้า 403
 * 
 * วิธีเก่า (ไม่ใช้แล้ว):
 * - Guard logic ถูกลบออก (ก่อนหน้านี้เรียก useAuth() แต่คืน children โดยตรง)
 *   ➜ ถ้าต้องปิด guard ชั่วคราว ให้ comment โค้ด if (!isAdmin())
 */
const AdminRoute = ({ children }: AdminRouteProps) => {
  const { isAuthenticated, loading, isAdmin, requiresCompanySelection } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated && !requiresCompanySelection) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-2">
          <SectionTitle className="text-2xl font-bold text-slate-800">ไม่มีสิทธิ์เข้าถึง</SectionTitle>
          <p className="text-slate-500">คุณไม่มีสิทธิ์เข้าถึงหน้านี้ กรุณาติดต่อผู้ดูแลระบบ</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default AdminRoute;
