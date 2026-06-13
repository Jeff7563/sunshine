import { TbAlertCircle, TbCheck, TbRefresh } from 'react-icons/tb';
import { CheckPermissionPanel } from '../components/rbac-api/CheckPermissionPanel';
import { PermissionCreatePanel } from '../components/rbac-api/PermissionCreatePanel';
import { RbacApiOverview } from '../components/rbac-api/RbacApiOverview';
import { RoutePolicyPanel } from '../components/rbac-api/RoutePolicyPanel';
import { UserRoleApiPanel } from '../components/rbac-api/UserRoleApiPanel';
import { RBAC_API_TABS } from '../constants/rbacApiConstants';
import { useRbacApiWorkspace } from '../hooks/useRbacApiWorkspace';
import type { RbacApiTab } from '../types/rbacApi.types';

export const RbacApiPage = () => {
  const backendUrl = String((import.meta as { env?: { VITE_BACKEND_URL?: string } }).env?.VITE_BACKEND_URL ?? '').trim();

  const {
    activeTab,
    setActiveTab,
    loading,
    busy,
    error,
    notice,
    isConnected,
    roles,
    permissions,
    users,
    routePolicies,
    permissionById,
    stats,
    loadMaster,
    createRoutePolicy,
    createPermission,
  } = useRbacApiWorkspace();

  const onNavigate = (tab: RbacApiTab) => setActiveTab(tab);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {RBAC_API_TABS.map((tab) => {
            const isActive = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={
                  isActive
                    ? 'rounded-full bg-primary-500 px-4 py-2 text-xs font-semibold text-white shadow-sm'
                    : 'rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50'
                }
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => loadMaster()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <TbRefresh size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {(error || notice) && (
        <div className="space-y-2">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              <TbAlertCircle size={16} /> {error}
            </div>
          )}
          {notice && (
            <div className="flex items-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-3 py-2 text-sm text-primary-800">
              <TbCheck size={16} /> {notice}
            </div>
          )}
        </div>
      )}

      {loading && activeTab === 'overview' ? (
        <div className="flex min-h-[16rem] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <RbacApiOverview
              stats={stats}
              backendUrl={backendUrl}
              isConnected={isConnected}
              onNavigate={onNavigate}
            />
          )}
          {activeTab === 'routes' && (
            <RoutePolicyPanel
              policies={routePolicies}
              permissions={permissions}
              permissionById={permissionById}
              busy={busy}
              onCreate={createRoutePolicy}
            />
          )}
          {activeTab === 'permissions' && (
            <PermissionCreatePanel
              permissions={permissions}
              busy={busy}
              onCreate={createPermission}
            />
          )}
          {activeTab === 'users' && (
            <UserRoleApiPanel users={users} roles={roles} onMutate={loadMaster} />
          )}
          {activeTab === 'check' && (
            <CheckPermissionPanel users={users} permissions={permissions} />
          )}
        </>
      )}
    </div>
  );
};
