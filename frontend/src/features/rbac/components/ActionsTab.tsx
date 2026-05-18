'use client';

import React from 'react';
import { motion } from 'framer-motion';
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
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col gap-6"
    >
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-zinc-900">คำสั่งการกระทำของระบบ (Actions)</h2>
        <p className="text-xs text-zinc-500 mt-1">คีย์คำสั่งย่อยระดับการกระทำ เช่น READ, CREATE, UPDATE, DELETE หรือคำสั่งพิเศษเฉพาะทาง</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Action Form */}
        <div className="border border-zinc-200 p-5 bg-zinc-50 flex flex-col gap-4">
          <h3 className="font-semibold text-xs tracking-wider uppercase text-zinc-900">เพิ่มคำสั่ง Action ใหม่</h3>
          <form onSubmit={handleCreateAction} className="flex flex-col gap-3.5">
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">รหัสคำสั่ง (ตัวพิมพ์ใหญ่)</label>
              <input
                type="text"
                required
                value={newAction.action_code}
                onChange={e => setNewAction({ ...newAction, action_code: e.target.value.toUpperCase() })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="APPROVE"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ชื่อภาษาไทย</label>
              <input
                type="text"
                required
                value={newAction.action_name}
                onChange={e => setNewAction({ ...newAction, action_name: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="อนุมัติเอกสาร"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">รายละเอียด</label>
              <textarea
                value={newAction.description}
                onChange={e => setNewAction({ ...newAction, description: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3.5 py-2 text-xs focus:border-zinc-950 focus:outline-none h-20 resize-none"
                placeholder="คำอธิบายสิทธิ์การกระทำนี้..."
              />
            </div>
            <button
              type="submit"
              className="w-full bg-zinc-950 hover:bg-zinc-900 text-white rounded-none py-2 text-xs font-medium uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              เพิ่ม Action
            </button>
          </form>
        </div>

        {/* Actions Table */}
        <div className="lg:col-span-2 border border-zinc-200 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 text-[10px] text-zinc-400 font-medium uppercase tracking-widest bg-zinc-50">
                <th className="py-3 px-4">Action Code</th>
                <th className="py-3 px-4">ชื่อภาษาไทย</th>
                <th className="py-3 px-4">คำอธิบายเพิ่มเติม</th>
                <th className="py-3 px-4 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {actions.map(act => (
                <tr key={act.action_id} className="hover:bg-zinc-50 transition-colors">
                  <td className="py-4 px-4 font-mono font-medium text-zinc-900">{act.action_code}</td>
                  <td className="py-4 px-4 font-semibold text-zinc-800">{act.action_name}</td>
                  <td className="py-4 px-4 text-zinc-500 text-xs">{act.description || '-'}</td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleDeleteAction(act.action_id)}
                      className="text-zinc-400 hover:text-red-650 p-1 transition-colors"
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
    </motion.div>
  );
}
