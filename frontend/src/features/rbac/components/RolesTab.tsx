'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2 } from 'lucide-react';

interface RolesTabProps {
  roles: any[];
  newRole: { role_code: string; role_name: string; description: string };
  setNewRole: React.Dispatch<React.SetStateAction<any>>;
  handleCreateRole: (e: React.FormEvent) => void;
  handleDeleteRole: (roleId: number) => void;
  setMatrixSelectedRole: (roleId: number) => void;
  setActiveTab: (tab: string) => void;
}

export default function RolesTab({
  roles,
  newRole,
  setNewRole,
  handleCreateRole,
  handleDeleteRole,
  setMatrixSelectedRole,
  setActiveTab,
}: RolesTabProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col gap-6"
    >
      <div className="border-b border-zinc-200 pb-4">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-zinc-900">กลุ่มบทบาทการเข้าถึงระบบ</h2>
        <p className="text-xs text-zinc-500 mt-1">สวมสิทธิ์ให้กับกลุ่มพนักงาน โดยสามารถแยกตามแผนกหรือภาระหน้าที่หลัก</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Role Form */}
        <div className="border border-zinc-200 p-5 bg-zinc-50 flex flex-col gap-4">
          <h3 className="font-semibold text-xs tracking-wider uppercase text-zinc-900">เพิ่มบทบาทใหม่</h3>
          <form onSubmit={handleCreateRole} className="flex flex-col gap-3.5">
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">Role Code (ตัวพิมพ์ใหญ่)</label>
              <input
                type="text"
                required
                value={newRole.role_code}
                onChange={e => setNewRole({ ...newRole, role_code: e.target.value.toUpperCase() })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="SALE_MANAGER"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">ชื่อบทบาทภาษาไทย</label>
              <input
                type="text"
                required
                value={newRole.role_name}
                onChange={e => setNewRole({ ...newRole, role_name: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none"
                placeholder="ผู้จัดการฝ่ายขาย"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-widest">คำอธิบาย</label>
              <textarea
                value={newRole.description}
                onChange={e => setNewRole({ ...newRole, description: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-none px-3 py-2 text-xs focus:border-zinc-950 focus:outline-none h-16 resize-none"
                placeholder="รายละเอียดหน้าที่..."
              />
            </div>
            <button
              type="submit"
              className="w-full bg-zinc-950 hover:bg-zinc-900 text-white rounded-none py-2 text-xs font-medium uppercase tracking-wider transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              เพิ่มบทบาท
            </button>
          </form>
        </div>

        {/* Roles Table */}
        <div className="lg:col-span-2 border border-zinc-200 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 text-[10px] text-zinc-400 font-medium uppercase tracking-widest bg-zinc-50">
                <th className="py-3 px-4">Role Code</th>
                <th className="py-3 px-4">ชื่อบทบาท</th>
                <th className="py-3 px-4">รายละเอียด</th>
                <th className="py-3 px-4 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-xs">
              {roles.map(r => (
                <tr key={r.role_id} className="hover:bg-zinc-50 transition-colors">
                  <td className="py-4 px-4 font-mono font-medium text-zinc-900">{r.role_code}</td>
                  <td className="py-4 px-4 font-semibold text-zinc-700">{r.role_name}</td>
                  <td className="py-4 px-4 text-zinc-450 text-[11px] max-w-[180px] truncate">{r.description || '-'}</td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setMatrixSelectedRole(r.role_id);
                          setActiveTab('matrix');
                        }}
                        className="text-[9px] font-medium uppercase tracking-widest border border-zinc-900 hover:bg-zinc-950 hover:text-white px-2.5 py-1 transition-all"
                      >
                        แก้ไข Matrix
                      </button>
                      <button
                        onClick={() => handleDeleteRole(r.role_id)}
                        className="text-zinc-400 hover:text-red-650 p-1 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
