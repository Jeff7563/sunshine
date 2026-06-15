import { TbShield, TbX } from 'react-icons/tb';
import type { AcRole, MgmtUser } from '../../types/permission.types';
import { PermissionCard } from './PermissionCard';

type UserRolesCardProps = {
  user: MgmtUser;
  roles: AcRole[];
  roleId: number | null;
  busyKey: string | null;
  onRoleIdChange: (roleId: number | null) => void;
  onAddRole: () => void;
  onRemoveRole: (roleId: number) => void;
  /** แสดงแบบฝังในหัวข้อผู้ใช้ที่กำลังจัดการ */
  embedded?: boolean;
};

export const UserRolesCard = ({
  user,
  roles,
  roleId,
  busyKey,
  onRoleIdChange,
  onAddRole,
  onRemoveRole,
  embedded = false,
}: UserRolesCardProps) => {
  const addRow = (
    <div className={`flex gap-2 ${embedded ? 'flex-col sm:flex-row' : ''}`}>
      <select
        value={roleId ?? ''}
        onChange={(e) => onRoleIdChange(e.target.value ? Number(e.target.value) : null)}
        className={`rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-primary-400 ${embedded ? 'min-w-0 flex-1 py-1.5' : 'w-full py-2'}`}
      >
        <option value="">เลือก role เพื่อเพิ่ม</option>
        {roles
          .filter((role) => role.is_active && !user.roles.includes(role.role_code))
          .map((role) => (
            <option key={role.role_id} value={role.role_id}>
              {role.role_code} - {role.role_name}
            </option>
          ))}
      </select>
      <button
        type="button"
        onClick={onAddRole}
        disabled={!roleId || busyKey === `role-add-${roleId}`}
        className={`shrink-0 rounded-xl bg-primary-500 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 ${embedded ? 'px-4 py-1.5 text-xs sm:text-sm' : 'px-3 py-2 text-sm'}`}
      >
        เพิ่ม
      </button>
    </div>
  );

  const roleList = (
    <div className={`flex flex-wrap ${embedded ? 'gap-1.5' : 'gap-2'}`}>
      {user.roles.length === 0 ? (
        <p className={embedded ? 'text-xs text-slate-500' : 'text-sm text-slate-500'}>ยังไม่มี role</p>
      ) : (
        user.roles.map((roleCode) => {
          const role = roles.find((r) => r.role_code === roleCode);
          const rid = role?.role_id;
          return (
            <span
              key={roleCode}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 py-1 pl-2 pr-1 text-xs"
              title={role?.role_name ?? roleCode}
            >
              <TbShield size={12} className="shrink-0 text-primary-500" />
              <span className="font-semibold text-slate-800">{roleCode}</span>
              {role?.role_name && !embedded && (
                <span className="max-w-[8rem] truncate text-slate-500">· {role.role_name}</span>
              )}
              {rid != null && (
                <button
                  type="button"
                  onClick={() => onRemoveRole(rid)}
                  disabled={busyKey === `role-remove-${rid}`}
                  className="ml-0.5 rounded p-0.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  aria-label={`ลบ role ${roleCode}`}
                >
                  <TbX size={14} />
                </button>
              )}
            </span>
          );
        })
      )}
    </div>
  );

  if (embedded) {
    return (
      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <TbShield size={14} className="text-primary-500" />
          Role ของผู้ใช้
        </p>
        <div className="space-y-3">
          {roleList}
          {addRow}
        </div>
      </div>
    );
  }

  return (
    <PermissionCard title="Role ของผู้ใช้" description="เพิ่มหรือลบ role ที่ผูกกับผู้ใช้รายนี้">
      <div className="mb-3">{addRow}</div>
      {roleList}
    </PermissionCard>
  );
};
