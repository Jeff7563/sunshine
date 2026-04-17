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
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">เลือกผู้ใช้งาน</h2>
        <p className="mt-1 text-sm text-gray-600">เลือก account เพื่อจัดการสิทธิ์</p>
      </div>

      <div className="mb-4">
        <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5">
          <TbSearch size={18} className="text-gray-400" />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ค้นหาชื่อหรือ username"
            className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
          />
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-gray-600">
        <span>ทั้งหมด {accounts.length} คน</span>
        {selectedAccUser && <span className="text-orange-600">● กำลังแก้ไข</span>}
      </div>

      <div className="max-h-[calc(100vh-400px)] space-y-2 overflow-y-auto">
        {accounts.map((account) => {
          const active = account.acc_user === selectedAccUser;
          return (
            <button
              key={account.acc_user}
              type="button"
              onClick={() => onSelectAccount(account.acc_user)}
              className={`w-full rounded-lg border p-4 text-left transition-all ${
                active
                  ? 'border-orange-500 bg-orange-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-orange-300 hover:bg-orange-50/50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`rounded-lg p-2 ${active ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  <TbUser size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-gray-900">
                        {account.acc_fname} {account.acc_lname}
                      </div>
                      <div className="text-sm text-gray-500">@{account.acc_user}</div>
                    </div>
                    {active && (
                      <span className="rounded-md bg-orange-600 px-2 py-1 text-xs font-medium text-white">
                        กำลังแก้ไข
                      </span>
                    )}
                  </div>
                  {account.acc_duty && (
                    <div className="mt-2 text-sm text-gray-600">{account.acc_duty}</div>
                  )}
                </div>
              </div>
            </button>
          );
        })}

        {accounts.length === 0 && (
          <div className="rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
            ไม่พบผู้ใช้ที่ค้นหา
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionUsersPanel;