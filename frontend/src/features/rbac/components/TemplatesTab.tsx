import { RbacPermissionTemplate } from '@/regionAPI/auth/types';
import { useState, useEffect, useMemo, Fragment } from 'react';
import { auditLogger } from '@/utils/audit/auditLogger';
import { Plus, Edit2, Trash2, X, Save, Search, ChevronDown, ChevronRight, Shield } from 'lucide-react';
import { Alert } from '@/utils/alerts/sweetalert';
import { rbacAPI } from '@/regionAPI/rbac/api';
import type { PermissionTemplate } from '@/regionAPI/rbac/types';
import { toast } from 'sonner';

interface TemplatesTabProps {
  companies: any[];
  departments: any[];
  actions: any[];
  modules: any[];
  resources: any[];
}

interface ResourceTree {
  resource_id: number;
  parent_resource_id: number | null;
  level: number;
  resource_name: string;
  resource_code: string;
  sort_order: number;
  module_id: number | null;
  module_name: string;
}

export function TemplatesTab({ companies, departments, actions, modules, resources }: TemplatesTabProps) {
  const [templates, setTemplates] = useState<RbacPermissionTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<RbacPermissionTemplate | null>(null);

  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<RbacPermissionTemplate | null>(null);
  const [formData, setFormData] = useState({ template_name: '', company_os_id: '', dep_id: '' });

  // Matrix state
  const [templatePermissions, setTemplatePermissions] = useState<Record<string, boolean>>({});
  const [basePermissions, setBasePermissions] = useState<Record<string, boolean>>({});
  const [matrixLoading, setMatrixLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyGranted, setOnlyGranted] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Record<number, boolean>>({});
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  const safeActions = Array.isArray(actions) ? actions : [];
  const safeResources = Array.isArray(resources) ? resources : [];
  const safeModules = Array.isArray(modules) ? modules : [];

  const fetchTemplates = async () => {
    try {
      const data = await rbacAPI.listTemplates();
      setTemplates(data);
      if (!selectedTemplate && data.length > 0) setSelectedTemplate(data[0]);
    } catch (err: any) {
      Alert.error('Failed to load templates', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTemplates(); }, []);

  // Fetch matrix permissions when template changes
  useEffect(() => {
    if (!selectedTemplate?.template_id) return;
    setMatrixLoading(true);
    setSearchTerm('');
    rbacAPI.getTemplatePermissions(selectedTemplate.template_id)
      .then((perms: any[]) => {
        const map: Record<string, boolean> = {};
        perms.forEach((p: any) => { map[`${p.resource_id}_${p.action_id}`] = !!p.is_active; });
        setTemplatePermissions(map);
        setBasePermissions(map);
      })
      .catch(() => { setTemplatePermissions({}); setBasePermissions({}); })
      .finally(() => setMatrixLoading(false));
  }, [selectedTemplate?.template_id]);

  // Resource tree logic
  const moduleNameById = useMemo(() => {
    const map = new Map<number, string>();
    safeModules.forEach((m: any) => {
      const id = Number(m?.module_id);
      const name = String(m?.module_name ?? '').trim();
      if (Number.isFinite(id) && id > 0 && name) map.set(id, name);
    });
    return map;
  }, [safeModules]);

  const resourceTree = useMemo<ResourceTree[]>(() =>
    safeResources.map((res: any) => ({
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
      const pid = item.parent_resource_id == null ? null : Number(item.parent_resource_id);
      if (!map.has(pid)) map.set(pid, []);
      map.get(pid)!.push(item);
    });
    for (const list of map.values()) list.sort((a, b) => a.sort_order !== b.sort_order ? a.sort_order - b.sort_order : a.resource_name.localeCompare(b.resource_name));
    return map;
  }, [resourceTree]);

  useEffect(() => {
    const exp: Record<number, boolean> = {};
    resourceTree.forEach((res) => { if ((childrenByParent.get(res.resource_id) ?? []).length > 0) exp[res.resource_id] = res.level < 1; });
    setExpandedNodes(exp);
    const expMod: Record<string, boolean> = {};
    resourceTree.forEach((res) => { expMod[String(res.module_id ?? 'unassigned')] = true; });
    setExpandedModules(expMod);
  }, [resourceTree, selectedTemplate?.template_id]);

  const filteredResources = useMemo(() => {
    const kw = searchTerm.trim().toLowerCase();
    const searched = resourceTree.filter((r) => !kw || r.resource_name.toLowerCase().includes(kw) || r.resource_code.toLowerCase().includes(kw));
    const visibleIds = new Set<number>();
    searched.forEach((res) => {
      const hasGrant = safeActions.some((a) => !!templatePermissions[`${res.resource_id}_${a.action_id}`]);
      if (onlyGranted && !hasGrant) return;
      visibleIds.add(res.resource_id);
      let pid = res.parent_resource_id;
      while (pid != null) {
        const pnum = Number(pid);
        if (!Number.isFinite(pnum) || visibleIds.has(pnum)) break;
        visibleIds.add(pnum);
        pid = resourcesById.get(pnum)?.parent_resource_id ?? null;
      }
    });
    return resourceTree.filter((res) => visibleIds.has(res.resource_id));
  }, [resourceTree, resourcesById, safeActions, searchTerm, onlyGranted, templatePermissions]);

  const visibleIdSet = useMemo(() => new Set(filteredResources.map((r) => r.resource_id)), [filteredResources]);

  const moduleGroups = useMemo(() => {
    const getKey = (res: ResourceTree) => {
      const mid = Number(res.module_id);
      if (Number.isFinite(mid) && mid > 0) return String(mid);
      const name = (res.module_name || '').trim();
      return name ? `name:${name}` : 'unassigned';
    };
    const getName = (res: ResourceTree) => {
      const mid = Number(res.module_id);
      return res.module_name?.trim() || moduleNameById.get(mid) || null;
    };

    const groups = new Map<string, { moduleName: string | null; roots: ResourceTree[] }>();
    filteredResources.forEach((res) => {
      const key = getKey(res);
      if (!groups.has(key)) groups.set(key, { moduleName: getName(res), roots: [] });
    });
    filteredResources.forEach((res) => {
      const key = getKey(res);
      const pid = res.parent_resource_id == null ? null : Number(res.parent_resource_id);
      if (pid == null || !visibleIdSet.has(pid)) groups.get(key)?.roots.push(res);
    });

    const result = Array.from(groups.entries())
      .map(([k, v]) => ({
        moduleKey: k,
        moduleName: v.moduleName,
        roots: v.roots.sort((a, b) => a.sort_order !== b.sort_order ? a.sort_order - b.sort_order : a.resource_name.localeCompare(b.resource_name)),
      }))
      .sort((a, b) => (a.moduleName ?? 'zzz').localeCompare(b.moduleName ?? 'zzz'));

    return result.map(g => ({ ...g, hideHeader: g.moduleName === null }));
  }, [filteredResources, visibleIdSet, moduleNameById]);

  const changedCount = useMemo(() => {
    const keys = new Set([...Object.keys(basePermissions), ...Object.keys(templatePermissions)]);
    return Array.from(keys).filter((k) => !!basePermissions[k] !== !!templatePermissions[k]).length;
  }, [basePermissions, templatePermissions]);

  const handleToggle = (resourceId: number, actionId: number) => {
    const key = `${resourceId}_${actionId}`;
    setTemplatePermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isAllSelected = (actionId: number) =>
    filteredResources.length > 0 && filteredResources.every((r) => !!templatePermissions[`${r.resource_id}_${actionId}`]);

  const toggleColumn = (actionId: number) => {
    const select = !isAllSelected(actionId);
    setTemplatePermissions((prev) => {
      const next = { ...prev };
      filteredResources.forEach((r) => { next[`${r.resource_id}_${actionId}`] = select; });
      return next;
    });
  };

  const handleSave = async () => {
    if (!selectedTemplate) return;
    const keys = new Set([...Object.keys(basePermissions), ...Object.keys(templatePermissions)]);
    const permissions = Array.from(keys)
      .filter((k) => !!basePermissions[k] !== !!templatePermissions[k])
      .map((k) => {
        const [resource_id, action_id] = k.split('_').map(Number) as [number, number];
        return { template_id: selectedTemplate.template_id, resource_id, action_id, is_active: !!templatePermissions[k] };
      });
    if (permissions.length === 0) { toast.info('ไม่มีการเปลี่ยนแปลง'); return; }
    setSaving(true);
    try {
      await rbacAPI.saveTemplatePermissionsBulk({ template_id: selectedTemplate.template_id, permissions });
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_TEMPLATE', String(selectedTemplate.template_id), `บันทึกสิทธิ์ Template: ${selectedTemplate.template_name} (เปลี่ยนแปลง ${permissions.length} จุด)`, []);
      setBasePermissions({ ...templatePermissions });
      toast.success('บันทึกสิทธิ์ Template สำเร็จ');
    } catch { toast.error('บันทึกไม่สำเร็จ'); }
    finally { setSaving(false); }
  };

  // Template CRUD
  const handleOpenModal = (template?: RbacPermissionTemplate) => {
    setEditingTemplate(template ?? null);
    setFormData(template ? { template_name: template.template_name, company_os_id: template.company_os_id.toString(), dep_id: template.dep_id?.toString() ?? '' } : { template_name: '', company_os_id: '', dep_id: '' });
    setIsModalOpen(true);
  };

  const handleSaveTemplate = async () => {
    if (!formData.template_name || !formData.company_os_id) { Alert.error('Validation Error', 'Template Name and Company are required.'); return; }
    const payload = { template_name: formData.template_name, company_os_id: Number(formData.company_os_id), dep_id: formData.dep_id ? Number(formData.dep_id) : null };
    try {
      if (editingTemplate) {
        await rbacAPI.updateTemplate(editingTemplate.template_id, payload);
        await auditLogger.logAction('UPDATE', 'SETUP_RBAC_TEMPLATE', String(editingTemplate.template_id), `แก้ไข Template: ${payload.template_name}`, []);
      } else {
        await rbacAPI.createTemplate(payload);
        await auditLogger.logAction('CREATE', 'SETUP_RBAC_TEMPLATE', payload.template_name, `สร้าง Template ใหม่`, []);
      }
      setIsModalOpen(false);
      await fetchTemplates();
    } catch (err: any) { Alert.error('Error saving template', err.message); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('ลบ Template นี้ใช่ไหม?')) return;
    try {
      const t = templates.find(x => x.template_id === id);
      await rbacAPI.deleteTemplate(id);
      await auditLogger.logAction('DELETE', 'SETUP_RBAC_TEMPLATE', String(id), `ลบ Template: ${t?.template_name ?? id}`, []);
      if (selectedTemplate?.template_id === id) setSelectedTemplate(null);
      await fetchTemplates();
    } catch (err: any) { Alert.error('Failed to delete template', err.message); }
  };

  // Desktop: table row
  const renderResourceRow = (res: ResourceTree): React.ReactNode => {
    if (!visibleIdSet.has(res.resource_id)) return null;
    const childNodes = (childrenByParent.get(res.resource_id) ?? []).filter((c) => visibleIdSet.has(c.resource_id));
    const hasChildren = childNodes.length > 0;
    const expanded = expandedNodes[res.resource_id] ?? true;
    const row = (
      <tr key={res.resource_id} className="transition-colors hover:bg-slate-50/50">
        <td className="py-1.5 px-3">
          <div className="flex items-center gap-2 min-w-0" style={{ paddingLeft: `${res.level * 14}px` }}>
            <button type="button" onClick={() => hasChildren && setExpandedNodes((p) => ({ ...p, [res.resource_id]: !p[res.resource_id] }))}
              className={`w-3.5 h-3.5 border border-zinc-300 rounded-md flex items-center justify-center shrink-0 ${hasChildren ? 'text-zinc-700' : 'text-transparent cursor-default'}`}>
              {hasChildren ? (expanded ? <ChevronDown className="w-2.5 h-2.5" /> : <ChevronRight className="w-2.5 h-2.5" />) : <span className="w-1 h-1 bg-zinc-300 rounded-full" />}
            </button>
            <span className={`truncate ${res.level === 0 ? 'font-semibold text-zinc-900' : 'font-medium text-zinc-600'} text-xs`}>{res.resource_name}</span>
            <span className="shrink-0 inline-flex items-center rounded-full border border-primary-400 bg-primary-500 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-white font-mono">{res.resource_code}</span>
          </div>
        </td>
        {safeActions.map((a) => {
          const key = `${res.resource_id}_${a.action_id}`;
          const active = !!templatePermissions[key];
          return (
            <td key={a.action_id} className="py-1.5 px-1.5 text-center">
              <button type="button" onClick={() => handleToggle(Number(res.resource_id), Number(a.action_id))}
                className={`w-6 h-6 rounded border transition-all ${active ? 'bg-primary-500 border-primary-500' : 'bg-white border-zinc-300'}`} />
            </td>
          );
        })}
      </tr>
    );
    if (!hasChildren || !expanded) return row;
    return <Fragment key={res.resource_id}>{row}{childNodes.map((c) => renderResourceRow(c))}</Fragment>;
  };

  // Mobile: flat list row
  const renderResourceMobile = (res: ResourceTree): React.ReactNode => {
    if (!visibleIdSet.has(res.resource_id)) return null;
    const childNodes = (childrenByParent.get(res.resource_id) ?? []).filter((c) => visibleIdSet.has(c.resource_id));
    const hasChildren = childNodes.length > 0;
    const expanded = expandedNodes[res.resource_id] ?? true;
    const row = (
      <div key={res.resource_id} className="border-b border-slate-100 last:border-0">
        <div className="flex items-center gap-2 py-2" style={{ paddingLeft: `${16 + res.level * 14}px`, paddingRight: '16px' }}>
          <button type="button" onClick={() => hasChildren && setExpandedNodes((p) => ({ ...p, [res.resource_id]: !p[res.resource_id] }))}
            className={`w-3.5 h-3.5 border border-zinc-300 rounded-md flex items-center justify-center shrink-0 ${hasChildren ? 'text-zinc-700' : 'text-transparent cursor-default'}`}>
            {hasChildren ? (expanded ? <ChevronDown className="w-2.5 h-2.5" /> : <ChevronRight className="w-2.5 h-2.5" />) : <span className="w-1 h-1 bg-zinc-300 rounded-full" />}
          </button>
          <span className={`flex-1 truncate text-xs ${res.level === 0 ? 'font-semibold text-zinc-900' : 'font-medium text-zinc-600'}`}>{res.resource_name}</span>
          <span className="shrink-0 inline-flex items-center rounded-full border border-primary-400 bg-primary-500 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-white font-mono">{res.resource_code}</span>
        </div>
        <div className="flex gap-2 pb-2.5" style={{ paddingLeft: `${16 + res.level * 14 + 20}px` }}>
          {safeActions.map((a) => {
            const key = `${res.resource_id}_${a.action_id}`;
            const active = !!templatePermissions[key];
            return (
              <button key={a.action_id} type="button" onClick={() => handleToggle(Number(res.resource_id), Number(a.action_id))}
                className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className={`w-5 h-5 rounded border transition-all ${active ? 'bg-primary-500 border-primary-500' : 'bg-white border-zinc-300'}`} />
                {a.action_code}
              </button>
            );
          })}
        </div>
      </div>
    );
    if (!hasChildren || !expanded) return row;
    return <Fragment key={res.resource_id}>{row}{childNodes.map((c) => renderResourceMobile(c))}</Fragment>;
  };

  if (loading) return <div className="text-xs text-zinc-500 p-4">Loading templates...</div>;

  return (
    <div className="flex flex-col h-full gap-0">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 mb-3">
        {/* Row 1: template select + actions */}
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary-500 shrink-0" />
          <select
            value={selectedTemplate?.template_id ?? ''}
            onChange={(e) => {
              const t = templates.find((t) => t.template_id === Number(e.target.value));
              setSelectedTemplate(t ?? null);
            }}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-primary-400 outline-none flex-1 min-w-0"
          >
            <option value="">-- เลือก Template --</option>
            {templates.map((t) => (
              <option key={t.template_id} value={t.template_id}>{t.template_name}</option>
            ))}
          </select>
          {selectedTemplate && (
            <>
              <button onClick={() => handleOpenModal(selectedTemplate)} className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50 transition-colors shrink-0" title="แก้ไข">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => handleDelete(selectedTemplate.template_id)} className="p-1.5 rounded-lg border border-red-100 text-red-400 hover:bg-red-50 transition-colors shrink-0" title="ลบ">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <button onClick={() => handleOpenModal()} className="flex items-center gap-1 px-2.5 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600 transition-colors shrink-0">
            <Plus className="w-3 h-3" /> New
          </button>
        </div>

        {/* Row 2: filter + search + save (แยกแถวบนมือถือ) */}
        {selectedTemplate && !matrixLoading && (
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 cursor-pointer shrink-0">
              <input type="checkbox" checked={onlyGranted} onChange={(e) => setOnlyGranted(e.target.checked)} className="w-3 h-3 accent-primary-500" />
              มีสิทธิ์
            </label>
            <div className="relative flex-1 min-w-0">
              <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search..."
                className="w-full pl-7 pr-2.5 py-1.5 border border-zinc-200 rounded-lg text-xs focus:outline-none focus:border-slate-400" />
            </div>
            {changedCount > 0 && (
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-1 px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600 disabled:opacity-60 transition-colors shrink-0">
                <Save className="w-3 h-3" />
                {saving ? 'บันทึก...' : `บันทึก (${changedCount})`}
              </button>
            )}
          </div>
        )}
      </div>

      {!selectedTemplate ? (
        <div className="flex-1 flex items-center justify-center text-sm text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
          เลือก Template เพื่อกำหนดสิทธิ์
        </div>
      ) : matrixLoading ? (
        <div className="flex-1 flex items-center justify-center text-xs text-zinc-500">กำลังโหลด...</div>
      ) : (
        <div className="flex-1 flex flex-col gap-2 min-h-0 overflow-auto border border-zinc-200 rounded-xl bg-white">

          {/* Mobile list */}
          <div className="sm:hidden">
            {moduleGroups.map((group) => {
              const isExpanded = expandedModules[group.moduleKey] ?? true;
              return (
                <div key={group.moduleKey}>
                  {!group.hideHeader && (
                    <button type="button" onClick={() => setExpandedModules((p) => ({ ...p, [group.moduleKey]: !p[group.moduleKey] }))}
                      className="w-full flex items-center gap-2 px-4 py-1.5 bg-zinc-100 border-y border-zinc-200">
                      {isExpanded ? <ChevronDown className="w-3 h-3 text-zinc-500" /> : <ChevronRight className="w-3 h-3 text-zinc-500" />}
                      <span className="flex-1 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-700">{group.moduleName ?? 'UNASSIGNED'}</span>
                      <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-1.5 py-0.5 text-[8px] text-zinc-500">{group.roots.length}</span>
                    </button>
                  )}
                  {(isExpanded || group.hideHeader) && group.roots.map((r) => renderResourceMobile(r))}
                </div>
              );
            })}
            {filteredResources.length === 0 && (
              <div className="py-10 text-center text-xs text-zinc-500">ไม่พบ resource</div>
            )}
          </div>

          {/* Desktop table */}
          <table className="hidden sm:table w-full text-left border-collapse" style={{ minWidth: `${240 + safeActions.length * 80}px` }}>
            <thead>
              <tr className="border-b border-slate-200 text-[10px] text-slate-500 font-medium uppercase tracking-[0.14em] bg-slate-50 sticky top-0 z-10">
                <th className="py-2 px-3 min-w-[240px]">Resource & Hierarchy</th>
                {safeActions.map((a) => (
                  <th key={a.action_id} className="py-2 px-1.5 text-center min-w-[80px]">
                    <div className="flex flex-col items-center gap-0.5">
                      <span>{a.action_code}</span>
                      <button type="button" onClick={() => toggleColumn(Number(a.action_id))}
                        className={`px-1.5 py-0.5 border rounded-lg text-[8px] uppercase tracking-wide ${isAllSelected(Number(a.action_id)) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-zinc-500 border-zinc-300'}`}>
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
                    {!group.hideHeader && (
                      <tr className="bg-zinc-100 border-y border-zinc-200">
                        <td colSpan={safeActions.length + 1} className="py-1.5 px-4">
                          <button type="button" onClick={() => setExpandedModules((p) => ({ ...p, [group.moduleKey]: !p[group.moduleKey] }))}
                            className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-700">
                            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                            {group.moduleName ?? 'UNASSIGNED'}
                            <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-1.5 py-0.5 text-[8px] text-zinc-500">{group.roots.length}</span>
                          </button>
                        </td>
                      </tr>
                    )}
                    {(isExpanded || group.hideHeader) && group.roots.map((r) => renderResourceRow(r))}
                  </Fragment>
                );
              })}
              {filteredResources.length === 0 && (
                <tr><td colSpan={safeActions.length + 1} className="py-10 text-center text-xs text-zinc-500">ไม่พบ resource</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* New/Edit Template Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">{editingTemplate ? 'แก้ไข Template' : 'New Template'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
            </div>
            <div className="px-4 py-3 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Template Name *</label>
                <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                  value={formData.template_name} onChange={(e) => setFormData({ ...formData, template_name: e.target.value })} placeholder="ชื่อ Template" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Company *</label>
                <select className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  value={formData.company_os_id} onChange={(e) => setFormData({ ...formData, company_os_id: e.target.value })}>
                  <option value="">เลือก Company...</option>
                  {companies.map((c) => { const id = c.OgMainCompanyId || c.company_os_id || c.id; const name = c.OgCompanyName || c.company_name || c.name || `Company ${id}`; return <option key={id} value={id}>{name}</option>; })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Department</label>
                <select className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  value={formData.dep_id} onChange={(e) => setFormData({ ...formData, dep_id: e.target.value })}>
                  <option value="">All Departments</option>
                  {departments.map((d) => { const id = d.OgMainDepartmentId || d.dep_id || d.id; const name = d.OgDepartmentName || d.department_name || d.name; return <option key={id} value={id}>{name}</option>; })}
                </select>
              </div>
            </div>
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex justify-end gap-2">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">ยกเลิก</button>
              <button onClick={handleSaveTemplate} className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600">บันทึก</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
