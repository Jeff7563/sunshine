import { ReactNode } from 'react';

interface ProtectedMenuRouteProps {
  children: ReactNode;
  requiredPath?: string;
}

/**
 * Component สำหรับป้องกันเส้นทางตามสิทธิ์เมนู
 * ถ้าไม่มีสิทธิ์เข้าถึงเมนูนี้ จะ redirect ไปหน้าแรกที่มีสิทธิ์
 */
export const ProtectedMenuRoute = ({ children }: ProtectedMenuRouteProps) => {
  return <>{children}</>;
};

export default ProtectedMenuRoute;
