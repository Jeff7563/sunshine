import { TbSearch, TbUser } from 'react-icons/tb';
import type { PermissionAccount } from '../types';

interface PermissionUsersPanelProps {
  accounts: PermissionAccount[];
  selectedAccUser: string;
  search: string;
  onSearchChange: (value: string) => void;
  onSelectAccount: (accUser: string) => void;
}

const PermissionUsersPanel = ({
  accounts,
  selectedAccUser,
  search,
  onSearchChange,
  onSelectAccount,
}: PermissionUsersPanelProps) => {
  return (
    <section
      className="overflow-hidden rounded-[28px] border border-orange-100 bg-white shadow-[0_18px_40px_rgba(15,23,42,0.06)]"
      style={{ clipPath: 'polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)' }}
    >
      <div className="flex items-center justify-between border-b border-stone-100 bg-[linear-gradient(180deg,#ffffff_0%,#fff7ed_100%)] px-5 py-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.32em] text-orange-600">Role directory</div>
          <div className="mt-1 text-lg font-black uppercase tracking-tight text-stone-900">Select User</div>
        </div>
        <div className="h-10 w-1 bg-orange-500" />
      </div>

      <div className="border-b border-stone-100 px-5 py-5">
        <div
          className="flex items-center gap-3 border border-orange-200 bg-orange-50 px-4 py-3"
          style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
        >
          <TbSearch size={18} className="text-orange-500" />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ค้นหาชื่อหรือ acc_user"
            className="w-full bg-transparent text-sm text-stone-700 outline-none placeholder:text-stone-400"
          />
        </div>
      </div>

      <div className="max-h-[70vh] overflow-y-auto p-3">
        <div className="space-y-2">
          {accounts.map((account) => {
            const active = account.acc_user === selectedAccUser;
            return (
              <button
                key={account.acc_user}
                type="button"
                onClick={() => onSelectAccount(account.acc_user)}
                className={`w-full border px-4 py-4 text-left transition-all ${
                  active
                    ? 'border-orange-300 bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_100%)] shadow-[0_18px_36px_rgba(251,146,60,0.14)]'
                    : 'border-stone-200 bg-white hover:border-orange-200 hover:bg-orange-50/40'
                }`}
                style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 rounded-xl p-2 ${active ? 'bg-stone-950 text-orange-400' : 'bg-orange-100 text-orange-600'}`}>
                    <TbUser size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-stone-900">
                      {account.acc_fname} {account.acc_lname}
                    </div>
                    <div className="truncate text-xs text-stone-500">@{account.acc_user}</div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.18em]">
                      <span className="rounded-full bg-orange-50 px-2.5 py-1 text-orange-700">
                        {account.acc_duty || 'ไม่ระบุตำแหน่ง'}
                      </span>
                      {account.on_off && (
                        <span className={`rounded-full px-2.5 py-1 ${account.on_off === 'on' ? 'bg-orange-100 text-orange-700' : 'bg-stone-200 text-stone-600'}`}>
                          {account.on_off === 'on' ? 'ใช้งานอยู่' : 'ปิดใช้งาน'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {accounts.length === 0 && (
            <div className="rounded-2xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500">
              ไม่พบผู้ใช้ที่ค้นหา
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PermissionUsersPanel;