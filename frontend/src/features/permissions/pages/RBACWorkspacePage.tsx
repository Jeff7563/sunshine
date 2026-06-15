import { PageTitle } from '@/components';
import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMenu } from '../../../hooks';
import { DevOpsOnlyRoute } from '../components/DevOpsOnlyRoute';
import { isDevOpsUser } from '../utils/devopsAccess';
import { MenuManagementPage } from './MenuManagementPage';
import { PermissionManagement } from './PermissionManagementPage';
import { RbacApiPage } from './RbacApiPage';
import { SetTemplatePage } from './SetTemplatePage';

type RBACTabKey = 'users' | 'menus' | 'api' | 'templates';

interface RBACTab {
  key: RBACTabKey;
  label: string;
  path: string;
  devOpsOnly?: boolean;
}

const RBAC_TABS: RBACTab[] = [
  { key: 'users', label: 'ผู้ใช้และสิทธิ์', path: '/rbac' },
  { key: 'menus', label: 'เพิ่มเมนู', path: '/rbac/menus' },
  { key: 'api', label: 'RBAC API', path: '/rbac/api-tools', devOpsOnly: true },
  { key: 'templates', label: 'Set Template', path: '/set-template' },
];

const pathToTab = (pathname: string): RBACTabKey => {
  if (pathname.startsWith('/accounts') || pathname.startsWith('/permissions')) return 'users';
  if (pathname.startsWith('/rbac/api-tools')) return 'api';
  if (pathname.startsWith('/rbac/menus') || pathname.startsWith('/menu-management')) return 'menus';
  if (pathname.startsWith('/rbac')) return 'users';
  if (pathname.startsWith('/set-template')) return 'templates';
  return 'users';
};

export const RBACWorkspace = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { roleCodes, loading: menuLoading } = useMenu();

  const canAccessDevOpsTools = isDevOpsUser(roleCodes);

  const visibleTabs = useMemo(
    () => RBAC_TABS.filter((tab) => !tab.devOpsOnly || canAccessDevOpsTools),
    [canAccessDevOpsTools],
  );

  useEffect(() => {
    if (location.pathname.startsWith('/menu-management')) {
      navigate('/rbac/menus', { replace: true });
      return;
    }
    const isLegacyPath = ['/route-policies', '/system-operations', '/administration']
      .some((path) => location.pathname.startsWith(path));
    if (isLegacyPath) {
      navigate('/rbac', { replace: true });
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    if (menuLoading) return;
    if (location.pathname.startsWith('/rbac/api-tools') && !canAccessDevOpsTools) {
      navigate('/rbac', { replace: true });
    }
  }, [canAccessDevOpsTools, location.pathname, menuLoading, navigate]);

  const activeTab = useMemo<RBACTabKey>(() => {
    return pathToTab(location.pathname);
  }, [location.pathname]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <PageTitle className="text-slate-900">RBAC Frontend ใหม่</PageTitle>
        <p className="mt-1 text-sm text-slate-600">
          โครงหน้าเดิมที่ซ้ำถูกตัดออก เหลือเฉพาะหน้าที่จำเป็นและอ่านง่าย
          {canAccessDevOpsTools && (
            <span className="ml-1 text-primary-800">· แท็บ RBAC API สำหรับ DevOps เท่านั้น</span>
          )}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {visibleTabs.map((tab) => {
            const isActive = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => navigate(tab.path)}
                className={
                  isActive
                    ? 'rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white'
                    : 'rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50'
                }
              >
                {tab.label}
                {tab.devOpsOnly && (
                  <span className="ml-1.5 rounded bg-primary-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    DevOps
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'users' && <PermissionManagement />}
      {activeTab === 'menus' && <MenuManagementPage />}
      {activeTab === 'api' && (
        <DevOpsOnlyRoute>
          <RbacApiPage />
        </DevOpsOnlyRoute>
      )}
      {activeTab === 'templates' && <SetTemplatePage />}
    </div>
  );
};
