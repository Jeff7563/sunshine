'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Grid, Save, Search, RefreshCw, XCircle, CheckSquare } from 'lucide-react';
import { toast } from 'sonner';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { auditLogger } from "@/features/parameters/shared/utils/auditLogger";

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

const TREE_INDENT_CLASS: Record<number, string> = {
  0: 'pl-0',
  1: 'pl-6',
  2: 'pl-12',
  3: 'pl-[4.5rem]',
  4: 'pl-24',
  5: 'pl-[7.5rem]',
  6: 'pl-36',
};
const treeIndentClass = (level: number) => TREE_INDENT_CLASS[Math.min(level, 6)] ?? 'pl-36';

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
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_MATRIX', String(matrixSelectedRole), `บันทึก Matrix สิทธิ์ของ Role ID: ${matrixSelectedRole} (มีการเปลี่ยนแปลง ${changedCount} จุด)`, []);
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
      <tr key={res.resource_id} className="transition-colors hover:bg-slate-50/50">
        <td className="py-1.5 px-3 font-semibold">
          <div className={`flex items-center justify-between gap-2 ${treeIndentClass(res.level)}`}>
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => hasChildren && toggleNode(res.resource_id)}
                className={`w-5 h-5 flex items-center justify-center transition-colors ${
                  hasChildren ? 'text-slate-600 hover:text-primary-600 hover:bg-primary-50 rounded-md' : 'text-transparent cursor-default'
                }`}
              >
                {hasChildren ? (
                  expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
                ) : (
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full" />
                )}
              </button>
              <span className={res.level === 0 ? 'text-slate-800 font-bold tracking-wide truncate text-sm' : 'text-slate-600 font-medium truncate text-[13px]'}>
                {res.resource_name}
              </span>
              <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-slate-500 font-mono shrink-0 border border-slate-200">
                {res.resource_code}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => applyRow(res.resource_id, true)}
                className="px-2 py-0.5 border border-slate-200 bg-white hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 rounded text-[9px] font-bold text-slate-500 uppercase tracking-widest transition-all"
                title="Select All Actions"
              >
                All
              </button>
              <button
                type="button"
                onClick={() => applyRow(res.resource_id, false)}
                className="px-2 py-0.5 border border-slate-200 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded text-[9px] font-bold text-slate-500 uppercase tracking-widest transition-all"
                title="Clear All Actions"
              >
                None
              </button>
            </div>
          </div>
        </td>

        {actionColumns.map(({ action, actionId }) => {
          const key = `${res.resource_id}-${actionId}`;
          const isActive = !!localGrants[key];
          return (
            <td key={actionId} className="py-1.5 px-1.5 text-center select-none border-l border-slate-100">
              <label className="flex items-center justify-center cursor-pointer p-1">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setMatrixCell(res.resource_id, actionId, e.target.checked)}
                  className="w-4 h-4 cursor-pointer appearance-none border border-slate-300 rounded bg-white checked:bg-primary-500 checked:border-primary-500 hover:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 transition-all"
                  aria-label={`${res.resource_code}-${String(action.action_code ?? actionId)}`}
                />
              </label>
            </td>
          );
        })}
      </tr>
    );

    if (!hasChildren || !expanded) {
      return <React.Fragment key={res.resource_id}>{React.cloneElement(row as React.ReactElement, { className: `${row.props.className} group` })}</React.Fragment>;
    }

    return (
      <React.Fragment key={res.resource_id}>
        {React.cloneElement(row as React.ReactElement, { className: `${row.props.className} group` })}
        {childNodes.map((child) => renderResourceRow(child))}
      </React.Fragment>
    );
  };

  return (
    <div className="flex-1 flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <Grid className="w-4 h-4 text-primary-500 shrink-0" />
        <select
          value={matrixSelectedRole || ''}
          onChange={e => setMatrixSelectedRole(Number(e.target.value))}
          aria-label="เลือก Role"
          className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-primary-400 outline-none"
        >
          {safeRoles.map((r) => {
            const roleId = Number(r.role_id);
            if (!Number.isFinite(roleId)) return null;
            return <option key={roleId} value={roleId}>{String(r.role_code ?? '')} — {String(r.role_name ?? '')}</option>;
          })}
        </select>
        <div className="flex-1" />
        <div className="relative">
          <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search..."
            className="pl-7 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs w-44 focus:border-primary-400 outline-none"
          />
        </div>
        {changedCount > 0 && (
          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg">
            {changedCount} unsaved
          </span>
        )}
      </div>

      {matrixSelectedRole ? (
        <div className="flex-1 flex flex-col gap-2 min-h-0">

          {/* Matrix Table — desktop */}
          <div className="hidden md:flex flex-1 overflow-auto rounded-xl border border-slate-200 bg-white min-h-0">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead className="sticky top-0 z-20 bg-slate-50 border-b border-slate-200">
                <tr className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-2 px-3 min-w-[220px]">Resource & Hierarchy</th>
                  {actionColumns.map(({ action, actionId }) => (
                    <th key={actionId} className="py-1.5 px-1.5 text-center min-w-[70px] border-l border-slate-100">
                      <div className="flex flex-col items-center gap-0.5 group">
                        <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[9px] tracking-wide">{String(action.action_code ?? '')}</span>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button type="button" onClick={() => applyColumn(actionId, true)} className="px-1 py-0.5 border border-slate-200 bg-white hover:bg-emerald-50 hover:text-emerald-600 rounded text-[7px] font-bold transition-colors">ALL</button>
                          <button type="button" onClick={() => applyColumn(actionId, false)} className="px-1 py-0.5 border border-slate-200 bg-white hover:bg-red-50 hover:text-red-600 rounded text-[7px] font-bold transition-colors">NONE</button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {moduleGroups.map((group) => {
                  const isExpanded = expandedModules[group.moduleKey] ?? true;
                  return (
                    <React.Fragment key={group.moduleKey}>
                      <tr className="bg-zinc-100 border-y border-zinc-200">
                        <td colSpan={actionColumns.length + 1} className="py-1.5 px-4">
                          <button type="button" onClick={() => toggleModule(group.moduleKey)}
                            className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-700">
                            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                            {group.moduleName}
                            <span className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-1.5 py-0.5 text-[8px] text-zinc-500">{group.roots.length}</span>
                          </button>
                        </td>
                      </tr>
                      {isExpanded && group.roots.map((rootRes) => renderResourceRow(rootRes))}
                    </React.Fragment>
                  );
                })}
                {visibleResources.length === 0 && (
                  <tr>
                    <td colSpan={actionColumns.length + 1} className="py-16 text-center">
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <Search className="w-8 h-8 mb-3 opacity-50" />
                        <span className="text-xs font-bold uppercase tracking-widest">ไม่พบข้อมูลที่ค้นหา</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Matrix Cards — mobile */}
          <div className="md:hidden flex-1 overflow-auto space-y-3 pb-2">
            {moduleGroups.map((group) => {
              const isExpanded = expandedModules[group.moduleKey] ?? true;
              const allResInGroup = group.roots.flatMap(function flat(r: ResourceTree): ResourceTree[] {
                return [r, ...(childrenByParent.get(r.resource_id) ?? []).flatMap(flat)];
              }).filter(r => visibleResourceIdSet.has(r.resource_id));
              return (
                <div key={group.moduleKey} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  <button type="button" onClick={() => toggleModule(group.moduleKey)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-zinc-50 border-b border-zinc-200">
                    <div className="flex items-center gap-2">
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-zinc-500" /> : <ChevronRight className="w-4 h-4 text-zinc-500" />}
                      <span className="text-xs font-black uppercase tracking-wider text-zinc-700">{group.moduleName}</span>
                      <span className="text-[9px] font-bold bg-white border border-zinc-200 text-zinc-500 rounded-full px-1.5 py-0.5">{allResInGroup.length}</span>
                    </div>
                    <span className="text-[9px] text-zinc-400 font-medium">{actionColumns.length} actions</span>
                  </button>

                  {isExpanded && (
                    <div className="divide-y divide-slate-100">
                      {allResInGroup.map((res) => {
                        const grantedCount = actionColumns.filter(({ actionId }) => !!localGrants[`${res.resource_id}-${actionId}`]).length;
                        return (
                          <div key={res.resource_id} className="px-4 py-3">
                            <div className="flex items-center justify-between mb-2.5">
                              <div className="flex items-center gap-2 min-w-0">
                                {res.level > 0 && <span className="w-3 h-px bg-slate-200 shrink-0" style={{ marginLeft: `${(res.level - 1) * 12}px` }} />}
                                <span className={`text-xs font-bold truncate ${res.level === 0 ? 'text-slate-800' : 'text-slate-600'}`}>{res.resource_name}</span>
                                <span className="font-mono text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded shrink-0">{res.resource_code}</span>
                              </div>
                              <span className={`text-[9px] font-bold shrink-0 ml-2 ${grantedCount > 0 ? 'text-primary-600' : 'text-slate-300'}`}>
                                {grantedCount}/{actionColumns.length}
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              {actionColumns.map(({ action, actionId }) => {
                                const key = `${res.resource_id}-${actionId}`;
                                const isActive = !!localGrants[key];
                                return (
                                  <label key={actionId}
                                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl cursor-pointer border transition-all select-none ${
                                      isActive ? 'bg-primary-500 border-primary-500' : 'bg-slate-50 border-slate-200 active:bg-slate-100'
                                    }`}>
                                    <input type="checkbox" checked={isActive}
                                      onChange={(e) => setMatrixCell(res.resource_id, actionId, e.target.checked)}
                                      className="sr-only" />
                                    <span className={`flex-shrink-0 w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${isActive ? 'bg-white border-white' : 'border-slate-300 bg-white'}`}>
                                      {isActive && <svg className="w-2.5 h-2.5 text-primary-500" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" /></svg>}
                                    </span>
                                    <span className={`text-[10px] font-bold truncate ${isActive ? 'text-white' : 'text-slate-500'}`}>{String(action.action_code ?? '')}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            {visibleResources.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <Search className="w-8 h-8 mb-3 opacity-50" />
                <span className="text-xs font-bold uppercase tracking-widest">ไม่พบข้อมูลที่ค้นหา</span>
              </div>
            )}
          </div>

          {/* Save buttons */}
          <div className="flex flex-wrap justify-end gap-2">
            <button onClick={selectAllMatrixCells} className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-600 text-[10px] font-bold uppercase tracking-wide transition-all flex items-center gap-1.5">
              <CheckSquare className="w-3 h-3" /> Select All
            </button>
            <button onClick={clearAllMatrixCells} className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-600 text-[10px] font-bold uppercase tracking-wide transition-all flex items-center gap-1.5">
              <XCircle className="w-3 h-3" /> Clear All
            </button>
            <button onClick={resetMatrixDraft} className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg text-slate-600 text-[10px] font-bold uppercase tracking-wide transition-all flex items-center gap-1.5">
              <RefreshCw className="w-3 h-3" /> Discard
            </button>
            <button
              onClick={handleSaveMatrix}
              disabled={saving || changedCount === 0}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${changedCount > 0 ? 'bg-primary-500 hover:bg-primary-600 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
            >
              <Save className="w-3 h-3" />
              {saving ? 'Saving...' : 'Save Matrix'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Grid className="w-10 h-10 text-slate-300 mb-3 opacity-50" />
          <p className="font-bold text-sm">Please select a role</p>
        </div>
      )}
    </div>
  );
};

export default MatrixTab;
