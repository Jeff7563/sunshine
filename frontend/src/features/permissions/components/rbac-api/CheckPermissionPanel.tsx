import { FormEvent, useMemo, useState } from 'react';
import { TbShieldCheck } from 'react-icons/tb';
import { useCheckPermission } from '../../hooks/useRbacApiWorkspace';
import type { RbacPermission, RbacUserSummary } from '../../types/rbacApi.types';
import { PermissionCard } from '../rbac/PermissionCard';
import { RbacField, RbacInput, RbacSelect } from './RbacField';

type CheckPermissionPanelProps = {
  users: RbacUserSummary[];
  permissions: RbacPermission[];
};

export const CheckPermissionPanel = ({ users, permissions }: CheckPermissionPanelProps) => {
  const [userId, setUserId] = useState<number | null>(null);
  const [permissionCode, setPermissionCode] = useState('');
  const [scopeCode, setScopeCode] = useState('');
  const { result, loading, error, check } = useCheckPermission();

  const selectedUser = useMemo(
    () => users.find((u) => u.user_id === userId) ?? null,
    [userId, users],
  );

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!userId || !permissionCode.trim()) return;
    await check(userId, permissionCode.trim(), scopeCode.trim() || undefined);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <PermissionCard title="ทดสอบสิทธิ์" description="POST /api/check-permission">
        <form className="space-y-3" onSubmit={onSubmit}>
          <RbacField label="ผู้ใช้">
            <RbacSelect
              value={userId ?? ''}
              onChange={(e) => setUserId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">เลือกผู้ใช้</option>
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.username} (id: {u.user_id})
                </option>
              ))}
            </RbacSelect>
          </RbacField>

          <RbacField label="permission_code">
            <RbacSelect
              value={permissionCode}
              onChange={(e) => setPermissionCode(e.target.value)}
            >
              <option value="">เลือกหรือพิมพ์ด้านล่าง</option>
              {permissions.map((p) => (
                <option key={p.permission_id} value={p.permission_code}>
                  {p.permission_code}
                </option>
              ))}
            </RbacSelect>
            <RbacInput
              className="mt-2 font-mono"
              value={permissionCode}
              onChange={(e) => setPermissionCode(e.target.value)}
              placeholder="invoice.read"
            />
          </RbacField>

          <RbacField label="scope_code (optional)" hint="GLOBAL, COMPANY, BRANCH, ...">
            <RbacInput
              value={scopeCode}
              onChange={(e) => setScopeCode(e.target.value)}
              placeholder="GLOBAL"
            />
          </RbacField>

          <button
            type="submit"
            disabled={!userId || !permissionCode.trim() || loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <TbShieldCheck size={16} />
            {loading ? 'กำลังตรวจ...' : 'Check Permission'}
          </button>
        </form>

        {error && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
        )}
      </PermissionCard>

      <PermissionCard title="ผลลัพธ์" description="is_allowed จาก backend">
        {!result ? (
          <div className="flex min-h-[14rem] flex-col items-center justify-center text-center text-slate-500">
            <TbShieldCheck size={40} className="mb-2 opacity-30" />
            <p className="text-sm">ยังไม่มีผลการทดสอบ</p>
            {selectedUser && (
              <p className="mt-1 text-xs text-slate-400">ผู้ใช้: {selectedUser.username}</p>
            )}
          </div>
        ) : (
          <div
            className={
              result.is_allowed
                ? 'rounded-2xl border-2 border-primary-200 bg-primary-50 p-6 text-center'
                : 'rounded-2xl border-2 border-red-200 bg-red-50 p-6 text-center'
            }
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">is_allowed</p>
            <p className={`mt-2 text-3xl font-bold ${result.is_allowed ? 'text-primary-700' : 'text-red-700'}`}>
              {result.is_allowed ? 'TRUE' : 'FALSE'}
            </p>
            <dl className="mt-4 space-y-1 text-left text-sm text-slate-700">
              <div className="flex justify-between gap-2 border-t border-slate-200/60 pt-2">
                <dt className="text-slate-500">user_id</dt>
                <dd className="font-mono">{result.user_id}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">permission</dt>
                <dd className="font-mono">{result.permission_code}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">scope</dt>
                <dd className="font-mono">{result.scope_code || '—'}</dd>
              </div>
            </dl>
          </div>
        )}
      </PermissionCard>
    </div>
  );
};
