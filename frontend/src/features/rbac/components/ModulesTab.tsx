'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';

interface ModulesTabProps {
  modules: any[];
  newModule: {
    module_code: string;
    module_name: string;
    icon: string;
    sort_order: number;
    description: string;
    is_active: boolean;
  };
  setNewModule: React.Dispatch<React.SetStateAction<any>>;
  handleCreateModule: (e: React.FormEvent) => void;
  handleDeleteModule: (moduleId: number) => void;
}

export default function ModulesTab({
  modules,
  newModule,
  setNewModule,
  handleCreateModule,
  handleDeleteModule,
}: ModulesTabProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col gap-6"
    >
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-zinc-900">ระบบโมดูลงานหลัก (System Modules)</h2>
        <p className="text-xs text-zinc-500 mt-1">แบ่งโครงสร้างระดับบนสุดออกเป็นโมดูลต่าง ๆ เช่น ระบบงานขาย คลังสินค้า หรือความปลอดภัย</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Module Form */}
        <div className="border border-zinc-200 p-5 bg-zinc-50 flex flex-col gap-4">
          <h3 className="font-semibold text-xs tracking-wider uppercase text-zinc-900">เพิ่มโมดูลระบบใหม่</h3>
          <form onSubmit={handleCreateModule} className="flex flex-col gap-3.5">
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">Module Code (ตัวพิมพ์ใหญ่)</label>
              <input
                type="text"
                required
                value={newModule.module_code}
                onChange={e => setNewModule({ ...newModule, module_code: e.target.value.toUpperCase() })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="SALE"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ชื่อโมดูล</label>
              <input
                type="text"
                required
                value={newModule.module_name}
                onChange={e => setNewModule({ ...newModule, module_name: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="ระบบงานขาย"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ไอคอน (Lucide Icon name)</label>
              <input
                type="text"
                value={newModule.icon || ''}
                onChange={e => setNewModule({ ...newModule, icon: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="shopping-cart"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ลำดับการเรียงลำดับ (Sort Order)</label>
              <input
                type="number"
                value={newModule.sort_order}
                onChange={e => setNewModule({ ...newModule, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">คำอธิบาย</label>
              <textarea
                value={newModule.description || ''}
                onChange={e => setNewModule({ ...newModule, description: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none h-16 resize-none"
                placeholder="รายละเอียดของโมดูลระบบนี้..."
              />
            </div>
            <button
              type="submit"
              className="w-full bg-zinc-950 hover:bg-zinc-900 text-white rounded-none py-2 text-xs font-medium uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              เพิ่มโมดูล
            </button>
          </form>
        </div>

        {/* Modules Table */}
        <div className="lg:col-span-2 border border-zinc-200 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 text-[10px] text-zinc-400 font-medium uppercase tracking-widest bg-zinc-50">
                <th className="py-3 px-4">Module Code</th>
                <th className="py-3 px-4">ชื่อโมดูล</th>
                <th className="py-3 px-4">ไอคอน</th>
                <th className="py-3 px-4">ลำดับ</th>
                <th className="py-3 px-4 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {modules.map(m => (
                <tr key={m.module_id} className="hover:bg-zinc-50 transition-colors">
                  <td className="py-4 px-4 font-mono font-medium text-zinc-900">{m.module_code}</td>
                  <td className="py-4 px-4 font-semibold text-zinc-700">{m.module_name}</td>
                  <td className="py-4 px-4 font-mono text-[11px] text-zinc-500">{m.icon || '-'}</td>
                  <td className="py-4 px-4 font-medium text-zinc-650">{m.sort_order}</td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleDeleteModule(m.module_id)}
                      className="text-zinc-400 hover:text-red-650 p-1 transition-all mr-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {modules.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-400 text-xs font-medium uppercase tracking-wider">
                    ไม่มีข้อมูลโมดูลระบบงานหลัก
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
