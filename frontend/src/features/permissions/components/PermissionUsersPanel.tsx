import { TbSearch, TbUser } from 'react-icons/tb';
import type { PermissionAccount } from '../types';

interface PermissionUsersPanelProps {
  accounts: PermissionAccount[]; // รายชื่อผู้ใช้ทั้งหมด (หลังกรองตามคำค้นหาแล้ว)
  selectedAccUser: string; // Username ของผู้ใช้ที่เลือก
  search: string; // คำค้นหา
  onSearchChange: (value: string) => void; // ฟังก์ชันเปลี่ยนคำค้นหา
  onSelectAccount: (accUser: string) => void; // ฟังก์ชันเลือกผู้ใช้
}

/**
 * Component แสดงรายชื่อผู้ใช้ในรูปแบบตาราง
 * - มี Search Bar สำหรับค้นหา
 * - แสดงข้อมูล: ชื่อ-นามสกุล, Username, สาขา, ตำแหน่ง
 * - Highlight แถวที่เลือกด้วยสี gray-200
 */
const PermissionUsersPanel = ({
  accounts,
  selectedAccUser,
  search,
  onSearchChange,
  onSelectAccount,
}: PermissionUsersPanelProps) => {
  return (
    <div className="bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-gray-900">เลือกผู้ใช้งาน</h2>
        <p className="mt-1 text-sm text-gray-600">เลือก account เพื่อจัดการสิทธิ์</p>
      </div>

      <div className="mb-4">
        <div className="flex items-center gap-3 border border-gray-200 bg-gray-50 px-4 py-2.5">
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
        {selectedAccUser && <span className="text-orange-500">● กำลังแก้ไข</span>}
      </div>

      <div className="max-h-[calc(100vh-400px)] overflow-auto border border-gray-200">
        <table className="w-full">
          <thead className="sticky top-0 bg-gray-100 text-left text-sm">
            <tr>
              <th className="border-b border-gray-200 px-4 py-3 font-semibold text-gray-700">ชื่อ-นามสกุล</th>
              <th className="border-b border-gray-200 px-4 py-3 font-semibold text-gray-700">Username</th>
              <th className="border-b border-gray-200 px-4 py-3 font-semibold text-gray-700">สาขา</th>
              <th className="border-b border-gray-200 px-4 py-3 font-semibold text-gray-700">ตำแหน่ง</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => {
              const active = account.acc_user === selectedAccUser;
              return (
                <tr
                  key={account.acc_user}
                  onClick={() => onSelectAccount(account.acc_user)}
                  className={`cursor-pointer transition-colors ${
                    active
                      ? 'bg-gray-200 text-gray-900'
                      : 'bg-white hover:bg-gray-50'
                  }`}
                >
                  <td className="border-b border-gray-100 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <TbUser size={18} className={active ? 'text-gray-700' : 'text-gray-400'} />
                      <span className={`font-medium ${active ? 'text-gray-900' : 'text-gray-900'}`}>
                        {account.acc_fname} {account.acc_lname}
                      </span>
                    </div>
                  </td>
                  <td className="border-b border-gray-100 px-4 py-3">
                    <span className="text-sm text-gray-600">@{account.acc_user}</span>
                  </td>
                  <td className="border-b border-gray-100 px-4 py-3">
                    <span className="text-sm text-gray-600">{account.branch_name || '-'}</span>
                  </td>
                  <td className="border-b border-gray-100 px-4 py-3">
                    <span className="text-sm text-gray-600">{account.acc_duty || '-'}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {accounts.length === 0 && (
          <div className="border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
            ไม่พบผู้ใช้ที่ค้นหา
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionUsersPanel;