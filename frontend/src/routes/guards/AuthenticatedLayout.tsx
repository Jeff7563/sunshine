import { MainLayout } from '@/layouts';
import ProtectedRoute from './ProtectedRoute';
import ProtectedModuleRoute from './ProtectedModuleRoute';

/** Layout สำหรับเส้นทางที่ต้อง login + มีสิทธิ์โมดูล */
export function AuthenticatedLayout() {
  return (
    <ProtectedRoute>
      <ProtectedModuleRoute>
        <MainLayout />
      </ProtectedModuleRoute>
    </ProtectedRoute>
  );
}
