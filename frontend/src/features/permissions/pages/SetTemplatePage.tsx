import { PageTitle } from '@/components';
import { useMemo, useState } from 'react';
import { TbAlertCircle, TbBuilding, TbCheck, TbLayoutKanban } from 'react-icons/tb';
import { usePermissionManagement } from '../hooks/usePermissionManagement';
import { PERMISSION_ACTION_COLUMNS } from '../constants/permissionActionColumns';

const TEMPLATE_COLUMNS = PERMISSION_ACTION_COLUMNS.map((col) => ({
  code: col.actionCode,
  label: col.label,
}));

export const SetTemplatePage = () => {
  const {
    departments,
    roleTemplates,
    departmentPermissionDetail,
    loadingDepartmentPerms,
    ensureDepartmentTemplate,
    loadDepartmentPermissionDetail,
    toggleDepartmentPermission,
    error,
    notice,
    loading,
  } = usePermissionManagement({ includeUserDirectory: false, includeDepartmentTemplates: true });

  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const activeDepartmentId = selectedDepartmentId ?? departments[0]?.department_id ?? null;

  const activeTemplate = useMemo(() => {
    if (!activeDepartmentId) return null;
    return roleTemplates.find((template) => template.department_id === activeDepartmentId) ?? null;
  }, [activeDepartmentId, roleTemplates]);

  const ensureAndLoadTemplate = async () => {
    if (!activeDepartmentId) return;
    const created = await ensureDepartmentTemplate(activeDepartmentId);
    await loadDepartmentPermissionDetail(created.role_template_id);
  };

  const onToggle = async (menuId: number, permissionId: number, isAllow: boolean) => {
    if (!departmentPermissionDetail) return;
    const key = `${menuId}-${permissionId}`;
    setBusyKey(key);
    try {
      await toggleDepartmentPermission(departmentPermissionDetail.role_template_id, menuId, permissionId, isAllow);
    } finally {
      setBusyKey(null);
    }
  };

  const loadActiveTemplate = async () => {
    if (!activeTemplate) {
      await ensureAndLoadTemplate();
      return;
    }
    await loadDepartmentPermissionDetail(activeTemplate.role_template_id);
  };

  return (
    <div className="flex h-full flex-col bg-white text-slate-950">
      <div className="shrink-0 px-4 pb-0 pt-4 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white px-6 py-5 text-slate-950 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 ring-1 ring-slate-200">
              <TbLayoutKanban size={28} />
            </div>
            <div>
              <PageTitle className="tracking-tight">Set Template แผนก</PageTitle>
              <p className="mt-1 text-sm text-slate-700">
                ตั้งค่า Template กลางรายแผนกแบบแยกหน้า โดยไม่ปนกับการตั้งค่าสิทธิ์ตาม Role
              </p>
            </div>
          </div>
        </div>
      </div>

      {(error || notice) && (
        <div className="shrink-0 space-y-2 px-4 pt-3 sm:px-6">
          {error && (
            <div className="flex items-center gap-3 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 shadow-sm">
              <TbAlertCircle size={18} className="flex-shrink-0 text-primary-600" />
              <p className="text-sm text-primary-800">{error}</p>
            </div>
          )}
          {notice && (
            <div className="flex items-center gap-3 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 shadow-sm">
              <TbCheck size={18} className="flex-shrink-0 text-primary-600" />
              <p className="text-sm text-primary-800">{notice}</p>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-3 sm:p-6 sm:pt-4">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 shadow-sm">
            <div className="mb-4 flex items-start gap-3 rounded-2xl bg-white px-4 py-3 text-sm text-slate-700 shadow-sm">
              <TbBuilding size={18} className="mt-0.5 text-slate-500" />
              <div>
                <p className="font-medium text-slate-900">Template กลางของแผนก</p>
                <p className="mt-1 text-slate-600">ถ้าแผนกยังไม่มี template ระบบจะลองสร้างให้อัตโนมัติ (ต้องมีสิทธิ์)</p>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <select
                value={activeDepartmentId ?? ''}
                onChange={(e) => setSelectedDepartmentId(e.target.value ? Number(e.target.value) : null)}
                className="min-w-[16rem] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500"
              >
                {departments.map((department) => (
                  <option key={department.department_id} value={department.department_id}>
                    {department.department_name} ({department.department_id})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={loadActiveTemplate}
                className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
              >
                โหลด Template
              </button>
            </div>

            {activeTemplate && (
              <div className="mb-4 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                template: <span className="font-semibold text-slate-900">{activeTemplate.template_name}</span>
                <span className="mx-2 text-slate-400">|</span>
                template_id: <span className="font-mono text-slate-900">{activeTemplate.role_template_id}</span>
              </div>
            )}

            {loadingDepartmentPerms ? (
              <div className="flex h-24 items-center justify-center rounded-xl border border-slate-200 bg-white">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
              </div>
            ) : !departmentPermissionDetail || departmentPermissionDetail.menus.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">
                ยังไม่มีข้อมูลเมนูใน template นี้
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-left text-xs text-slate-600">
                        <th className="px-3 py-2">เมนู</th>
                        {TEMPLATE_COLUMNS.map((col) => (
                          <th key={col.code} className="px-3 py-2 text-center">{col.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {departmentPermissionDetail.menus.map((menu) => {
                        const byCode = new Map(menu.permissions.map((permission) => [permission.permission_code.toUpperCase(), permission]));
                        return (
                          <tr key={menu.menu_id}>
                            <td className="px-3 py-2">
                              <div className="font-medium text-slate-900">{menu.menu_name}</div>
                              <div className="text-xs text-slate-500">{menu.menu_code}</div>
                            </td>
                            {TEMPLATE_COLUMNS.map((col) => {
                              const permission = byCode.get(col.code);
                              if (!permission) {
                                return <td key={col.code} className="px-3 py-2 text-center text-slate-400">-</td>;
                              }
                              const key = `${menu.menu_id}-${permission.permission_id}`;
                              return (
                                <td key={col.code} className="px-3 py-2 text-center">
                                  <input
                                    type="checkbox"
                                    checked={permission.is_allow}
                                    disabled={busyKey === key}
                                    onChange={(e) => onToggle(menu.menu_id, permission.permission_id, e.target.checked)}
                                    className="h-4 w-4 rounded border-slate-300 accent-primary-500"
                                  />
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
