import { FormEvent, useMemo, useState } from 'react';
import { TbKey } from 'react-icons/tb';
import type { CreatePermissionInput, RbacPermission } from '../../types/rbacApi.types';
import { PermissionCard } from '../rbac/PermissionCard';
import { RbacField, RbacInput } from './RbacField';

type PermissionCreatePanelProps = {
  permissions: RbacPermission[];
  busy: boolean;
  onCreate: (input: CreatePermissionInput) => Promise<unknown>;
};

const emptyForm = (): CreatePermissionInput => ({
  resource_id: 0,
  action_id: 0,
  permission_code: '',
  permission_name: '',
});

export const PermissionCreatePanel = ({ permissions, busy, onCreate }: PermissionCreatePanelProps) => {
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return permissions;
    return permissions.filter(
      (p) => p.permission_code.toLowerCase().includes(q) || (p.permission_name ?? '').toLowerCase().includes(q),
    );
  }, [permissions, search]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.permission_code.trim() || form.resource_id <= 0 || form.action_id <= 0) return;
    await onCreate({
      resource_id: form.resource_id,
      action_id: form.action_id,
      permission_code: form.permission_code.trim().toLowerCase(),
      permission_name: form.permission_name?.trim() || undefined,
    });
    setForm(emptyForm());
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,20rem),minmax(0,1fr)]">
      <PermissionCard
        title="สร้าง Permission"
        description="resource_id + action_id จาก DB (ac_resources, ac_actions)"
      >
        <form className="space-y-3" onSubmit={onSubmit}>
          <RbacField label="permission_code" hint="รูปแบบ resource.action เช่น stock.read">
            <RbacInput
              value={form.permission_code}
              onChange={(e) => setForm((prev) => ({ ...prev, permission_code: e.target.value }))}
              placeholder="stock.read"
              className="font-mono"
              required
            />
          </RbacField>
          <RbacField label="permission_name">
            <RbacInput
              value={form.permission_name ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, permission_name: e.target.value }))}
              placeholder="Stock Read"
            />
          </RbacField>
          <div className="grid grid-cols-2 gap-2">
            <RbacField label="resource_id">
              <RbacInput
                type="number"
                min={1}
                value={form.resource_id || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, resource_id: Number(e.target.value) }))}
                required
              />
            </RbacField>
            <RbacField label="action_id">
              <RbacInput
                type="number"
                min={1}
                value={form.action_id || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, action_id: Number(e.target.value) }))}
                required
              />
            </RbacField>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {busy ? 'กำลังสร้าง...' : 'สร้าง Permission'}
          </button>
        </form>
      </PermissionCard>

      <PermissionCard title="Catalog Permissions" description={`${permissions.length} รายการ`}>
        <div className="mb-3">
          <RbacInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหา permission_code..." />
        </div>
        <div className="max-h-[28rem] overflow-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-3 py-2 text-left">ID</th>
                <th className="px-3 py-2 text-left">Code</th>
                <th className="px-3 py-2 text-left">Name</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.permission_id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2 text-slate-500">{p.permission_id}</td>
                  <td className="px-3 py-2 font-mono text-xs">{p.permission_code}</td>
                  <td className="px-3 py-2 text-slate-700">{p.permission_name || '—'}</td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={3} className="px-3 py-8 text-center text-slate-500">
                    <TbKey className="mx-auto mb-1 opacity-40" size={28} />
                    ไม่พบ permission
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </PermissionCard>
    </div>
  );
};
