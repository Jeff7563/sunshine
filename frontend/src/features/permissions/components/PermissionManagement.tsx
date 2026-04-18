import { TbShield, TbUsers } from 'react-icons/tb';
import PermissionMatrix from './PermissionMatrix';
import PermissionUsersPanel from './PermissionUsersPanel';
import { usePermissionManagement } from '../hooks/usePermissionManagement';

const PermissionManagement = () => {
  const {
    menus,
    accounts,
    selectedAccUser,
    permissions,
    loading,
    saving,
    search,
    error,
    notice,
    filteredAccounts,
    menuTree,
    selectedAccount,
    setSelectedAccUser,
    setSearch,
    updatePermission,
    toggleAllForMenu,
    handleSave,
    reloadPermissions,
  } = usePermissionManagement();

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 p-6">
      {/* Header */}
      <div className="rounded-xl bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-700">
              <TbShield size={18} />
              การจัดการสิทธิ์
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Permission Management</h1>
            <p className="text-gray-600">จัดการสิทธิ์การเข้าถึงเมนูสำหรับผู้ใช้งานในระบบ</p>
          </div>
          
          <div className="flex gap-4">
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-5 py-3">
              <div className="text-sm text-gray-600">Accounts</div>
              <div className="text-2xl font-bold text-gray-900">{accounts.length}</div>
            </div>
            <div className="rounded-lg border border-orange-200 bg-orange-50 px-5 py-3">
              <div className="text-sm text-orange-700">Menus</div>
              <div className="text-2xl font-bold text-orange-600">{menus.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700">
          {notice}
        </div>
      )}

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <PermissionUsersPanel
          accounts={filteredAccounts}
          selectedAccUser={selectedAccUser}
          search={search}
          onSearchChange={setSearch}
          onSelectAccount={setSelectedAccUser}
        />

        <PermissionMatrix
          selectedAccount={selectedAccount}
          selectedAccUser={selectedAccUser}
          saving={saving}
          menuTree={menuTree}
          permissions={permissions}
          onReload={reloadPermissions}
          onSave={handleSave}
          onToggleAll={toggleAllForMenu}
          onUpdatePermission={updatePermission}
        />
      </div>
    </div>
  );
};

export default PermissionManagement;