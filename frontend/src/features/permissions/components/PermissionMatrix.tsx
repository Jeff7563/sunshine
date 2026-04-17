import { Fragment } from 'react';
import { TbCheck, TbDeviceFloppy, TbHierarchy3, TbLock, TbRefresh, TbShieldCheck, TbShieldX } from 'react-icons/tb';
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
// Permission Matrix Componentsassign permissions to user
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
    <section
      className="overflow-hidden rounded-[28px] border border-stone-900/10 bg-white shadow-[0_24px_50px_rgba(15,23,42,0.06)]"
      style={{ clipPath: 'polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 0 100%)' }}
    >
      <div className="border-b border-stone-100 bg-[linear-gradient(180deg,#ffffff_0%,#fff7ed_100%)] px-6 py-5">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.32em] text-orange-600">Permission matrix</div>
              <div className="mt-2 text-2xl font-black uppercase tracking-tight text-stone-900">
                {selectedAccount ? `${selectedAccount.acc_fname} ${selectedAccount.acc_lname}` : 'ยังไม่ได้เลือกผู้ใช้'}
              </div>
              {selectedAccount && (
                <div className="mt-1 text-sm text-stone-500">
                  @{selectedAccount.acc_user} · {selectedAccount.acc_duty || 'ไม่ระบุตำแหน่ง'}
                </div>
              )}
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-[20px] border border-stone-200 bg-white px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-stone-400">
                  <TbHierarchy3 size={14} />
                  Modules
                </div>
                <div className="mt-2 text-2xl font-black text-stone-900">{menuTree.length}</div>
              </div>
              <div className="rounded-[20px] border border-orange-200 bg-orange-50 px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-orange-700">
                  <TbShieldCheck size={14} />
                  Granted rows
                </div>
                <div className="mt-2 text-2xl font-black text-stone-900">{grantedRules}</div>
              </div>
              <div className="rounded-[20px] border border-stone-200 bg-stone-950 px-4 py-3 text-white shadow-sm">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-white/50">
                  <TbShieldX size={14} />
                  Scope
                </div>
                <div className="mt-2 text-2xl font-black text-orange-400">{totalRules}</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onReload}
              className="inline-flex items-center gap-2 border border-orange-200 bg-white px-4 py-2.5 text-sm font-medium text-orange-700 transition hover:border-orange-300 hover:bg-orange-50"
              style={{ clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)' }}
            >
              <TbRefresh size={18} />
              รีเฟรช
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={!selectedAccUser || saving}
              className="inline-flex items-center gap-2 bg-stone-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-stone-300"
              style={{ clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)' }}
            >
              <TbDeviceFloppy size={18} className="text-orange-400" />
              {saving ? 'กำลังบันทึก...' : 'บันทึกสิทธิ์'}
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto bg-[linear-gradient(180deg,#ffffff_0%,#fffaf5_100%)]">
        <table className="min-w-full border-separate border-spacing-0">
          <thead>
            <tr className="bg-stone-950 text-left text-xs uppercase tracking-[0.22em] text-white/70">
              <th className="sticky left-0 z-10 min-w-[320px] border-b border-stone-800 bg-stone-950 px-6 py-4">เมนู</th>
              <th className="border-b border-stone-800 px-3 py-4 text-center">ทั้งหมด</th>
              {permissionColumns.map((column) => (
                <th key={column.key} className="border-b border-stone-800 px-3 py-4 text-center">{column.short}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {menuTree.map((parent) => (
              <Fragment key={parent.id}>
                <tr className="bg-[linear-gradient(90deg,#fff7ed_0%,#ffffff_100%)] text-stone-900">
                  <td className="sticky left-0 z-10 border-b border-orange-100 bg-[linear-gradient(90deg,#fff7ed_0%,#ffffff_100%)] px-6 py-4">
                    <div className="flex items-center gap-3 font-semibold">
                      <span className="rounded-[18px] bg-stone-950 p-2 text-orange-400 shadow-sm">
                        <TbLock size={16} />
                      </span>
                      <div>
                        <div className="uppercase tracking-[0.08em]">{parent.name}</div>
                        <div className="text-xs font-normal text-stone-500">{parent.code}</div>
                      </div>
                    </div>
                  </td>
                  <td className="border-b border-orange-200 px-3 py-4 text-center text-xs text-stone-500">หมวดเมนู</td>
                  {permissionColumns.map((column) => (
                    <td key={`parent-${parent.id}-${column.key}`} className="border-b border-orange-200 px-3 py-4 text-center text-xs text-stone-400">-</td>
                  ))}
                </tr>

                {parent.children.map((menu) => {
                  const current = permissions[menu.id] || emptyPermissionFlags();
                  const allEnabled = permissionColumns.every((column) => current[column.key]);

                  return (
                    <tr key={menu.id} className="group hover:bg-orange-50/70">
                      <td className="sticky left-0 z-10 border-b border-stone-100 bg-white px-6 py-4 group-hover:bg-orange-50/70">
                        <div className="flex items-start gap-3 pl-5">
                          <span className="mt-0.5 rounded-[18px] bg-stone-950 p-2 text-orange-400">
                            <TbCheck size={15} />
                          </span>
                          <div>
                            <div className="font-semibold uppercase tracking-[0.08em] text-stone-900">{menu.name}</div>
                            <div className="text-[11px] uppercase tracking-[0.18em] text-stone-500">{menu.path || menu.code}</div>
                          </div>
                        </div>
                      </td>
                      <td className="border-b border-stone-100 px-3 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={allEnabled}
                          onChange={(event) => onToggleAll(menu.id, event.target.checked)}
                          className="h-4 w-4 rounded border-orange-300 text-orange-500 focus:ring-orange-500"
                        />
                      </td>
                      {permissionColumns.map((column) => (
                        <td key={`${menu.id}-${column.key}`} className="border-b border-stone-100 px-3 py-4 text-center">
                          <input
                            type="checkbox"
                            checked={current[column.key]}
                            onChange={(event) => onUpdatePermission(menu.id, column.key, event.target.checked)}
                            className="h-4 w-4 rounded border-orange-300 text-orange-500 focus:ring-orange-500"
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
    </section>
  );
};

export default PermissionMatrix;