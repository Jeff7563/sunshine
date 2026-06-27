import { Fragment, useEffect, useMemo, useState } from 'react';
import { Save, X, Search, ChevronDown, ChevronRight, Shield, User, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { auditLogger } from "@/features/parameters/shared/utils/auditLogger";

export interface UserPermissionMatrixModalProps {
  user: any;
  actions: any[];
  modules?: any[];
  resources: any[];
  onClose: () => void;
}

export interface ResourceTree {
  resource_id: number;
  parent_resource_id: number | null;
  level: number;
  resource_name: string;
  resource_code: string;
  sort_order: number;
  module_id: number | null;
  module_name: string;
}

export default function UserPermissionMatrixModal({
  user,
  actions,
  modules = [],
  resources,
  onClose,
}: UserPermissionMatrixModalProps) {
  const [userPermissions, setUserPermissions] = useState<Record<string, boolean>>({});
  const [basePermissions, setBasePermissions] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyGrantedRows, setOnlyGrantedRows] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Record<number, boolean>>({});
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  const safeActions = useMemo(() => Array.isArray(actions) ? actions : [], [actions]);
  const safeModules = useMemo(() => Array.isArray(modules) ? modules : [], [modules]);
  const safeResources = useMemo(() => Array.isArray(resources) ? resources : [], [resources]);

  const moduleNameById = useMemo(() => {
    const map = new Map<number, string>();
    safeModules.forEach((item: any) => {
      const id = Number(item?.module_id);
      const name = String(item?.module_name ?? '').trim();
      if (Number.isFinite(id) && id > 0 && name) map.set(id, name);
    });
    return map;
  }, [safeModules]);

  const resourceTree = useMemo<ResourceTree[]>(
    () => safeResources.map((res: any) => ({
      resource_id: Number(res.resource_id),
      parent_resource_id: res.parent_resource_id ?? null,
      level: Number(res.level ?? 0),
      resource_name: String(res.resource_name ?? ''),
      resource_code: String(res.resource_code ?? ''),
      sort_order: Number(res.sort_order ?? 0),
      module_id: res.module_id == null ? null : Number(res.module_id),
      module_name: String(res.module_name ?? '').trim(),
    })).filter((res) => Number.isFinite(res.resource_id)),
    [safeResources]
  );

  const resourcesById = useMemo(() => {
    const map = new Map<number, ResourceTree>();
    resourceTree.forEach((item) => map.set(item.resource_id, item));
    return map;
  }, [resourceTree]);

  const childrenByParent = useMemo(() => {
    const map = new Map<number | null, ResourceTree[]>();
    resourceTree.forEach((item) => {
      const parentId = item.parent_resource_id == null ? null : Number(item.parent_resource_id);
      if (!map.has(parentId)) map.set(parentId, []);
      map.get(parentId)!.push(item);
    });
    for (const list of map.values()) {
      list.sort((a, b) => a.sort_order !== b.sort_order ? a.sort_order - b.sort_order : a.resource_name.localeCompare(b.resource_name));
    }
    return map;
  }, [resourceTree]);

  const filteredResources = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    const searched = resourceTree.filter((r) => {
      const name = r.resource_name.toLowerCase();
      const code = r.resource_code.toLowerCase();
      return !keyword || name.includes(keyword) || code.includes(keyword);
    });

    const visibleIds = new Set<number>();
    searched.forEach((res) => {
      const hasGrant = safeActions.some((a) => !!userPermissions[`${res.resource_id}_${a.action_id}`]);
      if (onlyGrantedRows && !hasGrant) return;
      visibleIds.add(res.resource_id);
      let parentId = res.parent_resource_id;
      while (parentId != null) {
        const parentNum = Number(parentId);
        if (!Number.isFinite(parentNum) || visibleIds.has(parentNum)) break;
        visibleIds.add(parentNum);
        parentId = resourcesById.get(parentNum)?.parent_resource_id ?? null;
      }
    });

    return resourceTree.filter((res) => visibleIds.has(res.resource_id));
  }, [resourceTree, resourcesById, safeActions, searchTerm, onlyGrantedRows, userPermissions]);

  const visibleResourceIdSet = useMemo(
    () => new Set(filteredResources.map((res) => res.resource_id)),
    [filteredResources]
  );

  const moduleGroups = useMemo(() => {
    const groups = new Map<string, { moduleName: string; roots: ResourceTree[] }>();
    const getModuleKey = (res: ResourceTree) => {
      const moduleId = Number(res.module_id);
      return Number.isFinite(moduleId) && moduleId > 0 ? String(moduleId) : 'unassigned';
    };

    filteredResources.forEach((res) => {
      const moduleKey = getModuleKey(res);
      const numericModuleId = Number(res.module_id);
      const moduleName = res.module_name || moduleNameById.get(numericModuleId) || 'UNASSIGNED MODULE';
      if (!groups.has(moduleKey)) groups.set(moduleKey, { moduleName, roots: [] });
    });

    filteredResources.forEach((res) => {
      const moduleKey = getModuleKey(res);
      const parentId = res.parent_resource_id == null ? null : Number(res.parent_resource_id);
      const isRoot = parentId == null || !visibleResourceIdSet.has(parentId);
      if (isRoot) groups.get(moduleKey)?.roots.push(res);
    });

    return Array.from(groups.entries()).map(([moduleKey, value]) => ({
      moduleKey,
      moduleName: value.moduleName,
      roots: value.roots.sort((a, b) => a.sort_order !== b.sort_order ? a.sort_order - b.sort_order : a.resource_name.localeCompare(b.resource_name)),
    })).sort((a, b) => a.moduleName.localeCompare(b.moduleName));
  }, [filteredResources, visibleResourceIdSet, moduleNameById]);

  useEffect(() => {
    const init: Record<number, boolean> = {};
    resourceTree.forEach((res) => {
      if ((childrenByParent.get(res.resource_id) ?? []).length > 0) init[res.resource_id] = res.level < 1;
    });
    setExpandedNodes(init);
  }, [resourceTree, childrenByParent, user?.user_id]);

  useEffect(() => {
    const init: Record<string, boolean> = {};
    resourceTree.forEach((res) => { init[String(res.module_id ?? 'unassigned')] = true; });
    setExpandedModules(init);
  }, [resourceTree, user?.user_id]);

  const fetchUserPermissions = async () => {
    setLoading(true);
    try {
      const perms = await rbacAPI.getUserPermissions(user.user_id);
      const map: Record<string, boolean> = {};
      perms.forEach((p: any) => { map[`${p.resource_id}_${p.action_id}`] = !!p.is_active; });
      setUserPermissions(map);
      setBasePermissions(map);
    } catch {
      setUserPermissions({});
      setBasePermissions({});
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void fetchUserPermissions(); }, [user?.user_id]);

  const handleToggle = (resourceId: number, actionId: number) => {
    const key = `${resourceId}_${actionId}`;
    setUserPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isActionAllSelected = (actionId: number) =>
    filteredResources.length > 0 && filteredResources.every((r) => !!userPermissions[`${r.resource_id}_${actionId}`]);

  const handleToggleActionColumn = (actionId: number) => {
    const shouldSelectAll = !isActionAllSelected(actionId);
    setUserPermissions((prev) => {
      const next = { ...prev };
      filteredResources.forEach((r) => { next[`${r.resource_id}_${actionId}`] = shouldSelectAll; });
      return next;
    });
  };

  const changedCount = useMemo(() => {
    const keys = new Set([...Object.keys(basePermissions), ...Object.keys(userPermissions)]);
    return Array.from(keys).filter((k) => !!basePermissions[k] !== !!userPermissions[k]).length;
  }, [basePermissions, userPermissions]);

  const handleSave = async () => {
    const changedKeys = new Set([...Object.keys(basePermissions), ...Object.keys(userPermissions)]);
    const permissions = Array.from(changedKeys)
      .filter((key) => !!basePermissions[key] !== !!userPermissions[key])
      .map((key) => {
        const [resource_id, action_id] = key.split('_').map(Number) as [number, number];
        return { user_id: user.user_id, resource_id, action_id, is_active: !!userPermissions[key] };
      });

    if (permissions.length === 0) { toast.info('ยังไม่มีการเปลี่ยนแปลงสิทธิ์รายบุคคล'); onClose(); return; }

    setSaving(true);
    try {
      await rbacAPI.saveUserPermissionsBulk({ permissions });
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_USER', String(user.user_id), `บันทึกสิทธิ์รายบุคคลแบบเจาะจง (เปลี่ยนแปลง ${permissions.length} จุด)`, []);
      toast.success('บันทึกสิทธิ์รายบุคคลสำเร็จ');
      onClose();
    } catch {
      toast.error('บันทึกสิทธิ์ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const userName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username;
  const dept = user.department || user.department_key || (user.dep_id != null ? `DEP ${user.dep_id}` : null);
  const branch = user.branch || user.branch_name || (user.branch_id != null ? `BR ${user.branch_id}` : null);

  // Desktop: table row
  const renderResourceRow = (res: ResourceTree): React.ReactNode => {
    if (!visibleResourceIdSet.has(res.resource_id)) return null;
    const childNodes = (childrenByParent.get(res.resource_id) ?? []).filter((c) => visibleResourceIdSet.has(c.resource_id));
    const hasChildren = childNodes.length > 0;
    const expanded = expandedNodes[res.resource_id] ?? true;

    const row = (
      <tr key={res.resource_id} className="transition-colors hover:bg-slate-50/50">
        <td className="py-2 px-3">
          <div className="flex items-center gap-2 min-w-0" style={{ paddingLeft: `${res.level * 14}px` }}>
            <button
              type="button"
              onClick={() => hasChildren && setExpandedNodes((p) => ({ ...p, [res.resource_id]: !p[res.resource_id] }))}
              className={`w-3.5 h-3.5 border border-zinc-300 rounded-md flex items-center justify-center shrink-0 ${hasChildren ? 'text-zinc-700' : 'text-transparent cursor-default'}`}
            >
              {hasChildren
                ? (expanded ? <ChevronDown className="w-2.5 h-2.5" /> : <ChevronRight className="w-2.5 h-2.5" />)
                : <span className="w-1 h-1 bg-zinc-300 rounded-full" />}
            </button>
            <span className={`truncate text-xs ${res.level === 0 ? 'font-semibold text-zinc-900' : 'font-medium text-zinc-600'}`}>
              {res.resource_name}
            </span>
            <span className="shrink-0 inline-flex items-center rounded-full border border-primary-400 bg-primary-500 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-white font-mono">
              {res.resource_code}
            </span>
          </div>
        </td>
        {safeActions.map((a) => {
          const key = `${res.resource_id}_${a.action_id}`;
          const active = !!userPermissions[key];
          return (
            <td key={a.action_id} className="py-2 px-1.5 text-center">
              <button
                type="button"
                onClick={() => handleToggle(Number(res.resource_id), Number(a.action_id))}
                className={`w-6 h-6 rounded border transition-all ${active ? 'bg-primary-500 border-primary-500' : 'bg-white border-zinc-300'}`}
              />
            </td>
          );
        })}
      </tr>
    );

    if (!hasChildren || !expanded) return row;
    return <Fragment key={res.resource_id}>{row}{childNodes.map((c) => renderResourceRow(c))}</Fragment>;
  };

  // Mobile: card
  const renderResourceCard = (res: ResourceTree): React.ReactNode => {
    if (!visibleResourceIdSet.has(res.resource_id)) return null;
    const childNodes = (childrenByParent.get(res.resource_id) ?? []).filter((c) => visibleResourceIdSet.has(c.resource_id));
    const hasChildren = childNodes.length > 0;
    const expanded = expandedNodes[res.resource_id] ?? true;
    const grantedCount = safeActions.filter((a) => !!userPermissions[`${res.resource_id}_${a.action_id}`]).length;

    const card = (
      <div key={res.resource_id} className="border border-slate-200 rounded-2xl bg-white overflow-hidden" style={{ marginLeft: `${res.level * 10}px` }}>
        <div className="flex items-center gap-2 px-3 py-2.5">
          {hasChildren && (
            <button
              type="button"
              onClick={() => setExpandedNodes((p) => ({ ...p, [res.resource_id]: !p[res.resource_id] }))}
              className="w-5 h-5 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0"
            >
              {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
          )}
          <span className={`flex-1 text-xs truncate ${res.level === 0 ? 'font-bold text-slate-800' : 'font-semibold text-slate-600'}`}>
            {res.resource_name}
          </span>
          <span className="shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded-lg bg-primary-500 text-white font-mono">
            {res.resource_code}
          </span>
          <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">{grantedCount}/{safeActions.length}</span>
        </div>
        <div className="flex gap-1.5 px-3 pb-3 flex-wrap">
          {safeActions.map((a) => {
            const key = `${res.resource_id}_${a.action_id}`;
            const active = !!userPermissions[key];
            return (
              <button
                key={a.action_id}
                type="button"
                onClick={() => handleToggle(Number(res.resource_id), Number(a.action_id))}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                  active ? 'bg-primary-500 border-primary-500 text-white' : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                <span className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center shrink-0 ${active ? 'border-white/60' : 'border-slate-300'}`}>
                  {active && <span className="w-1.5 h-1.5 rounded-sm bg-white" />}
                </span>
                {a.action_code}
              </button>
            );
          })}
        </div>
      </div>
    );

    if (!hasChildren || !expanded) return card;
    return (
      <Fragment key={res.resource_id}>
        {card}
        <div className="flex flex-col gap-2 mt-2">
          {childNodes.map((c) => renderResourceCard(c))}
        </div>
      </Fragment>
    );
  };

  return (
    <div className="fixed inset-0 z-modal flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full sm:max-w-2xl lg:max-w-4xl h-[95dvh] sm:h-[90vh] bg-white sm:rounded-2xl flex flex-col overflow-hidden shadow-2xl rounded-t-3xl">

        {/* ── Header ─────────────────────────────── */}
        <div className="shrink-0 px-5 pt-5 pb-4 border-b border-slate-100">
          <div className="sm:hidden flex justify-center mb-3">
            <div className="w-10 h-1 rounded-full bg-slate-200" />
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary-50 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest text-primary-500 mb-0.5">กำหนดสิทธิ์รายบุคคล</p>
              <h2 className="text-base font-black text-slate-900 truncate">{userName}</h2>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className="text-[11px] text-slate-400 font-mono">@{user.username}</span>
                {dept && <span className="flex items-center gap-1 text-[11px] text-slate-500"><User className="w-3 h-3" />{dept}</span>}
                {branch && <span className="flex items-center gap-1 text-[11px] text-slate-500"><Building2 className="w-3 h-3" />{branch}</span>}
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Toolbar ────────────────────────────── */}
        <div className="shrink-0 px-4 py-2.5 border-b border-slate-100 flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 cursor-pointer">
            <input type="checkbox" checked={onlyGrantedRows} onChange={(e) => setOnlyGrantedRows(e.target.checked)} className="w-3 h-3 accent-primary-500" />
            แสดงเฉพาะแถวที่มีสิทธิ์
          </label>
          <div className="relative flex-1 min-w-[160px]">
            <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหา resource_name หรือ resource_code"
              className="w-full pl-7 pr-2.5 py-1.5 border border-zinc-200 rounded-lg text-xs focus:outline-none focus:border-slate-400"
            />
          </div>
          <span className="text-[10px] text-slate-400 whitespace-nowrap">
            แสดง {filteredResources.length} จาก {safeResources.length} resources แบบ tree
          </span>
        </div>

        {/* ── Content ───────────────────────────── */}
        <div className="flex-1 min-h-0 overflow-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
              <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
              <p className="text-xs">กำลังโหลดสิทธิ์ผู้ใช้งาน...</p>
            </div>
          ) : (
            <>
              {/* ── Mobile: cards (hidden on sm+) ── */}
              <div className="sm:hidden px-4 py-3 space-y-3">
                {moduleGroups.map((group) => {
                  const isExpanded = expandedModules[group.moduleKey] ?? true;
                  return (
                    <div key={group.moduleKey} className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                      <button
                        type="button"
                        onClick={() => setExpandedModules((p) => ({ ...p, [group.moduleKey]: !p[group.moduleKey] }))}
                        className="w-full flex items-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 transition-colors"
                      >
                        {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-300" /> : <ChevronRight className="w-4 h-4 text-slate-300" />}
                        <span className="flex-1 text-left text-xs font-black uppercase tracking-widest text-white">{group.moduleName}</span>
                        <span className="text-[10px] font-bold bg-white/20 text-white rounded-full px-2 py-0.5">{group.roots.length}</span>
                      </button>
                      {isExpanded && (
                        <div className="p-3 flex flex-col gap-2 bg-slate-50">
                          {group.roots.map((r) => renderResourceCard(r))}
                        </div>
                      )}
                    </div>
                  );
                })}
                {filteredResources.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 gap-2 text-slate-400">
                    <Search className="w-8 h-8 opacity-30" />
                    <p className="text-xs">ไม่พบ resource ที่ตรงกับคำค้นหา</p>
                  </div>
                )}
              </div>

              {/* ── Desktop: table (hidden on mobile) ── */}
              <table className="hidden sm:table w-full text-left border-collapse" style={{ minWidth: `${240 + safeActions.length * 80}px` }}>
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] text-slate-500 font-medium uppercase tracking-[0.14em] bg-slate-50 sticky top-0 z-10">
                    <th className="py-2 px-3 min-w-[240px]">Resource / Tree</th>
                    {safeActions.map((a) => (
                      <th key={a.action_id} className="py-2 px-1.5 text-center min-w-[80px]">
                        <div className="flex flex-col items-center gap-0.5">
                          <span>{a.action_code}</span>
                          <button
                            type="button"
                            onClick={() => handleToggleActionColumn(Number(a.action_id))}
                            className={`px-1.5 py-0.5 border rounded-lg text-[8px] uppercase tracking-wide ${isActionAllSelected(Number(a.action_id)) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-zinc-500 border-zinc-300'}`}
                          >
                            ทั้งคอลัมน์
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs">
                  {moduleGroups.map((group) => {
                    const isExpanded = expandedModules[group.moduleKey] ?? true;
                    return (
                      <Fragment key={group.moduleKey}>
                        <tr className="bg-zinc-100 border-y border-zinc-200">
                          <td colSpan={safeActions.length + 1} className="py-1.5 px-4">
                            <button
                              type="button"
                              onClick={() => setExpandedModules((p) => ({ ...p, [group.moduleKey]: !p[group.moduleKey] }))}
                              className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-700"
                            >
                              {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                              {group.moduleName}
                              <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-1.5 py-0.5 text-[8px] text-zinc-500">{group.roots.length}</span>
                            </button>
                          </td>
                        </tr>
                        {isExpanded && group.roots.map((r) => renderResourceRow(r))}
                      </Fragment>
                    );
                  })}
                  {filteredResources.length === 0 && (
                    <tr>
                      <td colSpan={safeActions.length + 1} className="py-10 text-center text-xs text-zinc-500">
                        ไม่พบ resource ที่ตรงกับคำค้นหา
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </>
          )}
        </div>

        {/* ── Footer ─────────────────────────────── */}
        <div className="shrink-0 border-t border-zinc-200 px-4 py-3 bg-white flex items-center justify-between gap-3">
          <div className="text-[11px] text-slate-400">
            {changedCount > 0
              ? <span className="text-amber-600 font-semibold">เปลี่ยนแปลง {changedCount} จุด</span>
              : 'ยังไม่มีการเปลี่ยนแปลง'}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
              ปิด
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2 bg-primary-500 hover:bg-primary-600 disabled:opacity-60 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'กำลังบันทึก...' : 'บันทึกสิทธิ์รายบุคคล'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
