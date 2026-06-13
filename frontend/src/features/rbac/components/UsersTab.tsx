import { SectionTitle } from '@/components';
'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Save, X } from 'lucide-react';
import { toast } from 'sonner';

interface UsersTabProps {
  users: any[];
  roles: any[];
  rolePermissions?: any[];
  selectedUser: any | null;
  setSelectedUser: (user: any | null) => void;
  handleSaveUserRoles: (userId: number, roleCodes: string[]) => void;
  actions?: any[];
  modules?: any[];
  resources?: any[];
  api?: {
    get: (url: string) => Promise<any>;
    post: (url: string, body?: any) => Promise<any>;
  };
}

interface UserPermissionMatrixModalProps {
  user: any;
  actions: any[];
  modules?: any[];
  resources: any[];
  api?: {
    get: (url: string) => Promise<any>;
    post: (url: string, body?: any) => Promise<any>;
  };
  onClose: () => void;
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

function UserPermissionMatrixModal({
  user,
  actions,
  modules = [],
  resources,
  api,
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

  const canUseApi = !!api;
  const safeActions = Array.isArray(actions) ? actions : [];
  const safeModules = Array.isArray(modules) ? modules : [];
  const safeResources = Array.isArray(resources) ? resources : [];

  const moduleNameById = useMemo(() => {
    const map = new Map<number, string>();
    safeModules.forEach((item: any) => {
      const id = Number(item?.module_id);
      const name = String(item?.module_name ?? '').trim();
      if (Number.isFinite(id) && id > 0 && name) {
        map.set(id, name);
      }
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
    resourceTree.forEach((item) => {
      map.set(item.resource_id, item);
    });
    return map;
  }, [resourceTree]);

  const childrenByParent = useMemo(() => {
    const map = new Map<number | null, ResourceTree[]>();
    resourceTree.forEach((item) => {
      const parentId = item.parent_resource_id == null ? null : Number(item.parent_resource_id);
      if (!map.has(parentId)) {
        map.set(parentId, []);
      }
      map.get(parentId)!.push(item);
    });

    for (const list of map.values()) {
      list.sort((a, b) => {
        if (a.sort_order !== b.sort_order) {
          return a.sort_order - b.sort_order;
        }
        return a.resource_name.localeCompare(b.resource_name);
      });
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
      if (onlyGrantedRows && !hasGrant) {
        return;
      }

      visibleIds.add(res.resource_id);
      let parentId = res.parent_resource_id;
      while (parentId != null) {
        const parentNum = Number(parentId);
        if (!Number.isFinite(parentNum) || visibleIds.has(parentNum)) {
          break;
        }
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
      const moduleName =
        res.module_name
        || moduleNameById.get(numericModuleId)
        || 'UNASSIGNED MODULE';
      if (!groups.has(moduleKey)) {
        groups.set(moduleKey, { moduleName, roots: [] });
      }
    });

    filteredResources.forEach((res) => {
      const moduleKey = getModuleKey(res);
      const parentId = res.parent_resource_id == null ? null : Number(res.parent_resource_id);
      const isRoot = parentId == null || !visibleResourceIdSet.has(parentId);
      if (isRoot) {
        groups.get(moduleKey)?.roots.push(res);
      }
    });

    return Array.from(groups.entries()).map(([moduleKey, value]) => ({
      moduleKey,
      moduleName: value.moduleName,
      roots: value.roots.sort((a, b) => {
        if (a.sort_order !== b.sort_order) {
          return a.sort_order - b.sort_order;
        }
        return a.resource_name.localeCompare(b.resource_name);
      }),
    })).sort((a, b) => a.moduleName.localeCompare(b.moduleName));
  }, [filteredResources, visibleResourceIdSet, moduleNameById]);

  useEffect(() => {
    const initialExpanded: Record<number, boolean> = {};
    resourceTree.forEach((res) => {
      const hasChildren = (childrenByParent.get(res.resource_id) ?? []).length > 0;
      if (hasChildren) {
        initialExpanded[res.resource_id] = res.level < 1;
      }
    });
    setExpandedNodes(initialExpanded);
  }, [resourceTree, childrenByParent, user?.user_id]);

  useEffect(() => {
    const initialModuleExpanded: Record<string, boolean> = {};
    resourceTree.forEach((res) => {
      const key = String(res.module_id ?? 'unassigned');
      initialModuleExpanded[key] = true;
    });
    setExpandedModules(initialModuleExpanded);
  }, [resourceTree, user?.user_id]);

  const fetchUserPermissions = async () => {
    if (!canUseApi) {
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(`/api/rbac/user-permissions/${user.user_id}`);
      const perms = Array.isArray(res?.data?.data) ? res.data.data : [];
      const map: Record<string, boolean> = {};
      perms.forEach((p: any) => {
        map[`${p.resource_id}_${p.action_id}`] = !!p.is_active;
      });
      setUserPermissions(map);
      setBasePermissions(map);
    } catch {
      setUserPermissions({});
      setBasePermissions({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUserPermissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.user_id, canUseApi]);

  const handleToggle = (resourceId: number, actionId: number) => {
    const key = `${resourceId}_${actionId}`;
    setUserPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isActionAllSelected = (actionId: number) => {
    if (filteredResources.length === 0) {
      return false;
    }
    return filteredResources.every((r) => !!userPermissions[`${r.resource_id}_${actionId}`]);
  };

  const handleToggleActionColumn = (actionId: number) => {
    const shouldSelectAll = !isActionAllSelected(actionId);
    setUserPermissions((prev) => {
      const next = { ...prev };
      filteredResources.forEach((r) => {
        next[`${r.resource_id}_${actionId}`] = shouldSelectAll;
      });
      return next;
    });
  };

  const toggleNode = (resourceId: number) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [resourceId]: !prev[resourceId],
    }));
  };

  const toggleModule = (moduleKey: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleKey]: !prev[moduleKey],
    }));
  };

  const handleSave = async () => {
    if (!canUseApi) {
      toast.warning('ยังไม่พบ API instance สำหรับบันทึกสิทธิ์');
      onClose();
      return;
    }

    const changedKeys = new Set<string>([
      ...Object.keys(basePermissions),
      ...Object.keys(userPermissions),
    ]);

    const permissions = Array.from(changedKeys)
      .filter((key) => !!basePermissions[key] !== !!userPermissions[key])
      .map((key) => {
        const [resource_id, action_id] = key.split('_').map(Number);
        return {
          user_id: user.user_id,
          resource_id,
          action_id,
          is_active: !!userPermissions[key],
        };
      });

    if (permissions.length === 0) {
      toast.info('ยังไม่มีการเปลี่ยนแปลงสิทธิ์รายบุคคล');
      onClose();
      return;
    }

    setSaving(true);
    try {
      await api.post('/api/rbac/user-permissions/bulk', { permissions });
      toast.success('บันทึกสิทธิ์รายบุคคลสำเร็จ');
      onClose();
    } catch {
      toast.error('บันทึกสิทธิ์ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white/72 backdrop-blur-sm p-3 md:p-4">
      <div className="w-full max-w-[96vw] xl:max-w-[1280px] h-[90vh] bg-white border border-zinc-200 rounded-2xl shadow-[0_18px_50px_rgba(24,24,27,0.14)] flex flex-col overflow-hidden">
        <div className="shrink-0 border-b border-slate-200 px-4 md:px-6 py-3 flex items-center justify-between bg-slate-50">
          <div>
            <SectionTitle as="h3" className="text-sm font-semibold tracking-[0.12em] uppercase text-zinc-900">
              กำหนดสิทธิ์รายบุคคล: @{user.username}
            </SectionTitle>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              ปรับแต่ง permission ราย user แบบ resource/action โดยตรง
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              แผนก: {user.department || user.department_key || (user.dep_id != null ? `DEP ${user.dep_id}` : '-')}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              สาขา: {user.branch || user.branch_name || (user.branch_id != null ? `BR ${user.branch_id}` : '-')}
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 p-3 md:p-4 overflow-auto">
          {!canUseApi && (
            <div className="mb-3 rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-700">
              API ยังไม่พร้อมใช้งานในแท็บนี้
            </div>
          )}

          {loading ? (
            <div className="text-xs text-zinc-500">กำลังโหลดสิทธิ์ผู้ใช้งาน...</div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div className="text-[11px] text-zinc-500">
                  แสดง {filteredResources.length} จาก {safeResources.length} resources แบบ tree
                </div>
                <div className="flex w-full md:w-auto items-center gap-2">
                  <label className="inline-flex items-center gap-2 text-[11px] text-zinc-600 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={onlyGrantedRows}
                      onChange={(e) => setOnlyGrantedRows(e.target.checked)}
                      className="w-3.5 h-3.5 border-zinc-300 accent-primary-500"
                    />
                    แสดงเฉพาะแถวที่มีสิทธิ์
                  </label>
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ค้นหา resource_name หรือ resource_code"
                    className="w-full md:w-[360px] border border-zinc-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    disabled={!searchTerm}
                    className="px-2.5 py-1.5 border border-zinc-300 rounded-md text-[10px] uppercase tracking-wider text-zinc-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    ล้าง
                  </button>
                </div>
              </div>

              <div className="overflow-auto border border-zinc-200 rounded-md bg-white shadow-sm">
                <table className="w-full min-w-[860px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[10px] text-slate-500 font-medium uppercase tracking-[0.14em] bg-slate-50 sticky top-0 z-10">
                      <th className="py-2 px-3 min-w-[220px]">Resource / Tree</th>
                      {safeActions.map((a) => (
                        <th key={a.action_id} className="py-1.5 px-1.5 text-center min-w-[78px] font-mono">
                          <div className="flex flex-col items-center gap-0.5">
                            <span>{a.action_code}</span>
                            <button
                              type="button"
                              onClick={() => handleToggleActionColumn(Number(a.action_id))}
                              className={`px-1.5 py-0.5 border rounded-lg text-[8px] uppercase tracking-wide ${
                                isActionAllSelected(Number(a.action_id))
                                  ? 'bg-primary-500 text-white border-primary-500'
                                  : 'bg-white text-zinc-500 border-zinc-300'
                              }`}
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
                      const modulePermissionCount = filteredResources.filter((res) => {
                        const key = String(Number(res.module_id) > 0 ? Number(res.module_id) : 'unassigned');
                        return key === group.moduleKey;
                      }).length;

                      const renderResourceRow = (res: ResourceTree): React.ReactNode => {
                        if (!visibleResourceIdSet.has(res.resource_id)) {
                          return null;
                        }

                        const childNodes = (childrenByParent.get(res.resource_id) ?? [])
                          .filter((child) => visibleResourceIdSet.has(child.resource_id));
                        const hasChildren = childNodes.length > 0;
                        const expanded = expandedNodes[res.resource_id] ?? true;

                        const row = (
                          <tr key={res.resource_id} className="transition-colors">
                            <td className="py-1.5 px-3 font-semibold">
                              <div className="flex items-center justify-between gap-1.5" style={{ paddingLeft: `${res.level * 12}px` }}>
                                <div className="flex items-center gap-2 min-w-0">
                                  <button
                                    type="button"
                                    onClick={() => hasChildren && toggleNode(res.resource_id)}
                                    className={`w-3.5 h-3.5 border border-zinc-300 rounded-md flex items-center justify-center ${
                                      hasChildren ? 'text-zinc-700' : 'text-transparent cursor-default'
                                    }`}
                                  >
                                    {hasChildren ? (
                                      expanded ? <ChevronDown className="w-2.5 h-2.5" /> : <ChevronRight className="w-2.5 h-2.5" />
                                    ) : (
                                      <span className="w-1 h-1 bg-zinc-300 rounded-full" />
                                    )}
                                  </button>
                                  <span className={res.level === 0 ? 'text-zinc-950 font-semibold truncate' : 'text-zinc-600 font-medium truncate'}>
                                    {res.resource_name}
                                  </span>
                                  <span className="inline-flex items-center rounded-full border px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.14em] border-primary-500 bg-primary-500 text-white font-mono shrink-0">
                                    {res.resource_code}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {safeActions.map((a) => {
                              const key = `${res.resource_id}_${a.action_id}`;
                              const active = !!userPermissions[key];
                              return (
                                <td key={a.action_id} className="py-1.5 px-1.5 text-center select-none">
                                  <button
                                    type="button"
                                    onClick={() => handleToggle(Number(res.resource_id), Number(a.action_id))}
                                    className={`w-8 h-8 rounded-md border font-bold transition-all ${
                                      active
                                        ? 'bg-primary-500 border-primary-500 text-white shadow-sm'
                                        : 'bg-white border-zinc-300 text-zinc-400'
                                    }`}
                                    aria-label={`toggle-${res.resource_id}-${a.action_id}`}
                                  />
                                </td>
                              );
                            })}
                          </tr>
                        );

                        if (!hasChildren || !expanded) {
                          return row;
                        }

                        return (
                          <Fragment key={res.resource_id}>
                            {row}
                            {childNodes.map((child) => renderResourceRow(child))}
                          </Fragment>
                        );
                      };

                      return (
                        <Fragment key={group.moduleKey}>
                          <tr className="bg-zinc-100 border-y border-zinc-200">
                            <td colSpan={safeActions.length + 1} className="py-1.5 px-4">
                              <button
                                type="button"
                                onClick={() => toggleModule(group.moduleKey)}
                                className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-700"
                              >
                                {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                                <span>{group.moduleName}</span>
                                <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-1.5 py-0.5 text-[8px] tracking-[0.12em] text-zinc-500">
                                  {modulePermissionCount}
                                </span>
                              </button>
                            </td>
                          </tr>
                          {isExpanded && group.roots.map((rootRes) => renderResourceRow(rootRes))}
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
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-zinc-200 px-5 md:px-8 py-4 bg-white flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-zinc-200 rounded-md text-xs font-medium uppercase tracking-wider transition-all"
          >
            ปิด
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 bg-primary-500 disabled:opacity-60 text-white rounded-md text-xs font-medium uppercase tracking-wider shadow transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'กำลังบันทึก...' : 'บันทึกสิทธิ์รายบุคคล'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UsersTab({
  users,
  roles,
  rolePermissions = [],
  selectedUser,
  setSelectedUser,
  handleSaveUserRoles,
  actions = [],
  modules = [],
  resources = [],
  api,
}: UsersTabProps) {
  const [permUser, setPermUser] = useState<any | null>(null);
  const safeUsers = Array.isArray(users) ? users : [];
  const safeRoles = Array.isArray(roles) ? roles : [];
  const safeRolePermissions = Array.isArray(rolePermissions) ? rolePermissions : [];
  const sortedRoles = useMemo(
    () => [...safeRoles].sort((a: any, b: any) => Number(a?.role_id ?? 0) - Number(b?.role_id ?? 0)),
    [safeRoles]
  );
  const pillClass = 'inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] shadow-sm';

  const rolePermissionCountByCode = useMemo(() => {
    const counts = new Map<string, number>();
    safeRoles.forEach((role) => {
      const roleCode = String(role?.role_code ?? '').trim();
      if (!roleCode) {
        return;
      }
      counts.set(roleCode, 0);
    });

    safeRolePermissions.forEach((permission: any) => {
      const roleId = Number(permission?.role_id);
      const roleCode = safeRoles.find((role) => Number(role?.role_id) === roleId)?.role_code;
      if (!roleCode) {
        return;
      }
      counts.set(String(roleCode), (counts.get(String(roleCode)) ?? 0) + 1);
    });

    return counts;
  }, [safeRolePermissions, safeRoles]);

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionTitle className="text-sm font-semibold tracking-[0.18em] uppercase text-zinc-950">จัดการข้อมูลผู้ใช้งานและกลุ่มบทบาท</SectionTitle>
          <p className="mt-1 text-xs text-zinc-500">ผู้ใช้จะได้รับสิทธิ์เฉพาะกลุ่ม (Role-based) เท่านั้น ไม่มีการเขียนสิทธิ์แบบ Custom ทับรายบุคคล</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>
            Users {safeUsers.length}
          </span>
          <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>
            Roles {safeRoles.length}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 text-[10px] text-zinc-400 font-medium uppercase tracking-[0.18em] bg-slate-50">
              <th className="py-2.5 px-3 w-[18%]">Username</th>
              <th className="py-2.5 px-3 w-[22%]">ชื่อผู้ใช้งาน</th>
              <th className="py-2.5 px-3 w-[12%]">แผนก</th>
              <th className="py-2.5 px-3 w-[10%]">สาขา</th>
              <th className="py-2.5 px-3 w-[24%]">Roles กลุ่มสิทธิ์</th>
              <th className="py-2.5 px-3 text-right w-[14%]">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 text-xs">
            {safeUsers.map((u) => {
              const userRoles = Array.isArray(u?.roles) ? u.roles : [];
              return (
              <tr key={u.user_id} className="transition-colors">
                <td className="py-3 px-3 font-mono font-medium text-zinc-950 whitespace-nowrap">@{u.username}</td>
                <td className="py-3 px-3 text-zinc-600 font-semibold whitespace-nowrap">{u.first_name} {u.last_name}</td>
                <td className="py-3 px-3 text-zinc-500 whitespace-nowrap">
                  <span className={`${pillClass} border-slate-200 bg-slate-100 text-slate-700`}>
                    {u.department || u.department_key || (u.dep_id != null ? `DEP ${u.dep_id}` : '-')}
                  </span>
                </td>
                <td className="py-3 px-3 text-zinc-500 whitespace-nowrap">
                  <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>
                    {u.branch || u.branch_name || (u.branch_id != null ? `BR ${u.branch_id}` : '-')}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <div className="flex flex-wrap gap-1.5">
                    {userRoles.length === 0 ? (
                      <span className={`${pillClass} border-zinc-200 bg-zinc-100 text-zinc-500`}>ไม่มีกลุ่มสิทธิ์</span>
                    ) : (
                      userRoles.map((rCode: string) => (
                        <span key={rCode} className={`${pillClass} border-primary-500 bg-primary-500 text-white font-mono`}>{rCode}</span>
                      ))
                    )}
                  </div>
                </td>
                <td className="py-3 px-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => setPermUser(u)}
                      className="text-[10px] font-medium uppercase tracking-[0.16em] border border-zinc-200 rounded-full bg-white px-3 py-1.5 transition-all whitespace-nowrap"
                    >
                      กำหนดสิทธิ์รายบุคคล
                    </button>
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="text-[10px] font-medium uppercase tracking-[0.16em] border border-primary-500 bg-primary-500 text-white rounded-full px-3 py-1.5 transition-all whitespace-nowrap shadow-sm"
                    >
                      กำหนดบทบาท
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit User Roles Overlay Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/72 backdrop-blur-sm p-4">
          <div
            className="bg-white border border-zinc-200 rounded-[1.5rem] w-full max-w-4xl overflow-hidden shadow-[0_18px_50px_rgba(24,24,27,0.14)]"
          >
            <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <div>
                <SectionTitle as="h3" className="font-semibold text-xs tracking-[0.12em] uppercase text-zinc-950">สิทธิ์บทบาท: @{selectedUser.username}</SectionTitle>
                <p className="mt-0.5 text-[10px] text-zinc-500 uppercase tracking-[0.14em]">ปรับกลุ่มสิทธิ์แบบรวดเร็ว</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="text-zinc-500"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] text-zinc-500 uppercase font-medium tracking-[0.14em]">เลือกกลุ่มบทบาทที่ต้องการผูกมัด:</p>
                <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>
                  {Array.isArray(selectedUser?.roles) ? selectedUser.roles.length : 0} assigned
                </span>
              </div>
              
              <div className="grid grid-flow-col grid-rows-4 auto-cols-[minmax(240px,1fr)] gap-1.5 max-h-[52vh] overflow-auto pr-1">
                {sortedRoles.map((r) => {
                  const selectedRoles = Array.isArray(selectedUser?.roles) ? selectedUser.roles : [];
                  const isAssigned = selectedRoles.includes(r.role_code);
                  const permissionCount = rolePermissionCountByCode.get(String(r.role_code)) ?? 0;
                  return (
                    <div
                      key={r.role_id}
                      className={`flex items-center gap-3 px-3 py-2.5 border rounded-xl bg-white ${
                        isAssigned ? 'border-zinc-400 ring-1 ring-zinc-200 text-zinc-700' : 'border-zinc-200 text-zinc-660'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const updatedCodes = isAssigned
                            ? selectedRoles.filter((c: string) => c !== r.role_code)
                            : [...selectedRoles, r.role_code];
                          setSelectedUser({ ...selectedUser, roles: updatedCodes });
                        }}
                        className={`w-4 h-4 rounded-md border ${isAssigned ? 'border-primary-500 bg-primary-500' : 'border-zinc-300 bg-white'}`}
                        aria-label={`toggle-role-${r.role_id}`}
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-xs font-semibold font-mono tracking-[0.14em] uppercase">{r.role_code}</p>
                          <span className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] ${isAssigned ? 'border-zinc-300 bg-zinc-100 text-zinc-700' : 'border-zinc-200 bg-zinc-100 text-zinc-500'}`}>
                            {isAssigned ? 'assigned' : 'available'}
                          </span>
                          <span className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] ${isAssigned ? 'border-zinc-300 bg-zinc-100 text-zinc-700' : 'border-zinc-200 bg-zinc-100 text-zinc-500'}`}>
                            {permissionCount} perms
                          </span>
                        </div>
                        <p className="text-[9px] mt-0.5 text-zinc-500">{r.role_name}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-2 justify-end mt-2">
                <button
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 border border-zinc-200 text-xs font-medium uppercase tracking-[0.16em] transition-all rounded-full"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    const selectedRoles = Array.isArray(selectedUser?.roles) ? selectedUser.roles : [];
                    handleSaveUserRoles(selectedUser.user_id, selectedRoles);
                  }}
                  className="px-4 py-2 bg-primary-500 text-white rounded-full text-xs font-medium uppercase tracking-[0.16em] shadow transition-all flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  บันทึกสิทธิ์
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {permUser && (
        <UserPermissionMatrixModal
          user={permUser}
          actions={actions}
          modules={modules}
          resources={resources}
          api={api}
          onClose={() => setPermUser(null)}
        />
      )}
    </div>
  );
}
