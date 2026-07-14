import { useLocation } from 'react-router-dom';
import { useAuth } from '@/regionAPI/auth/useAuth';

/**
 * เช็คว่าผู้ใช้มีสิทธิ์แก้ไขวันที่/เวลาเอกสารของหน้าปัจจุบันหรือไม่
 * (action code `EDIT_DATE` ใน RBAC permission matrix — admin ผ่านเสมอ)
 *
 * @param menuPath ระบุ route ของเมนูเองได้ กรณี path ปัจจุบันมี param ต่อท้าย
 *                 (เช่นหน้า `/sales/order/:id` ให้ส่ง `/sales/order`) — ไม่ส่ง = pathname ปัจจุบัน
 */
export const useCanEditDate = (menuPath?: string): boolean => {
  const { hasPermission, isAdmin } = useAuth();
  const { pathname } = useLocation();
  return isAdmin() || hasPermission(menuPath ?? pathname, 'edit_date');
};

export default useCanEditDate;
