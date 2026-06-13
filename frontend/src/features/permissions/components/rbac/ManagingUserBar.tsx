import { TbShield, TbX } from 'react-icons/tb';
import type { AcRole, MgmtUser } from '../../types/permission.types';

type ManagingUserBarProps = {
  user: MgmtUser;
  roles: AcRole[];
  roleId: number | null;
  busyKey: string | null;
  onRoleIdChange: (roleId: number | null) => void;
  onAddRole: () => void;
  onRemoveRole: (roleId: number) => void;
};

export const ManagingUserBar = ({
  user,
  roles,
  roleId,
  busyKey,
  onRoleIdChange,
  onAddRole,
  onRemoveRole,
}: ManagingUserBarProps) => {
  const availableRoles = roles.filter((role) => role.is_active && !user.roles.includes(role.role_code));

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
      <div className="min-w-0 shrink-0">
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">ผู้ใช้ที่กำลังจัดการ</p>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-sm font-semibold text-slate-900">
            {user.acc_fname} {user.acc_lname}
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {user.acc_user} · ukh_id {user.ukh_id}
          </span>
        </div>
      </div>

      <div className="hidden h-7 w-px shrink-0 bg-slate-200 sm:block" aria-hidden />

      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        <TbShield size={14} className="shrink-0 text-primary-500" aria-hidden />
        {user.roles.length === 0 ? (
          <span className="text-[11px] text-slate-400">ไม่มี role</span>
        ) : (
          user.roles.map((roleCode) => {
            const role = roles.find((r) => r.role_code === roleCode);
            const rid = role?.role_id;
            return (
              <span
                key={roleCode}
                className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 py-0.5 pl-1.5 pr-0.5 text-[11px] font-semibold text-slate-700"
                title={role?.role_name ?? roleCode}
              >
                {roleCode}
                {rid != null && (
                  <button
                    type="button"
                    onClick={() => onRemoveRole(rid)}
                    disabled={busyKey === `role-remove-${rid}`}
                    className="rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    aria-label={`ลบ role ${roleCode}`}
                  >
                    <TbX size={12} />
                  </button>
                )}
              </span>
            );
          })
        )}
      </div>

      <div className="flex w-full shrink-0 items-center gap-1.5 sm:ml-auto sm:w-auto">
        <select
          value={roleId ?? ''}
          onChange={(e) => onRoleIdChange(e.target.value ? Number(e.target.value) : null)}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] outline-none focus:border-primary-400 sm:max-w-[11rem] sm:flex-none"
        >
          <option value="">+ role</option>
          {availableRoles.map((role) => (
            <option key={role.role_id} value={role.role_id}>
              {role.role_code}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onAddRole}
          disabled={!roleId || busyKey === `role-add-${roleId}`}
          className="shrink-0 rounded-lg bg-primary-500 px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-50"
        >
          เพิ่ม
        </button>
      </div>
    </div>
  );
};
