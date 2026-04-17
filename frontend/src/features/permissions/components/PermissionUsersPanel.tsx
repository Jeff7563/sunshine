import { TbBolt, TbSearch, TbUser, TbUsersGroup } from 'react-icons/tb';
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
      className="overflow-hidden rounded-[28px] border border-stone-900/10 bg-white shadow-[0_24px_50px_rgba(15,23,42,0.06)]"
      style={{ clipPath: 'polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 0 100%)' }}
    >
      <div className="border-b border-stone-100 bg-[linear-gradient(180deg,#ffffff_0%,#fff7ed_100%)] px-5 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.32em] text-orange-600">Target selection</div>
            <div className="mt-1 text-lg font-black uppercase tracking-tight text-stone-900">Account Directory</div>
            <div className="mt-2 text-sm leading-6 text-stone-500">เลือก account เป้าหมายก่อนปรับสิทธิ์ใน matrix</div>
          </div>
          <div className="rounded-2xl bg-stone-950 p-3 text-orange-400 shadow-lg">
            <TbUsersGroup size={20} />
          </div>
        </div>
      </div>

      <div className="space-y-4 border-b border-stone-100 px-5 py-5">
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

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-[20px] border border-stone-200 bg-stone-50 px-4 py-3">
            <div className="text-[11px] uppercase tracking-[0.24em] text-stone-400">Visible</div>
            <div className="mt-2 text-2xl font-black text-stone-900">{accounts.length}</div>
          </div>
          <div className="rounded-[20px] border border-orange-200 bg-orange-50 px-4 py-3">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-orange-700">
              <TbBolt size={14} />
              Active target
            </div>
            <div className="mt-2 truncate text-sm font-black text-stone-900">{selectedAccUser || 'None'}</div>
          </div>
        </div>
      </div>

      <div className="max-h-[70vh] overflow-y-auto p-3">
        <div className="space-y-3">
          {accounts.map((account) => {
            const active = account.acc_user === selectedAccUser;
            return (
              <button
                key={account.acc_user}
                type="button"
                onClick={() => onSelectAccount(account.acc_user)}
                className={`w-full border px-4 py-4 text-left transition-all duration-200 ${
                  active
                    ? 'border-orange-300 bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_100%)] shadow-[0_22px_40px_rgba(251,146,60,0.14)]'
                    : 'border-stone-200 bg-white hover:border-orange-200 hover:bg-orange-50/40 hover:shadow-[0_14px_26px_rgba(15,23,42,0.06)]'
                }`}
                style={{ clipPath: 'polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)' }}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 rounded-[18px] p-2.5 ${active ? 'bg-stone-950 text-orange-400' : 'bg-orange-100 text-orange-600'}`}>
                    <TbUser size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-stone-900">
                          {account.acc_fname} {account.acc_lname}
                        </div>
                        <div className="truncate text-xs text-stone-500">@{account.acc_user}</div>
                      </div>
                      {active && <span className="rounded-full bg-stone-950 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-400">Live</span>}
                    </div>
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
            <div className="rounded-[22px] border border-dashed border-stone-300 px-4 py-10 text-center text-sm text-stone-500">
              ไม่พบผู้ใช้ที่ค้นหา
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PermissionUsersPanel;