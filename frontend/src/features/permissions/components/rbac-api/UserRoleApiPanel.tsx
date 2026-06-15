import { FormEvent, useMemo, useState } from 'react';
import { TbUser } from 'react-icons/tb';
import { useRbacUserAccess } from '../../hooks/useRbacApiWorkspace';
import type { RbacRole, RbacUserSummary } from '../../types/rbacApi.types';
import { PermissionCard } from '../rbac/PermissionCard';
import { RbacField, RbacSelect } from './RbacField';

type UserRoleApiPanelProps = {
  users: RbacUserSummary[];
  roles: RbacRole[];
  onMutate: () => Promise<void>;
};

export const UserRoleApiPanel = ({ users, roles, onMutate }: UserRoleApiPanelProps) => {
  const [userId, setUserId] = useState<number | null>(null);
  const [roleId, setRoleId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const selectedUser = useMemo(
    () => users.find((u) => u.user_id === userId) ?? null,
    [userId, users],
  );

  const { userRoles, userPerms, loading, error, assignRole, removeRole } = useRbacUserAccess(userId);

  const onAssign = async (event: FormEvent) => {
    event.preventDefault();
    const rid = Number(roleId);
    if (!userId || !Number.isFinite(rid) || rid <= 0) return;
    setAssigning(true);
    try {
      await assignRole(rid);
      await onMutate();
      setRoleId('');
    } finally {
      setAssigning(false);
    }
  };

  const onRemove = async (rid: number) => {
    setAssigning(true);
    try {
      await removeRole(rid);
      await onMutate();
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <PermissionCard title="ผูก Role ให้ผู้ใช้" description="POST /api/users/:id/roles">
        <form className="space-y-3" onSubmit={onAssign}>
          <RbacField label="ผู้ใช้">
            <RbacSelect
              value={userId ?? ''}
              onChange={(e) => setUserId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">เลือกผู้ใช้</option>
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.username} — {[u.first_name, u.last_name].filter(Boolean).join(' ') || 'Unknown'}
                </option>
              ))}
            </RbacSelect>
          </RbacField>

          {selectedUser && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
              <span className="font-semibold">user_id:</span> {selectedUser.user_id}
              {selectedUser.role_codes?.length ? (
                <span className="ml-2 text-slate-500">roles: {selectedUser.role_codes.join(', ')}</span>
              ) : null}
            </div>
          )}

          <RbacField label="Role">
            <RbacSelect value={roleId} onChange={(e) => setRoleId(e.target.value)}>
              <option value="">เลือก role</option>
              {roles.map((r) => (
                <option key={r.role_id} value={r.role_id}>
                  {r.role_code} — {r.role_name}
                </option>
              ))}
            </RbacSelect>
          </RbacField>

          <button
            type="submit"
            disabled={!userId || !roleId || assigning}
            className="w-full rounded-lg bg-primary-500 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
          >
            {assigning ? 'กำลังบันทึก...' : 'Assign Role'}
          </button>
        </form>

        {error && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
        )}
      </PermissionCard>

      <PermissionCard title="สิทธิ์ปัจจุบันของผู้ใช้" description="Roles + effective permissions จาก API">
        {!userId ? (
          <div className="flex min-h-[12rem] flex-col items-center justify-center text-center text-slate-500">
            <TbUser size={32} className="mb-2 opacity-40" />
            <p className="text-sm">เลือกผู้ใช้เพื่อดูสิทธิ์</p>
          </div>
        ) : loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Roles</p>
              <div className="space-y-2">
                {userRoles.map((role) => (
                  <div
                    key={role.role_id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    <span>{role.role_code}</span>
                    <button
                      type="button"
                      onClick={() => onRemove(role.role_id)}
                      disabled={assigning}
                      className="rounded-md border border-red-200 px-2 py-0.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {!userRoles.length && <p className="text-sm text-slate-500">ยังไม่มี role</p>}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Effective permissions</p>
              <div className="max-h-48 space-y-1 overflow-auto">
                {userPerms.map((item, i) => (
                  <div
                    key={`${item.permission_code}-${item.scope_code ?? 'none'}-${i}`}
                    className="rounded-md border border-slate-100 bg-slate-50 px-2 py-1.5 font-mono text-xs text-slate-800"
                  >
                    {item.permission_code}
                    <span className="ml-2 text-slate-400">{item.scope_code || 'GLOBAL'}</span>
                  </div>
                ))}
                {!userPerms.length && <p className="text-sm text-slate-500">ไม่มีสิทธิ์</p>}
              </div>
            </div>
          </div>
        )}
      </PermissionCard>
    </div>
  );
};
