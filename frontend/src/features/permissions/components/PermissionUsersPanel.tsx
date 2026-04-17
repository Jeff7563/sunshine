import { TbSearch, TbUser } from 'react-icons/tb';
import type { PermissionUser } from '../types';

interface PermissionUsersPanelProps {
  users: PermissionUser[];
  selectedUsername: string;
  search: string;
  onSearchChange: (value: string) => void;
  onSelectUser: (username: string) => void;
}

const PermissionUsersPanel = ({
  users,
  selectedUsername,
  search,
  onSearchChange,
  onSelectUser,
}: PermissionUsersPanelProps) => {
  return (
    <section className="overflow-hidden rounded-[28px] border border-orange-100 bg-white shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
      <div className="border-b border-stone-100 px-5 py-5">
        <div className="flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3">
          <TbSearch size={18} className="text-orange-500" />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ค้นหาชื่อหรือ username"
            className="w-full bg-transparent text-sm text-stone-700 outline-none placeholder:text-stone-400"
          />
        </div>
      </div>

      <div className="max-h-[70vh] overflow-y-auto p-3">
        <div className="space-y-2">
          {users.map((user) => {
            const active = user.acc_user === selectedUsername;
            return (
              <button
                key={user.acc_user}
                type="button"
                onClick={() => onSelectUser(user.acc_user)}
                className={`w-full rounded-2xl border px-4 py-4 text-left transition-all ${
                  active
                    ? 'border-orange-300 bg-orange-50 shadow-[0_12px_30px_rgba(251,146,60,0.12)]'
                    : 'border-stone-200 bg-white hover:border-orange-200 hover:bg-orange-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 rounded-xl p-2 ${active ? 'bg-orange-500 text-white' : 'bg-orange-100 text-orange-600'}`}>
                    <TbUser size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-stone-900">
                      {user.acc_fname} {user.acc_lname}
                    </div>
                    <div className="truncate text-xs text-stone-500">@{user.acc_user}</div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-orange-50 px-2.5 py-1 text-orange-700">
                        {user.acc_duty || 'ไม่ระบุตำแหน่ง'}
                      </span>
                      {user.on_off && (
                        <span className={`rounded-full px-2.5 py-1 ${user.on_off === 'on' ? 'bg-orange-100 text-orange-700' : 'bg-stone-200 text-stone-600'}`}>
                          {user.on_off === 'on' ? 'ใช้งานอยู่' : 'ปิดใช้งาน'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {users.length === 0 && (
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