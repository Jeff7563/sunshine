import { SectionTitle } from '@/components';
'use client';

import React from 'react';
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
  const pillClass = 'inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] shadow-sm';
  const iconOptions = [
    'layout-dashboard',
    'shield',
    'users',
    'user-cog',
    'settings',
    'database',
    'briefcase',
    'building-2',
    'file-text',
    'file-check',
    'wallet',
    'badge-dollar-sign',
    'shopping-cart',
    'package',
    'boxes',
    'truck',
    'wrench',
    'clipboard-list',
    'bar-chart-3',
    'line-chart',
    'cog',
    'key-round',
    'lock',
    'menu',
  ];

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
        <div>
          <SectionTitle className="text-sm font-semibold tracking-[0.18em] uppercase text-zinc-950">ระบบโมดูลงานหลัก (System Modules)</SectionTitle>
          <p className="mt-1 text-xs text-zinc-500">แบ่งโครงสร้างระดับบนสุดออกเป็นโมดูลต่าง ๆ เช่น ระบบงานขาย คลังสินค้า หรือความปลอดภัย</p>
        </div>
        <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>
          {modules.length} modules
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 p-4 bg-white shadow-sm flex flex-col gap-3.5">
          <SectionTitle as="h3" className="font-semibold text-xs tracking-[0.18em] uppercase text-zinc-950">เพิ่มโมดูลระบบใหม่</SectionTitle>
          <form onSubmit={handleCreateModule} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">Module Code (ตัวพิมพ์ใหญ่)</label>
              <input
                type="text"
                required
                value={newModule.module_code}
                onChange={e => setNewModule({ ...newModule, module_code: e.target.value.toUpperCase() })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="SALE"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">ชื่อโมดูล</label>
              <input
                type="text"
                required
                value={newModule.module_name}
                onChange={e => setNewModule({ ...newModule, module_name: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="ระบบงานขาย"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">ไอคอน (Lucide Icon name)</label>
              <input
                type="text"
                value={newModule.icon || ''}
                onChange={e => setNewModule({ ...newModule, icon: e.target.value })}
                list="rbac-module-icon-options"
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="เลือกหรือพิมพ์ เช่น shopping-cart"
              />
              <datalist id="rbac-module-icon-options">
                {iconOptions.map((iconName) => (
                  <option key={iconName} value={iconName} />
                ))}
              </datalist>
              <p className="mt-1 text-[10px] text-zinc-400">เลือกจากรายการได้ หรือพิมพ์ชื่อ Lucide icon เอง</p>
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">ลำดับการเรียงลำดับ (Sort Order)</label>
              <input
                type="number"
                value={newModule.sort_order}
                onChange={e => setNewModule({ ...newModule, sort_order: parseInt(e.target.value) || 0 })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">คำอธิบาย</label>
              <textarea
                value={newModule.description || ''}
                onChange={e => setNewModule({ ...newModule, description: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:border-slate-400 focus:outline-none h-16 resize-none"
                placeholder="รายละเอียดของโมดูลระบบนี้..."
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary-500 text-white rounded-lg py-2 text-xs font-medium uppercase tracking-[0.16em] transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              เพิ่มโมดูล
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 rounded-md border border-slate-200 overflow-x-auto bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] text-slate-500 font-medium uppercase tracking-[0.18em] bg-slate-50">
                <th className="py-3 px-4">Module Code</th>
                <th className="py-3 px-4">ชื่อโมดูล</th>
                <th className="py-3 px-4">ไอคอน</th>
                <th className="py-3 px-4">ลำดับ</th>
                <th className="py-3 px-4 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {modules.map(m => (
                <tr key={m.module_id} className="transition-colors">
                  <td className="py-4 px-4 font-mono font-medium text-zinc-900">
                    <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>{m.module_code}</span>
                  </td>
                  <td className="py-4 px-4 font-semibold text-zinc-700">{m.module_name}</td>
                  <td className="py-4 px-4 font-mono text-[11px] text-zinc-500">{m.icon || '-'}</td>
                  <td className="py-4 px-4 font-medium text-zinc-650">{m.sort_order}</td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleDeleteModule(m.module_id)}
                      className="text-zinc-400 p-2 rounded-full transition-all mr-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {modules.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-400 text-xs font-medium uppercase tracking-[0.16em]">
                    ไม่มีข้อมูลโมดูลระบบงานหลัก
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
