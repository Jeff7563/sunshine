import { Fragment } from 'react';
import { TbDeviceFloppy, TbRefresh } from 'react-icons/tb';
import { emptyPermissionFlags, permissionColumns } from '../constants';
import type { MenuTreeItem, PermissionAccount, PermissionFlags } from '../types';

interface PermissionMatrixProps {
  selectedAccount: PermissionAccount | null;
  selectedAccUser: string;
  saving: boolean;
  menuTree: MenuTreeItem[];
  permissions: Record<number, PermissionFlags>;
  onReload: () => void;
  onSave: () => void;
  onToggleAll: (menuId: number, checked: boolean) => void;
  onUpdatePermission: (menuId: number, key: keyof PermissionFlags, checked: boolean) => void;
}

const PermissionMatrix = ({
  selectedAccount,
  selectedAccUser,
  saving,
  menuTree,
  permissions,
  onReload,
  onSave,
  onToggleAll,
  onUpdatePermission,
}: PermissionMatrixProps) => {
  const totalRules = menuTree.reduce((count, parent) => count + parent.children.length, 0);
  const grantedRules = menuTree.reduce((count, parent) => {
    return count + parent.children.filter((menu) => permissionColumns.some((column) => permissions[menu.id]?.[column.key])).length;
  }, 0);

  return (
    <div className=\"rounded-xl bg-white shadow-sm\">
      <div className=\"border-b border-gray-200 p-6\">
        <div className=\"flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between\">
          <div>
            <h2 className=\"text-xl font-semibold text-gray-900\">
              {selectedAccount ? `${selectedAccount.acc_fname} ${selectedAccount.acc_lname}` : 'กรุณาเลือกผู้ใช้งาน'}
            </h2>
            {selectedAccount && (
              <p className=\"mt-1 text-sm text-gray-600\">
                @{selectedAccount.acc_user} · {selectedAccount.acc_duty || 'ไม่ระบุตำแหน่ง'}
              </p>
            )}
            <div className=\"mt-3 flex gap-4 text-sm\">
              <span className=\"text-gray-600\">
                สิทธิ์ที่กำหนด: <span className=\"font-semibold text-orange-600\">{grantedRules}</span> / {totalRules}
              </span>
            </div>
          </div>

          <div className=\"flex gap-3\">
            <button
              type=\"button\"
              onClick={onReload}
              className=\"inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50\"
            >
              <TbRefresh size={18} />
              รีเฟรช
            </button>
            <button
              type=\"button\"
              onClick={onSave}
              disabled={!selectedAccUser || saving}
              className=\"inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-gray-300\"
            >
              <TbDeviceFloppy size={18} />
              {saving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </div>
      </div>

      <div className=\"overflow-x-auto\">
        <table className=\"w-full\">
          <thead>
            <tr className=\"border-b border-gray-200 bg-gray-50 text-left text-sm text-gray-700\">
              <th className=\"sticky left-0 z-10 min-w-[300px] bg-gray-50 px-6 py-3 font-semibold\">เมนู</th>
              <th className=\"px-3 py-3 text-center font-semibold\">ทั้งหมด</th>
              {permissionColumns.map((column) => (
                <th key={column.key} className=\"px-3 py-3 text-center font-semibold\">{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className=\"divide-y divide-gray-100\">
            {menuTree.map((parent) => (
              <Fragment key={parent.id}>
                <tr className=\"bg-orange-50\">
                  <td className=\"sticky left-0 z-10 bg-orange-50 px-6 py-3\">
                    <div className=\"font-semibold text-gray-900\">{parent.name}</div>
                    <div className=\"text-xs text-gray-600\">{parent.code}</div>
                  </td>
                  <td className=\"px-3 py-3 text-center text-xs text-gray-500\">—</td>
                  {permissionColumns.map((column) => (
                    <td key={`parent-${parent.id}-${column.key}`} className=\"px-3 py-3 text-center text-xs text-gray-400\">—</td>
                  ))}
                </tr>

                {parent.children.map((menu) => {
                  const current = permissions[menu.id] || emptyPermissionFlags();
                  const allEnabled = permissionColumns.every((column) => current[column.key]);

                  return (
                    <tr key={menu.id} className=\"hover:bg-orange-50/50\">
                      <td className=\"sticky left-0 z-10 bg-white px-6 py-3 hover:bg-orange-50/50\">
                        <div className=\"pl-4\">
                          <div className=\"font-medium text-gray-900\">{menu.name}</div>
                          <div className=\"text-xs text-gray-500\">{menu.path || menu.code}</div>
                        </div>
                      </td>
                      <td className=\"px-3 py-3 text-center\">
                        <input
                          type=\"checkbox\"
                          checked={allEnabled}
                          onChange={(event) => onToggleAll(menu.id, event.target.checked)}
                          className=\"h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500\"
                        />
                      </td>
                      {permissionColumns.map((column) => (
                        <td key={`${menu.id}-${column.key}`} className=\"px-3 py-3 text-center\">
                          <input
                            type=\"checkbox\"
                            checked={current[column.key]}
                            onChange={(event) => onUpdatePermission(menu.id, column.key, event.target.checked)}
                            className=\"h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500\"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PermissionMatrix;