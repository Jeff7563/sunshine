'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, Package } from 'lucide-react';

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
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col gap-6"
    >
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-zinc-900">โครงสร้างและโมดูลระบบงาน (Resources)</h2>
        <p className="text-xs text-zinc-500 mt-1">โครงสร้างของระบบกำหนดเป็นลำดับชั้นแบบต้นไม้ (Tree Hierarchy) เพื่อควบคุมการแสดงผลของ Navbar</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create/Edit Resource Form */}
        <div className="border border-zinc-200 p-5 bg-zinc-50 flex flex-col gap-4">
          <h3 className="font-semibold text-xs tracking-wider uppercase text-zinc-900">เพิ่ม / แก้ไขโครงสร้าง</h3>
          <form onSubmit={handleCreateResource} className="flex flex-col gap-3.5">
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">สังกัดโมดูลระบบงานหลัก (Module) *</label>
              <select
                required
                value={newResource.module_id || ''}
                onChange={e => setNewResource({ ...newResource, module_id: Number(e.target.value) })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
              >
                <option value="">-- เลือกโมดูล --</option>
                {modules.map(m => (
                  <option key={m.module_id} value={m.module_id}>{m.module_name} ({m.module_code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ภายใต่โครงสร้างหลัก (Parent)</label>
              <select
                value={newResource.parent_resource_id || ''}
                onChange={e => setNewResource({ ...newResource, parent_resource_id: e.target.value ? Number(e.target.value) : null })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
              >
                <option value="">-- เป็นโครงสร้างหลักสูงสุด (Root) --</option>
                {resources.map(r => (
                  <option key={r.resource_id} value={r.resource_id}>{r.resource_name} ({r.resource_code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">Resource Code (e.g. SALE_CASH)</label>
              <input
                type="text"
                required
                value={newResource.resource_code}
                onChange={e => setNewResource({ ...newResource, resource_code: e.target.value.toUpperCase() })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="SALE_CASH"
              />
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ชื่อภาษาไทย</label>
              <input
                type="text"
                required
                value={newResource.resource_name}
                onChange={e => setNewResource({ ...newResource, resource_name: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="ขายสด"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ประเภท (Type)</label>
                <select
                  value={newResource.resource_type}
                  onChange={e => setNewResource({ ...newResource, resource_type: e.target.value })}
                  className="w-full bg-white border border-zinc-200 rounded-none px-2 py-2 text-xs focus:border-zinc-950 focus:outline-none"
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
                <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ลำดับแสดงผล</label>
                <input
                  type="number"
                  value={newResource.sort_order}
                  onChange={e => setNewResource({ ...newResource, sort_order: Number(e.target.value) })}
                  className="w-full bg-white border border-zinc-200 rounded-none px-2 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">Route Path URL</label>
              <input
                type="text"
                value={newResource.route_path}
                onChange={e => setNewResource({ ...newResource, route_path: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="/sales/cash"
              />
            </div>

            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">Lucide Icon Tag</label>
              <input
                type="text"
                value={newResource.icon}
                onChange={e => setNewResource({ ...newResource, icon: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="shopping-cart"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-zinc-950 hover:bg-zinc-900 text-white rounded-none py-2 text-xs font-medium uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 mt-1"
            >
              <Plus className="w-4 h-4" />
              บันทึกโครงสร้าง
            </button>
          </form>
        </div>

        {/* Resource Tree Structure Render */}
        <div className="lg:col-span-2 border border-zinc-200 p-5 bg-white flex flex-col gap-4">
          <h3 className="font-semibold text-xs tracking-wider uppercase text-zinc-900">โครงสร้างต้นไม้แบ่งตามโมดูล (Hierarchical Tree)</h3>
          
          <div className="flex flex-col gap-5 overflow-y-auto max-h-[440px] pr-2">
            {modules.map((module: any) => {
              const moduleResources = resourceTree.filter(node => node.module_id === module.module_id);
              return (
                <div key={module.module_id} className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-950 text-white text-[10px] font-semibold uppercase tracking-widest">
                    <Package className="w-3.5 h-3.5" />
                    <span>{module.module_name} ({module.module_code})</span>
                  </div>
                  
                  <div className="flex flex-col gap-1.5 pl-2">
                    {moduleResources.map(node => (
                      <div 
                        key={node.resource_id} 
                        className="flex items-center justify-between py-2.5 px-4 bg-zinc-50 border border-zinc-200 hover:border-zinc-400 transition-colors"
                        style={{ marginLeft: `${node.level * 16}px` }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 bg-zinc-950 rounded-full" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-xs text-zinc-900">{node.resource_name}</span>
                              <span className="text-[9px] font-mono text-zinc-500 font-medium bg-white border border-zinc-200 px-1 py-0.5">{node.resource_code}</span>
                              <span className="text-[8px] font-medium text-zinc-400 px-1 border border-zinc-200 uppercase">{node.resource_type}</span>
                            </div>
                            {node.route_path && <span className="text-[9px] text-zinc-450 font-mono block mt-0.5">{node.route_path}</span>}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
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
                            className="p-1.5 text-zinc-400 hover:text-zinc-950 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteResource(node.resource_id)}
                            className="p-1.5 text-zinc-400 hover:text-red-650 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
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
    </motion.div>
  );
}
