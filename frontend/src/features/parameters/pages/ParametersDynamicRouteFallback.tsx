import { Navigate, useLocation } from 'react-router-dom';
import { useMyMenus } from '@/regionAPI/rbac';
import { CompanySetupPage } from '../setup-company';

const normalizePath = (path: string): string => {
  if (!path) return '/';
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
};

const ParametersDynamicRouteFallback = () => {
  const location = useLocation();
  const { menus } = useMyMenus();

  const currentPath = normalizePath(location.pathname);
  const accessiblePaths = new Set(
    menus
      .flatMap((menu) => [menu, ...(menu.children || [])])
      .map((menu) => normalizePath(menu.path || '/')),
  );

  // If this path is granted by DB and belongs to setup-company, fallback to existing company setup UI.
  if (currentPath.startsWith('/parameters/setup-company/') && accessiblePaths.has(currentPath)) {
    return <CompanySetupPage />;
  }

  return <Navigate to="/parameters/setup-company/setup-company-profile" replace />;
};

export default ParametersDynamicRouteFallback;
