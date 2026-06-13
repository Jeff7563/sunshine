import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useMenu } from '../../../hooks';
import { isDevOpsUser } from '../utils/devopsAccess';

type DevOpsOnlyRouteProps = {
  children: ReactNode;
  fallbackPath?: string;
};

/**
 * อนุญาตเฉพาะผู้ใช้ที่มี role DEVOPS (จาก /auth/accessible-menus → role_codes)
 */
export const DevOpsOnlyRoute = ({ children, fallbackPath = '/rbac' }: DevOpsOnlyRouteProps) => {
  const { loading, roleCodes } = useMenu();

  if (loading) {
    return (
      <div className="flex min-h-[12rem] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!isDevOpsUser(roleCodes)) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};
