import { SectionTitle } from '@/components';
﻿'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Grid, Save, Search } from 'lucide-react';
import { toast } from 'sonner';
import { rbacAPI } from '@/regionAPI/rbac/api';
interface MatrixTabProps {
  matrixSelectedRole: number | null;
  setMatrixSelectedRole: React.Dispatch<React.SetStateAction<number | null>>;
  roles: any[];
  matrixData: {
    actions: any[];
    resources: any[];
    modules?: any[];
    role_permissions: any[];
  };
  handleMatrixUpdate: () => void | Promise<void>;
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

const MatrixTab: React.FC<MatrixTabProps> = ({
  matrixSelectedRole,
  setMatrixSelectedRole,
  roles,
  matrixData,
  handleMatrixUpdate,
}) => {
  const [localGrants, setLocalGrants] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Record<number, boolean>>({});
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const pillClass = 'inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] shadow-sm';

  const safeRoles = useMemo(
    () => (Array.isArray(roles) ? roles.filter((item) => item && typeof item === 'object') : []),
    [roles]
  );

  const safeActions = useMemo(
    () => (Array.isArray(matrixData?.actions)
      ? matrixData.actions.filter((item) => item && typeof item === 'object')
      : []),
    [matrixData?.actions]
  );

  const safeResources = useMemo(
    () => (Array.isArray(matrixData?.resources)
      ? matrixData.resources.filter((item) => item && typeof item === 'object')
      : []),
    [matrixData?.resources]
  );

  const safeRolePermissions = useMemo(
    () => (Array.isArray(matrixData?.role_permissions)
      ? matrixData.role_permissions.filter((item) => item && typeof item === 'object')
      : []),
    [matrixData?.role_permissions]
  );

  const moduleNameById = useMemo(() => {
    const map = new Map<number, string>();
    const safeModules = Array.isArray(matrixData?.modules) ? matrixData.modules : [];
    safeModules.forEach((item: any) => {
      const id = Number(item?.module_id);
      const name = String(item?.module_name ?? '').trim();
      if (Number.isFinite(id) && name) {
        map.set(id, name);
      }
    });
    return map;
  }, [matrixData?.modules]);

  const actionColumns = useMemo(
    () => safeActions
      .map((action) => ({ action, actionId: Number(action.action_id) }))
      .filter((item) => Number.isFinite(item.actionId)),
    [safeActions]
  );

  const resourceTree: ResourceTree[] = useMemo(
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

  const baseGrants = useMemo(() => {
    if (!matrixSelectedRole) {
      return {} as Record<string, boolean>;
    }
    const base: Record<string, boolean> = {};
    safeRolePermissions.forEach((p: any) => {
      if (Number(p?.role_id) !== Number(matrixSelectedRole)) {
        return;
      }
      const key = `${Number(p.resource_id)}-${Number(p.action_id)}`;
      base[key] = true;
    });
    return base;
  }, [matrixSelectedRole, safeRolePermissions]);

  useEffect(() => {
    if (!matrixSelectedRole && safeRoles.length > 0) {
      const firstRoleId = Number(safeRoles[0]?.role_id);
      if (Number.isFinite(firstRoleId) && firstRoleId > 0) {
        setMatrixSelectedRole(firstRoleId);
      }
    }
  }, [matrixSelectedRole, safeRoles, setMatrixSelectedRole]);

  useEffect(() => {
    setLocalGrants(baseGrants);
  }, [baseGrants]);

  useEffect(() => {
    const initialExpanded: Record<number, boolean> = {};
    resourceTree.forEach((res) => {
      const hasChildren = (childrenByParent.get(res.resource_id) ?? []).length > 0;
      if (hasChildren) {
        initialExpanded[res.resource_id] = res.level < 1;
      }
    });
    setExpandedNodes(initialExpanded);
  }, [resourceTree, childrenByParent, matrixSelectedRole]);

  useEffect(() => {
    const initialModuleExpanded: Record<string, boolean> = {};
    resourceTree.forEach((res) => {
      const key = String(res.module_id ?? 'unassigned');
      initialModuleExpanded[key] = true;
    });
    setExpandedModules(initialModuleExpanded);
  }, [resourceTree, matrixSelectedRole]);

  const setMatrixCell = (resourceId: number, actionId: number, isActive: boolean) => {
    const key = `${resourceId}-${actionId}`;
    setLocalGrants((prev) => ({
      ...prev,
      [key]: isActive,
    }));
  };

  const resetMatrixDraft = () => {
    setLocalGrants(baseGrants);
  };

  const isGranted = (grants: Record<string, boolean>, resourceId: number, actionId: number) =>
    !!grants[`${resourceId}-${actionId}`];

  const applyRow = (resourceId: number, isActive: boolean) => {
    setLocalGrants((prev) => {
      const next = { ...prev };
      safeActions.forEach((action) => {
        const actionId = Number(action.action_id);
        if (!Number.isFinite(actionId)) {
          return;
        }
        next[`${resourceId}-${actionId}`] = isActive;
      });
      return next;
    });
  };

  const applyColumn = (actionId: number, isActive: boolean) => {
    setLocalGrants((prev) => {
      const next = { ...prev };
      visibleResources.forEach((res) => {
        next[`${res.resource_id}-${actionId}`] = isActive;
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

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const visibleResourceIds = useMemo(() => {
    if (!normalizedSearch) {
      return new Set(resourceTree.map((res) => res.resource_id));
    }

    const ids = new Set<number>();
    resourceTree.forEach((res) => {
      const hit =
        res.resource_name.toLowerCase().includes(normalizedSearch)
        || res.resource_code.toLowerCase().includes(normalizedSearch);
      if (!hit) {
        return;
      }
      ids.add(res.resource_id);
      let parentId = res.parent_resource_id;
      while (parentId != null) {
        const parentNum = Number(parentId);
        if (!Number.isFinite(parentNum) || ids.has(parentNum)) {
          break;
        }
        ids.add(parentNum);
        parentId = resourcesById.get(parentNum)?.parent_resource_id ?? null;
      }
    });

    return ids;
  }, [normalizedSearch, resourceTree, resourcesById]);

  const changedCount = useMemo(() => {
    let count = 0;

    resourceTree.forEach((res) => {
      actionColumns.forEach(({ actionId }) => {
        if (isGranted(localGrants, res.resource_id, actionId) !== isGranted(baseGrants, res.resource_id, actionId)) {
          count += 1;
        }
      });
    });

    return count;
  }, [resourceTree, actionColumns, baseGrants, localGrants]);

  const visibleResources = useMemo(
    () => resourceTree.filter((res) => visibleResourceIds.has(res.resource_id)),
    [resourceTree, visibleResourceIds]
  );

  const visibleResourceIdSet = useMemo(
    () => new Set(visibleResources.map((res) => res.resource_id)),
    [visibleResources]
  );

  const moduleGroups = useMemo(() => {
    const groups = new Map<string, { moduleName: string; roots: ResourceTree[] }>();

    visibleResources.forEach((res) => {
      const moduleKey = String(res.module_id ?? 'unassigned');
      const moduleName = res.module_name || moduleNameById.get(Number(res.module_id)) || 'UNASSIGNED MODULE';
      if (!groups.has(moduleKey)) {
        groups.set(moduleKey, { moduleName, roots: [] });
      }
    });

    const visibleSet = new Set(visibleResources.map((res) => res.resource_id));
    visibleResources.forEach((res) => {
      const moduleKey = String(res.module_id ?? 'unassigned');
      const parentId = res.parent_resource_id == null ? null : Number(res.parent_resource_id);
      const isRoot = parentId == null || !visibleSet.has(parentId);
      if (isRoot) {
        groups.get(moduleKey)?.roots.push(res);
      }
    });

    const entries = Array.from(groups.entries()).map(([moduleKey, value]) => ({
      moduleKey,
      moduleName: value.moduleName,
      roots: value.roots.sort((a, b) => {
        if (a.sort_order !== b.sort_order) {
          return a.sort_order - b.sort_order;
        }
        return a.resource_name.localeCompare(b.resource_name);
      }),
    }));

    entries.sort((a, b) => a.moduleName.localeCompare(b.moduleName));
    return entries;
  }, [visibleResources, moduleNameById]);

  const selectAllMatrixCells = () => {
    setLocalGrants((prev) => {
      const next = { ...prev };
      visibleResources.forEach((res) => {
        actionColumns.forEach(({ actionId }) => {
          next[`${res.resource_id}-${actionId}`] = true;
        });
      });
      return next;
    });
  };

  const clearAllMatrixCells = () => {
    setLocalGrants((prev) => {
      const next = { ...prev };
      visibleResources.forEach((res) => {
        actionColumns.forEach(({ actionId }) => {
          next[`${res.resource_id}-${actionId}`] = false;
        });
      });
      return next;
    });
  };

  const handleSaveMatrix = async () => {
    if (!matrixSelectedRole) {
      return;
    }

    if (changedCount === 0) {
      toast.info('ยังไม่มีการเปลี่ยนแปลง Matrix');
      return;
    }

    const grants = Object.entries(localGrants)
      .filter(([, isActive]) => !!isActive)
      .map(([key]) => {
        const [resource_id, action_id] = key.split('-').map(Number) as [number, number];
        return { resource_id, action_id };
      });

    setSaving(true);
    try {
      await rbacAPI.saveMatrix({
        role_id: matrixSelectedRole,
        grants,
      });
      toast.success('บันทึก Matrix สิทธิ์สำเร็จ');
      void Promise.resolve(handleMatrixUpdate());
    } catch {
      toast.error('บันทึก Matrix ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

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
        <td className="py-2.5 px-5 font-semibold">
          <div className="flex items-center justify-between gap-2" style={{ paddingLeft: `${res.level * 16}px` }}>
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => hasChildren && toggleNode(res.resource_id)}
                className={`w-4 h-4 border border-zinc-300 rounded-md flex items-center justify-center ${
                  hasChildren ? 'text-zinc-700' : 'text-transparent cursor-default'
                }`}
              >
                {hasChildren ? (
                  expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
                ) : (
                  <span className="w-1 h-1 bg-zinc-300 rounded-full" />
                )}
              </button>
              <span className={res.level === 0 ? 'text-zinc-950 font-semibold tracking-wide truncate' : 'text-zinc-600 font-medium truncate'}>
                {res.resource_name}
              </span>
              <span className={`${pillClass} border-primary-500 bg-primary-500 text-white font-mono shrink-0`}>
                {res.resource_code}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => applyRow(res.resource_id, true)}
                className="px-2 py-1 border border-zinc-200 rounded-full text-[9px] text-zinc-600"
              >
                all
              </button>
              <button
                type="button"
                onClick={() => applyRow(res.resource_id, false)}
                className="px-2 py-1 border border-zinc-200 rounded-full text-[9px] text-zinc-600"
              >
                none
              </button>
            </div>
          </div>
        </td>

        {actionColumns.map(({ action, actionId }) => {
          const key = `${res.resource_id}-${actionId}`;
          const isActive = !!localGrants[key];
          return (
            <td key={actionId} className="py-3 px-2 text-center select-none">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setMatrixCell(res.resource_id, actionId, e.target.checked)}
                className="w-4 h-4 cursor-pointer appearance-none border border-zinc-300 bg-white checked:bg-primary-500 checked:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                aria-label={`${res.resource_code}-${String(action.action_code ?? actionId)}`}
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
      <React.Fragment key={res.resource_id}>
        {row}
        {childNodes.map((child) => renderResourceRow(child))}
      </React.Fragment>
    );
  };

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
        <div>
          <SectionTitle className="text-sm font-semibold tracking-[0.12em] uppercase text-zinc-950">ตารางสิทธิ์ระบบสากล (Permission Matrix)</SectionTitle>
          <p className="mt-0.5 text-xs text-zinc-500">วิเคราะห์ความสัมพันธ์แบบสองมิติ (Resources/Modules vs Actions) โดยติ๊ก checkbox เพื่อกำหนดสิทธิ์</p>
        </div>
        
        {/* Select Active Role Selector */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] font-medium text-zinc-400 uppercase tracking-[0.12em]">บทบาท (Role):</label>
          <select
            value={matrixSelectedRole || ''}
            onChange={e => setMatrixSelectedRole(Number(e.target.value))}
            className="bg-white border border-zinc-300 rounded-full px-3 py-1.5 text-xs text-zinc-950 focus:border-slate-400 focus:outline-none font-normal uppercase tracking-[0.12em] shadow-sm"
          >
            {safeRoles.map((r) => {
              const roleId = Number(r.role_id);
              if (!Number.isFinite(roleId)) {
                return null;
              }
              return (
                <option key={roleId} value={roleId}>
                  {String(r.role_name ?? '')} ({String(r.role_code ?? '')})
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {matrixSelectedRole ? (
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative w-full md:max-w-sm">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ค้นหา resource name/code"
                className="w-full border border-zinc-300 rounded-full pl-8 pr-3 py-2 text-xs focus:border-slate-400 focus:outline-none shadow-sm"
              />
            </div>
            <div className={`${pillClass} border-slate-200 bg-white text-slate-700 md:ml-auto`}>
              เปลี่ยนแล้ว {changedCount} จุด
            </div>
          </div>

          <div className="flex-1 overflow-auto border border-zinc-200 rounded-md bg-white shadow-sm">
            <table className="w-full text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="border-b border-zinc-200 bg-slate-50 text-[10px] text-zinc-400 font-medium uppercase tracking-[0.12em] sticky top-0 z-10">
                  <th className="py-3 px-5 w-80 font-semibold">Resource / ฟังก์ชันการทำงานย่อย</th>
                  {actionColumns.map(({ action, actionId }) => {
                    return (
                      <th key={actionId} className="py-1.5 px-1.5 text-center w-24 font-mono font-semibold">
                        <div className="flex flex-col items-center gap-0.5">
                          <span>{String(action.action_code ?? '')}</span>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => applyColumn(actionId, true)}
                              className="px-1.5 py-0.5 border border-zinc-200 rounded-full text-[8px] text-zinc-600"
                            >
                              all
                            </button>
                            <button
                              type="button"
                              onClick={() => applyColumn(actionId, false)}
                              className="px-1.5 py-0.5 border border-zinc-200 rounded-full text-[8px] text-zinc-600"
                            >
                              none
                            </button>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 text-xs">
                {moduleGroups.map((group) => {
                  const isExpanded = expandedModules[group.moduleKey] ?? true;
                  return (
                    <React.Fragment key={group.moduleKey}>
                      <tr className="bg-zinc-100 border-y border-zinc-200">
                        <td colSpan={actionColumns.length + 1} className="py-2 px-4">
                          <button
                            type="button"
                            onClick={() => toggleModule(group.moduleKey)}
                            className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-700"
                          >
                            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                            <span>{group.moduleName}</span>
                            <span className="text-zinc-400">({group.roots.length})</span>
                          </button>
                        </td>
                      </tr>
                      {isExpanded && group.roots.map((rootRes) => renderResourceRow(rootRes))}
                    </React.Fragment>
                  );
                })}
                {visibleResources.length === 0 && (
                  <tr>
                    <td colSpan={actionColumns.length + 1} className="py-8 text-center text-xs text-zinc-400">
                      ไม่พบ resource ตามเงื่อนไขที่เลือก
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Floating Save Matrix Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={selectAllMatrixCells}
              className="px-4 py-2 border border-zinc-200 rounded-md text-zinc-650 text-xs font-medium uppercase tracking-[0.16em] transition-all"
            >
              เลือกทั้งหมด
            </button>
            <button
              onClick={clearAllMatrixCells}
              className="px-4 py-2 border border-zinc-200 rounded-md text-zinc-650 text-xs font-medium uppercase tracking-[0.16em] transition-all"
            >
              ยกเลิกทั้งหมด
            </button>
            <button
              onClick={resetMatrixDraft}
              className="px-4 py-2 border border-zinc-200 rounded-md text-zinc-650 text-xs font-medium uppercase tracking-[0.16em] transition-all"
            >
              ยกเลิกการแก้ไข
            </button>
            <button
              onClick={handleSaveMatrix}
              disabled={saving}
              className="px-5 py-2 bg-primary-500 disabled:opacity-60 text-white rounded-md text-xs font-medium uppercase tracking-[0.16em] shadow transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'กำลังบันทึก...' : 'บันทึก Matrix สิทธิ์'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-zinc-400">
          <Grid className="w-12 h-12 text-zinc-200 stroke-1 mb-3" />
          <p className="font-medium text-xs uppercase tracking-[0.16em]">ไม่พบบทบาทในฐานข้อมูล</p>
        </div>
      )}
    </div>
  );
};

export default MatrixTab;

