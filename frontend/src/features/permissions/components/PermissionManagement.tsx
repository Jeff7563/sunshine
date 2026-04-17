import { TbShieldHalfFilled } from 'react-icons/tb';
import PermissionMatrix from './PermissionMatrix';
import PermissionUsersPanel from './PermissionUsersPanel';
import { usePermissionManagement } from '../hooks/usePermissionManagement';

const PermissionManagement = () => {
  const {
    menus,
    users,
    selectedUsername,
    permissions,
    loading,
    saving,
    search,
    error,
    notice,
    filteredUsers,
    menuTree,
    selectedUser,
    setSelectedUsername,
    setSearch,
    updatePermission,
    toggleAllForMenu,
    handleSave,
    reloadPermissions,
  } = usePermissionManagement();

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-orange-200 bg-gradient-to-r from-white via-orange-50 to-white px-8 py-7 text-stone-900 shadow-[0_24px_60px_rgba(251,146,60,0.14)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-100 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-orange-700">
              <TbShieldHalfFilled size={16} />
              สิทธิ์การใช้งานระบบ
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight">จัดการสิทธิ์รายผู้ใช้</h1>
              <p className="mt-2 text-sm text-stone-600">
                เลือกผู้ใช้ทางซ้าย แล้วกำหนดสิทธิ์ตามเมนูทางขวาได้ทันที ทั้งดู เพิ่ม แก้ไข ลบ ส่งออก พิมพ์ และอนุมัติ
              </p>
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border border-orange-200 bg-white/90 p-4 text-sm text-stone-700 sm:grid-cols-2">
            <div>
              <div className="text-stone-500">จำนวนผู้ใช้</div>
              <div className="mt-1 text-2xl font-bold text-stone-900">{users.length}</div>
            </div>
            <div>
              <div className="text-stone-500">จำนวนเมนู</div>
              <div className="mt-1 text-2xl font-bold text-stone-900">{menus.length}</div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <PermissionUsersPanel
          users={filteredUsers}
          selectedUsername={selectedUsername}
          search={search}
          onSearchChange={setSearch}
          onSelectUser={setSelectedUsername}
        />

        <PermissionMatrix
          selectedUser={selectedUser}
          selectedUsername={selectedUsername}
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