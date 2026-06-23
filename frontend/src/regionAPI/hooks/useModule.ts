import { useAuth } from '@/features/auth/hooks/useAuth';

/**
 * สะพาน Navbar ↔ Auth — ส่งต่อ `modules` / `roleCodes` จาก `useAuth`
 *
 * ใช้ใน: `layouts/navbars/Navbar.tsx`, `layouts/MainLayout.tsx`
 * ต้นทางข้อมูล: GET `/api/auth/profile` → backend `session.rs`
 */
export const useModule = () => {
  const { modules, roleCodes, loading } = useAuth();

  return {
    modules,
    roleCodes,
    loading,
    error: null,
  };
};
