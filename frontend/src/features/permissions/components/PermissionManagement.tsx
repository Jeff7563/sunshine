import { TbAperture, TbArrowUpRight, TbRouteAltLeft, TbShieldHalfFilled, TbTargetArrow } from 'react-icons/tb';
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
      className="space-y-6 rounded-[32px] p-4 md:p-6"
      style={{
        background:
          'radial-gradient(circle at 12% 8%, rgba(251, 146, 60, 0.2), transparent 22%), radial-gradient(circle at 90% 15%, rgba(15, 23, 42, 0.1), transparent 18%), linear-gradient(180deg, #fff9f2 0%, #ffffff 34%, #fff4e6 100%)',
      }}
    >
      <section
        className="overflow-hidden rounded-[30px] border border-stone-900/10 bg-white shadow-[0_30px_90px_rgba(15,23,42,0.08)]"
        style={{ clipPath: 'polygon(0 0, calc(100% - 28px) 0, 100% 28px, 100% 100%, 0 100%)' }}
      >
        <div className="grid gap-0 xl:grid-cols-[minmax(0,1.35fr)_380px]">
          <div className="relative overflow-hidden bg-[linear-gradient(135deg,#111827_0%,#0f172a_45%,#1c1917_72%,#ea580c_150%)] px-8 py-9 text-white md:px-10">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '34px 34px',
              }}
            />
            <div className="absolute -right-16 top-10 h-44 w-44 rotate-12 border border-white/10" />
            <div className="absolute bottom-7 right-10 h-[2px] w-28 bg-orange-500" />
            <div className="absolute left-0 top-0 h-full w-28 bg-[linear-gradient(90deg,rgba(255,255,255,0.04),transparent)]" />

            <div className="relative max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.28em] text-orange-200 backdrop-blur">
                <TbShieldHalfFilled size={16} />
                Access Control Studio
              </div>

              <div className="space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-orange-300">Precision routing for account access</p>
                <h1 className="max-w-2xl text-4xl font-black uppercase leading-[0.92] tracking-tight md:text-6xl">
                  Permission
                  <span className="block text-orange-400">Control Deck</span>
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-white/72 md:text-base">
                  ออกแบบให้เลือก account, ตรวจสถานะ, และปรับ permission matrix ได้จากจอเดียวแบบชัดเจน อ่านเร็ว และลงสิทธิ์ได้แม่นกว่าหน้าเดิม
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <div className="rounded-[24px] border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-orange-200">
                    <TbAperture size={16} />
                    Accounts
                  </div>
                  <div className="mt-3 text-3xl font-black text-white">{accounts.length}</div>
                  <div className="mt-2 text-sm text-white/65">รายการที่พร้อมปรับสิทธิ์</div>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-orange-200">
                    <TbRouteAltLeft size={16} />
                    Menus
                  </div>
                  <div className="mt-3 text-3xl font-black text-orange-400">{menus.length}</div>
                  <div className="mt-2 text-sm text-white/65">เส้นทางที่ถูกควบคุม</div>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-white/10 p-4 backdrop-blur">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-orange-200">
                    <TbTargetArrow size={16} />
                    Focus
                  </div>
                  <div className="mt-3 truncate text-lg font-black text-white">
                    {selectedAccount ? selectedAccount.acc_user : 'No target'}
                  </div>
                  <div className="mt-2 text-sm text-white/65">account ที่กำลังแก้ไขอยู่</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[linear-gradient(180deg,#fffdf8_0%,#fff2df_100%)] px-6 py-7 md:px-7">
            <div className="space-y-5">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.32em] text-orange-600">Command snapshot</div>
                <h2 className="mt-2 text-2xl font-black uppercase tracking-tight text-stone-900">Live Status</h2>
              </div>

              <div className="grid gap-3">
                <div
                  className="border border-orange-200 bg-white px-4 py-4"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
                >
                  <div className="text-xs uppercase tracking-[0.24em] text-orange-600">Selected account</div>
                  <div className="mt-2 text-lg font-black leading-tight text-stone-950">
                    {selectedAccount ? `${selectedAccount.acc_fname} ${selectedAccount.acc_lname}` : 'ยังไม่ได้เลือก'}
                  </div>
                  <div className="mt-2 text-sm text-stone-600">
                    {selectedAccount ? `@${selectedAccount.acc_user}` : 'เลือก account จากแผงซ้ายเพื่อเริ่มปรับสิทธิ์'}
                  </div>
                </div>

                <div
                  className="border border-stone-200 bg-stone-950 px-4 py-4 text-white"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
                >
                  <div className="text-xs uppercase tracking-[0.24em] text-white/50">Search state</div>
                  <div className="mt-2 truncate text-xl font-black leading-none text-orange-400">{search || 'All accounts'}</div>
                  <div className="mt-2 text-sm text-white/70">กำลังมองเห็น {filteredAccounts.length} account ในรายการ</div>
                </div>

                <div
                  className="border border-orange-100 bg-orange-50 px-4 py-4"
                  style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
                >
                  <div className="text-xs uppercase tracking-[0.24em] text-orange-700">Action note</div>
                  <div className="mt-2 text-sm font-medium leading-6 text-stone-700">
                    ใช้แผงซ้ายคัด account เป้าหมาย แล้วปรับสิทธิ์ทีละเมนูใน matrix ด้านขวา จากนั้นกดบันทึกเพื่อเขียนค่าลงระบบ
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-sm text-stone-700 shadow-sm">
                <TbArrowUpRight size={16} className="text-orange-500" />
                Access edits are applied per account
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div
          className="rounded-[24px] border border-rose-200 bg-[linear-gradient(180deg,#fff1f2_0%,#fff7f7_100%)] px-5 py-4 text-sm text-rose-700 shadow-[0_12px_30px_rgba(244,63,94,0.08)]"
          style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          className="rounded-[24px] border border-orange-200 bg-[linear-gradient(180deg,#fff7ed_0%,#ffffff_100%)] px-5 py-4 text-sm text-orange-700 shadow-[0_12px_30px_rgba(251,146,60,0.08)]"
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