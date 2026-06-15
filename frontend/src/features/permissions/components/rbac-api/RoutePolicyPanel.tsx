import { FormEvent, useMemo, useState } from 'react';
import { TbPlus, TbRoute } from 'react-icons/tb';
import { AUTH_MODES, HTTP_METHODS } from '../../constants/rbacApiConstants';
import type { CreateRoutePolicyInput, RbacPermission, RoutePolicy } from '../../types/rbacApi.types';
import { PermissionCard } from '../rbac/PermissionCard';
import { RbacField, RbacInput, RbacSelect } from './RbacField';

type RoutePolicyPanelProps = {
  policies: RoutePolicy[];
  permissions: RbacPermission[];
  permissionById: Map<number, RbacPermission>;
  busy: boolean;
  onCreate: (input: CreateRoutePolicyInput) => Promise<unknown>;
};

const emptyForm = (): CreateRoutePolicyInput => ({
  route_path: '/api/',
  http_method: 'GET',
  auth_mode: 'AUTH_REQUIRED',
  permission_id: null,
});

export const RoutePolicyPanel = ({
  policies,
  permissions,
  permissionById,
  busy,
  onCreate,
}: RoutePolicyPanelProps) => {
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');

  const filteredPolicies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return policies;
    return policies.filter((p) => {
      const code = p.permission_id ? permissionById.get(p.permission_id)?.permission_code ?? '' : '';
      return (
        p.route_path.toLowerCase().includes(q)
        || p.http_method.toLowerCase().includes(q)
        || code.toLowerCase().includes(q)
      );
    });
  }, [permissionById, policies, search]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const path = form.route_path.trim();
    if (!path.startsWith('/')) {
      return;
    }
    await onCreate({
      ...form,
      route_path: path,
      permission_id: form.permission_id && form.permission_id > 0 ? form.permission_id : null,
    });
    setForm(emptyForm());
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,22rem),minmax(0,1fr)]">
      <PermissionCard
        title="เพิ่ม Route Policy"
        description="ผูก API path กับ permission — ขั้นตอนหลักเมื่อเพิ่ม RBAC API"
      >
        <form className="space-y-3" onSubmit={onSubmit}>
          <RbacField label="Route path" hint="ต้องขึ้นต้นด้วย / เช่น /api/stock/items">
            <RbacInput
              value={form.route_path}
              onChange={(e) => setForm((prev) => ({ ...prev, route_path: e.target.value }))}
              placeholder="/api/your-endpoint"
              required
            />
          </RbacField>

          <div className="grid grid-cols-2 gap-2">
            <RbacField label="HTTP method">
              <RbacSelect
                value={form.http_method}
                onChange={(e) => setForm((prev) => ({ ...prev, http_method: e.target.value }))}
              >
                {HTTP_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </RbacSelect>
            </RbacField>
            <RbacField label="Auth mode">
              <RbacSelect
                value={form.auth_mode}
                onChange={(e) => setForm((prev) => ({ ...prev, auth_mode: e.target.value }))}
              >
                {AUTH_MODES.map((m) => (
                  <option key={m.value} value={m.value}>{m.value}</option>
                ))}
              </RbacSelect>
            </RbacField>
          </div>

          <RbacField label="Permission" hint="เลือกสิทธิ์ที่ API นี้ต้องมี (RBAC mode)">
            <RbacSelect
              value={form.permission_id ?? ''}
              onChange={(e) => {
                const v = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  permission_id: v ? Number(v) : null,
                }));
              }}
            >
              <option value="">— ไม่ระบุ —</option>
              {permissions.map((p) => (
                <option key={p.permission_id} value={p.permission_id}>
                  {p.permission_code}
                </option>
              ))}
            </RbacSelect>
          </RbacField>

          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">ตัวอย่างที่จะบันทึก</p>
            <p className="mt-1 font-mono">
              {form.http_method} {form.route_path || '/api/...'}
            </p>
            <p className="mt-0.5">
              auth: {form.auth_mode}
              {form.permission_id ? ` · ${permissionById.get(form.permission_id)?.permission_code ?? `id:${form.permission_id}`}` : ''}
            </p>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
          >
            <TbPlus size={16} />
            {busy ? 'กำลังบันทึก...' : 'เพิ่ม Route Policy'}
          </button>
        </form>
      </PermissionCard>

      <PermissionCard
        title="รายการ Route Policies"
        description={`มี ${policies.length} รายการ — ค้นหา path หรือ permission`}
      >
        <div className="mb-3">
          <RbacInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหา /api/..."
          />
        </div>
        <div className="max-h-[28rem] overflow-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-3 py-2 text-left">Method</th>
                <th className="px-3 py-2 text-left">Path</th>
                <th className="px-3 py-2 text-left">Permission</th>
                <th className="px-3 py-2 text-center">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPolicies.map((policy) => {
                const perm = policy.permission_id ? permissionById.get(policy.permission_id) : undefined;
                return (
                  <tr key={policy.route_policy_id} className="hover:bg-slate-50/80">
                    <td className="px-3 py-2">
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-800">
                        {policy.http_method}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-800">{policy.route_path}</td>
                    <td className="px-3 py-2 text-xs text-slate-600">
                      {perm?.permission_code ?? (policy.permission_id ? `#${policy.permission_id}` : '—')}
                      <span className="ml-1 text-slate-400">({policy.auth_mode})</span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      {policy.is_active ? (
                        <span className="text-primary-600">●</span>
                      ) : (
                        <span className="text-slate-300">○</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!filteredPolicies.length && (
                <tr>
                  <td colSpan={4} className="px-3 py-8 text-center text-slate-500">
                    <TbRoute className="mx-auto mb-1 opacity-40" size={28} />
                    ยังไม่มี Route Policy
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
