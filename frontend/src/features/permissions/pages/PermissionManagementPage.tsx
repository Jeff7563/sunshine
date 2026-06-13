import { useMemo, useState } from 'react';
import { PageTitle } from '@/components';
import { TbAlertCircle, TbCheck, TbShieldHalf, TbUser } from 'react-icons/tb';
import { usePermissionManagement } from '../hooks/usePermissionManagement';
import { usePermissionDrafts } from '../hooks/usePermissionDrafts';
import { EffectivePermissionsCard } from '../components/rbac/EffectivePermissionsCard';
import { MenuApiPermissionsCard } from '../components/rbac/MenuApiPermissionsCard';
import { ManagingUserBar } from '../components/rbac/ManagingUserBar';
import { UserSelectorPanel } from '../components/rbac/UserSelectorPanel';

export const PermissionManagement = () => {
  const {
    filteredUsers,
    roles,
    permissionCatalog,
    selectedUkhId,
    selectedUser,
    permissions,
    menuVisibility,
    menuActionPermissions,
    loading,
    loadingPerms,
    loadingMenuVisibility,
    loadingMenuActionPermissions,
    error,
    notice,
    search,
    setSearch,
    setSelectedUkhId,
    assignRole,
    removeRole,
    setUserMenuVisibility,
    setUserMenuActionPermission,
    refreshSelectedUserAccess,
  } = usePermissionManagement({ includeUserDirectory: true });

  const [roleId, setRoleId] = useState<number | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const {
    actionColumns,
    combinedRows,
    permissionCodeToId,
    draftVisibility,
    draftActions,
    saveErrorByKey,
    lastSaveSummary,
    savingVisibility,
    savingActions,
    combinedDraftCount,
    onToggleVisibilityDraft,
    onToggleActionDraft,
    onSaveMenuAndApi,
    clearDrafts,
    selectAllPermissions,
    visibilityColumnState,
    actionColumnStates,
    toggleVisibilityColumn,
    toggleActionColumn,
  } = usePermissionDrafts({
    selectedUser,
    menuVisibility,
    menuActionPermissions,
    permissionCatalog,
    setUserMenuVisibility,
    setUserMenuActionPermission,
    refreshSelectedUserAccess,
  });

  const selectedRoleCount = selectedUser?.roles.length ?? 0;
  const effectiveMenuCount = useMemo(() => {
    return permissions.filter(
      (item) => item.can_view || item.can_create || item.can_update || item.can_cancel || item.can_export || item.can_print,
    ).length;
  }, [permissions]);

  const onAddRole = async () => {
    if (!selectedUser || !roleId) return;
    setBusyKey(`role-add-${roleId}`);
    try {
      await assignRole(selectedUser.ukh_id, roleId);
    } finally {
      setBusyKey(null);
    }
  };

  const onRemoveRole = async (removeRoleId: number) => {
    if (!selectedUser) return;
    setBusyKey(`role-remove-${removeRoleId}`);
    try {
      await removeRole(selectedUser.ukh_id, removeRoleId);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
            <TbShieldHalf size={20} />
          </div>
          <div>
            <PageTitle className="text-slate-900">RBAC Workspace ใหม่</PageTitle>
            <p className="text-sm text-slate-600">หน้าเดียวสำหรับเลือกผู้ใช้, จัดการ role, กำหนดเมนู และกำหนด action API</p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
            ผู้ใช้ทั้งหมด: <span className="font-semibold text-slate-900">{filteredUsers.length}</span>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
            Roles ผู้ใช้ที่เลือก: <span className="font-semibold text-slate-900">{selectedRoleCount}</span>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
            เมนูที่เข้าถึงได้จริง: <span className="font-semibold text-slate-900">{selectedUser ? effectiveMenuCount : 0}</span>
          </div>
        </div>
      </div>

      {(error || notice) && (
        <div className="space-y-2">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-primary-200 bg-primary-50 px-3 py-2 text-sm text-primary-800">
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

      {loading ? (
        <div className="flex min-h-[16rem] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[18rem,minmax(0,1fr)]">
          <UserSelectorPanel
            users={filteredUsers}
            selectedUkhId={selectedUkhId}
            search={search}
            onSearchChange={setSearch}
            onSelectUser={setSelectedUkhId}
          />

          <div className="space-y-4">
            {!selectedUser ? (
              <div className="flex min-h-[20rem] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white text-center text-slate-600 shadow-sm">
                <TbUser size={36} className="mb-2 opacity-40" />
                <p className="font-medium text-slate-800">เลือกผู้ใช้จากฝั่งซ้ายเพื่อเริ่มกำหนดสิทธิ์</p>
              </div>
            ) : (
              <>
                <ManagingUserBar
                  user={selectedUser}
                  roles={roles}
                  roleId={roleId}
                  busyKey={busyKey}
                  onRoleIdChange={setRoleId}
                  onAddRole={onAddRole}
                  onRemoveRole={onRemoveRole}
                />

                <div className="grid gap-4 2xl:grid-cols-2">
                  <MenuApiPermissionsCard
                    loading={loadingMenuVisibility || loadingMenuActionPermissions}
                    combinedRows={combinedRows}
                    actionColumns={actionColumns}
                    permissionCodeToId={permissionCodeToId}
                    draftVisibility={draftVisibility}
                    draftActions={draftActions}
                    saveErrorByKey={saveErrorByKey}
                    lastSaveSummary={lastSaveSummary}
                    combinedDraftCount={combinedDraftCount}
                    savingVisibility={savingVisibility}
                    savingActions={savingActions}
                    onClearDrafts={clearDrafts}
                    onSave={onSaveMenuAndApi}
                    onToggleVisibilityDraft={onToggleVisibilityDraft}
                    onToggleActionDraft={onToggleActionDraft}
                    selectAllPermissions={selectAllPermissions}
                    visibilityColumnState={visibilityColumnState}
                    actionColumnStates={actionColumnStates}
                    onToggleVisibilityColumn={toggleVisibilityColumn}
                    onToggleActionColumn={toggleActionColumn}
                  />

                  <EffectivePermissionsCard loading={loadingPerms} permissions={permissions} />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
