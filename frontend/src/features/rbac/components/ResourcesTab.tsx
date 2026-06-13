import { SectionTitle } from '@/components';
'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Edit3, Package, ChevronRight, ChevronDown } from 'lucide-react';

interface ResourcesTabProps {
  modules: any[];
  resources: any[];
  resourceTree: any[];
  newResource: {
    module_id: number;
    resource_code: string;
    resource_name: string;
    parent_resource_id: number | null;
    resource_type: string;
    route_path: string;
    icon: string;
    sort_order: number;
    description: string;
  };
  setNewResource: React.Dispatch<React.SetStateAction<any>>;
  handleCreateResource: (e: React.FormEvent) => void;
  handleDeleteResource: (resourceId: number) => void;
}

export default function ResourcesTab({
  modules,
  resources,
  resourceTree,
  newResource,
  setNewResource,
  handleCreateResource,
  handleDeleteResource,
}: ResourcesTabProps) {
  const [expandedNodes, setExpandedNodes] = useState<Record<number, boolean>>({});
  const pillClass = 'inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] shadow-sm';

  const childrenByParent = useMemo(() => {
    const map = new Map<number | null, any[]>();
    resourceTree.forEach((node: any) => {
      const parentRaw = node?.parent_resource_id;
      const parentId = parentRaw == null ? null : Number(parentRaw);
      const key = Number.isFinite(parentId as number) ? (parentId as number) : null;
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(node);
    });

    for (const list of map.values()) {
      list.sort((a, b) => {
        const sa = Number(a?.sort_order ?? 0);
        const sb = Number(b?.sort_order ?? 0);
        if (sa !== sb) {
          return sa - sb;
        }
        return String(a?.resource_name ?? '').localeCompare(String(b?.resource_name ?? ''));
      });
    }

    return map;
  }, [resourceTree]);

  const toggleExpanded = (resourceId: number) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [resourceId]: !prev[resourceId],
    }));
  };

  const renderNode = (node: any, depth: number) => {
    const nodeId = Number(node?.resource_id);
    const childNodes = childrenByParent.get(nodeId) ?? [];
    const hasChildren = childNodes.length > 0;
    const isExpanded = expandedNodes[nodeId] ?? true;

    return (
      <div key={nodeId} className="flex flex-col gap-1.5">
        <div
                        className="flex items-center justify-between py-2.5 px-4 bg-white border border-zinc-200 rounded-md transition-colors shadow-sm"
          style={{ marginLeft: `${depth * 16}px` }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => hasChildren && toggleExpanded(nodeId)}
              className={`w-5 h-5 border border-zinc-300 flex items-center justify-center ${
                hasChildren ? 'text-zinc-700' : 'text-transparent cursor-default'
              }`}
              aria-label={hasChildren ? (isExpanded ? 'collapse node' : 'expand node') : 'leaf node'}
            >
              {hasChildren ? (
                isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />
              ) : (
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full" />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-xs text-zinc-900 truncate">{node.resource_name}</span>
                <span className={`${pillClass} border-primary-500 bg-primary-500 text-white font-mono`}>
                  {node.resource_code}
                </span>
                <span className={`${pillClass} border-slate-200 bg-slate-100 text-slate-700`}>
                  {node.resource_type}
                </span>
              </div>
              {node.route_path && (
                <span className="text-[9px] text-zinc-500 font-mono block mt-0.5 truncate">{node.route_path}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => {
                setNewResource({
                  module_id: node.module_id,
                  resource_code: node.resource_code,
                  resource_name: node.resource_name,
                  parent_resource_id: node.parent_resource_id,
                  resource_type: node.resource_type || 'PAGE',
                  route_path: node.route_path || '',
                  icon: node.icon || '',
                  sort_order: node.sort_order || 0,
                  description: node.description || '',
                });
              }}
                            className="p-2 text-zinc-400 rounded-full transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleDeleteResource(node.resource_id)}
              className="p-2 text-zinc-400 rounded-full transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="flex flex-col gap-1.5">
            {childNodes.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
        <div>
          <SectionTitle className="text-sm font-semibold tracking-[0.18em] uppercase text-zinc-950">โครงสร้างและโมดูลระบบงาน (Resources)</SectionTitle>
          <p className="mt-1 text-xs text-zinc-500">โครงสร้างของระบบกำหนดเป็นลำดับชั้นแบบต้นไม้ (Tree Hierarchy) เพื่อควบคุมการแสดงผลของ Navbar</p>
        </div>
        <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>
          {resourceTree.length} resources
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Create/Edit Resource Form */}
        <div className="rounded-xl border border-slate-200 p-4 bg-white shadow-sm flex flex-col gap-3.5">
          <SectionTitle as="h3" className="font-semibold text-xs tracking-[0.18em] uppercase text-zinc-950">เพิ่ม / แก้ไขโครงสร้าง</SectionTitle>
          <form onSubmit={handleCreateResource} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">สังกัดโมดูลระบบงานหลัก (Module) *</label>
              <select
                required
                value={newResource.module_id || ''}
                onChange={e => setNewResource({ ...newResource, module_id: Number(e.target.value) })}
                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none"
              >
                <option value="">-- เลือกโมดูล --</option>
                {modules.map(m => (
                  <option key={m.module_id} value={m.module_id}>{m.module_name} ({m.module_code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">ภายใต่โครงสร้างหลัก (Parent)</label>
              <select
                value={newResource.parent_resource_id || ''}
                onChange={e => setNewResource({ ...newResource, parent_resource_id: e.target.value ? Number(e.target.value) : null })}
                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none"
              >
                <option value="">-- เป็นโครงสร้างหลักสูงสุด (Root) --</option>
                {resources.map(r => (
                  <option key={r.resource_id} value={r.resource_id}>{r.resource_name} ({r.resource_code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">Resource Code (e.g. SALE_CASH)</label>
              <input
                type="text"
                required
                value={newResource.resource_code}
                onChange={e => setNewResource({ ...newResource, resource_code: e.target.value.toUpperCase() })}
                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="SALE_CASH"
              />
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">ชื่อภาษาไทย</label>
              <input
                type="text"
                required
                value={newResource.resource_name}
                onChange={e => setNewResource({ ...newResource, resource_name: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="ขายสด"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">ประเภท (Type)</label>
                <select
                  value={newResource.resource_type}
                  onChange={e => setNewResource({ ...newResource, resource_type: e.target.value })}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-2 py-2 text-xs focus:border-slate-400 focus:outline-none"
                >
                  <option value="MODULE">MODULE</option>
                  <option value="MENU">MENU</option>
                  <option value="PAGE">PAGE</option>
                  <option value="API">API</option>
                  <option value="BUTTON">BUTTON</option>
                  <option value="REPORT">REPORT</option>
                </select>
              </div>
              <div>
                <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">ลำดับแสดงผล</label>
                <input
                  type="number"
                  value={newResource.sort_order}
                  onChange={e => setNewResource({ ...newResource, sort_order: Number(e.target.value) })}
                  className="w-full bg-white border border-zinc-200 rounded-xl px-2 py-2 text-xs focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">Route Path URL</label>
              <input
                type="text"
                value={newResource.route_path}
                onChange={e => setNewResource({ ...newResource, route_path: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="/sales/cash"
              />
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">Lucide Icon Tag</label>
              <input
                type="text"
                value={newResource.icon}
                onChange={e => setNewResource({ ...newResource, icon: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="shopping-cart"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary-500 text-white rounded-full py-2 text-xs font-medium uppercase tracking-[0.16em] transition-all flex items-center justify-center gap-1.5 mt-1 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              บันทึกโครงสร้าง
            </button>
          </form>
        </div>

        {/* Resource Tree Structure Render */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 p-4 bg-white flex flex-col gap-3.5 shadow-sm">
          <SectionTitle as="h3" className="font-semibold text-xs tracking-[0.18em] uppercase text-zinc-950">โครงสร้างต้นไม้แบ่งตามโมดูล (Hierarchical Tree)</SectionTitle>
          
          <div className="flex flex-col gap-5 overflow-y-auto max-h-[440px] pr-2">
            {modules.map((module: any) => {
              const moduleResources = resourceTree.filter((node) => node.module_id === module.module_id);
              const moduleNodeIds = new Set(moduleResources.map((node) => Number(node.resource_id)));
              const rootNodes = moduleResources.filter((node) => {
                const parentId = node.parent_resource_id == null ? null : Number(node.parent_resource_id);
                return parentId == null || !moduleNodeIds.has(parentId);
              });

              return (
                <div key={module.module_id} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-primary-500 text-white text-[10px] font-semibold uppercase tracking-widest rounded-xl">
                    <Package className="w-3.5 h-3.5" />
                    <span>{module.module_name} ({module.module_code})</span>
                  </div>
                  
                  <div className="flex flex-col gap-1.5 pl-2">
                    {rootNodes.map((node) => renderNode(node, 0))}
                    {moduleResources.length === 0 && (
                      <p className="text-[10px] text-zinc-400 italic py-2 pl-4">ไม่มีโครงสร้างข้อมูลในโมดูลนี้</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
