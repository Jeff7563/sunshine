import { TbArrowUpRight, TbShieldHalfFilled } from 'react-icons/tb';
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
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div
      className="space-y-6 rounded-[36px] p-4 md:p-6"
      style={{
        background:
          'radial-gradient(circle at top right, rgba(251, 146, 60, 0.16), transparent 24%), linear-gradient(180deg, #fffaf5 0%, #ffffff 38%, #fff7ed 100%)',
      }}
    >
      <section
        className="overflow-hidden rounded-[30px] border border-orange-200 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.08)]"
        style={{ clipPath: 'polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)' }}
      >
        <div className="grid gap-0 xl:grid-cols-[minmax(0,1.2fr)_360px]">
          <div className="relative overflow-hidden bg-[linear-gradient(135deg,#0f172a_0%,#18181b_58%,#ea580c_160%)] px-8 py-9 text-white md:px-10">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(15, 23, 42, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.06) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />
            <div className="absolute -right-20 top-0 h-40 w-40 rotate-12 border border-white/20" />
            <div className="absolute bottom-0 right-10 h-1 w-28 bg-orange-500" />

            <div className="relative max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.28em] text-orange-200 backdrop-blur">
                <TbShieldHalfFilled size={16} />
                Role & Permissions Dashboard
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-orange-300">Role governance and permission control</p>
                <h1 className="max-w-xl text-4xl font-black uppercase leading-none tracking-tight md:text-5xl">
                  Role & Permissions
                  <span className="block text-orange-400">Dashboard</span>
                </h1>
                <p className="max-w-xl text-sm leading-6 text-white/72 md:text-base">
                  มองเห็นผู้ใช้ ตำแหน่งงาน และ permission matrix พร้อมกันในจอเดียว เพื่อจัดการ role-based access ได้เร็วและแม่นยำขึ้น
                </p>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-white/80">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2">
                  <span className="h-2 w-2 rounded-full bg-orange-400" />
                  Role-aware governance
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2">
                  <TbArrowUpRight size={14} />
                  Fast permission updates
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white px-6 py-7 md:px-7">
            <div className="space-y-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.32em] text-orange-600">Live overview</div>
                <h2 className="mt-2 text-2xl font-black uppercase tracking-tight text-stone-900">Dashboard Overview</h2>
              </div>

              <div className="grid gap-3">
                <div
                  className="border border-orange-200 bg-orange-50 px-4 py-4"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)' }}
                >
                  <div className="text-xs uppercase tracking-[0.24em] text-orange-600">Users</div>
                  <div className="mt-2 text-4xl font-black leading-none text-stone-950">{accounts.length}</div>
                  <div className="mt-2 text-sm text-stone-600">ผู้ใช้ที่พร้อมบริหาร role และสิทธิ์</div>
                </div>

                <div
                  className="border border-stone-200 bg-stone-950 px-4 py-4 text-white"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)' }}
                >
                  <div className="text-xs uppercase tracking-[0.24em] text-white/50">Menus</div>
                  <div className="mt-2 text-4xl font-black leading-none text-orange-400">{menus.length}</div>
                  <div className="mt-2 text-sm text-white/70">รายการเมนูที่ถูกควบคุมใน dashboard นี้</div>
                </div>

                <div
                  className="border border-stone-200 bg-white px-4 py-4"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)' }}
                >
                  <div className="text-xs uppercase tracking-[0.24em] text-stone-400">Selected profile</div>
                  <div className="mt-2 text-lg font-bold text-stone-900">
                    {selectedAccount ? `${selectedAccount.acc_fname} ${selectedAccount.acc_lname}` : 'ยังไม่ได้เลือก'}
                  </div>
                  <div className="mt-1 text-sm text-stone-500">
                    {selectedAccount ? `@${selectedAccount.acc_user}` : 'เลือกผู้ใช้เพื่อเริ่มแก้สิทธิ์'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div
          className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700"
          style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          className="rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4 text-sm text-orange-700"
          style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
        >
          {notice}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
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