import { SectionTitle } from '@/components';
'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

interface ActionsTabProps {
  actions: any[];
  newAction: { action_code: string; action_name: string; description: string };
  setNewAction: React.Dispatch<React.SetStateAction<any>>;
  handleCreateAction: (e: React.FormEvent) => void;
  handleDeleteAction: (actionId: number) => void;
}

export default function ActionsTab({
  actions,
  newAction,
  setNewAction,
  handleCreateAction,
  handleDeleteAction,
}: ActionsTabProps) {
  const pillClass = 'inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] shadow-sm';

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
        <div>
          <SectionTitle className="text-sm font-semibold tracking-[0.18em] uppercase text-zinc-950">คำสั่งการกระทำของระบบ (Actions)</SectionTitle>
          <p className="mt-1 text-xs text-zinc-500">คีย์คำสั่งย่อยระดับการกระทำ เช่น READ, CREATE, UPDATE, DELETE หรือคำสั่งพิเศษเฉพาะทาง</p>
        </div>
        <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>
          {actions.length} actions
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Create Action Form */}
        <div className="rounded-xl border border-slate-200 p-4 bg-white shadow-sm flex flex-col gap-3.5">
          <SectionTitle as="h3" className="font-semibold text-xs tracking-[0.18em] uppercase text-zinc-950">เพิ่มคำสั่ง Action ใหม่</SectionTitle>
          <form onSubmit={handleCreateAction} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">รหัสคำสั่ง (ตัวพิมพ์ใหญ่)</label>
              <input
                type="text"
                required
                value={newAction.action_code}
                onChange={e => setNewAction({ ...newAction, action_code: e.target.value.toUpperCase() })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="APPROVE"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">ชื่อภาษาไทย</label>
              <input
                type="text"
                required
                value={newAction.action_name}
                onChange={e => setNewAction({ ...newAction, action_name: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="อนุมัติเอกสาร"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.16em]">รายละเอียด</label>
              <textarea
                value={newAction.description}
                onChange={e => setNewAction({ ...newAction, description: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs focus:border-slate-400 focus:outline-none h-20 resize-none"
                placeholder="คำอธิบายสิทธิ์การกระทำนี้..."
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary-500 text-white rounded-lg py-2 text-xs font-medium uppercase tracking-[0.16em] transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              เพิ่ม Action
            </button>
          </form>
        </div>

        {/* Actions Table */}
        <div className="lg:col-span-2 rounded-md border border-slate-200 overflow-x-auto bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] text-slate-500 font-medium uppercase tracking-[0.18em] bg-slate-50">
                <th className="py-3 px-4">Action Code</th>
                <th className="py-3 px-4">ชื่อภาษาไทย</th>
                <th className="py-3 px-4">คำอธิบายเพิ่มเติม</th>
                <th className="py-3 px-4 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {actions.map(act => (
                <tr key={act.action_id} className="transition-colors">
                  <td className="py-4 px-4 font-mono font-medium text-zinc-900">
                    <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>{act.action_code}</span>
                  </td>
                  <td className="py-4 px-4 font-semibold text-zinc-800">{act.action_name}</td>
                  <td className="py-4 px-4 text-zinc-500 text-xs">{act.description || '-'}</td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleDeleteAction(act.action_id)}
                      className="text-zinc-400 p-2 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
