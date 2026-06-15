import { SectionTitle } from '@/components';
'use client';

import React from 'react';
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
  const pillClass = 'inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] shadow-sm';

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionTitle className="text-sm font-semibold tracking-[0.12em] uppercase text-zinc-950">กลุ่มบทบาทการเข้าถึงระบบ</SectionTitle>
          <p className="mt-1 text-xs text-zinc-500">จัดบทบาทเป็นชุดสิทธิ์หลัก แล้วส่งต่อไปยัง Matrix เพื่อปรับรายละเอียดราย resource/action</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>{roles.length} roles</span>
          <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>Role Center</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <SectionTitle as="h3" className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-950">เพิ่มบทบาทใหม่</SectionTitle>
              <p className="mt-1 text-[11px] text-zinc-500">สร้าง role code ให้ชัด แล้วค่อยส่งไปจัดสิทธิ์ใน Matrix</p>
            </div>
            <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>New</span>
          </div>

          <form onSubmit={handleCreateRole} className="mt-4 flex flex-col gap-3">
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.14em]">Role Code (ตัวพิมพ์ใหญ่)</label>
              <input
                type="text"
                required
                value={newRole.role_code}
                onChange={e => setNewRole({ ...newRole, role_code: e.target.value.toUpperCase() })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="SALE_MANAGER"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.14em]">ชื่อบทบาทภาษาไทย</label>
              <input
                type="text"
                required
                value={newRole.role_name}
                onChange={e => setNewRole({ ...newRole, role_name: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:border-slate-400 focus:outline-none"
                placeholder="ผู้จัดการฝ่ายขาย"
              />
            </div>
            <div>
              <label className="text-[9px] text-zinc-500 font-medium uppercase tracking-[0.14em]">คำอธิบาย</label>
              <textarea
                value={newRole.description}
                onChange={e => setNewRole({ ...newRole, description: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:border-slate-400 focus:outline-none h-24 resize-none"
                placeholder="รายละเอียดหน้าที่..."
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary-500 text-white rounded-xl py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              เพิ่มบทบาท
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <SectionTitle as="h3" className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-950">รายการบทบาท</SectionTitle>
              <p className="mt-1 text-[11px] text-zinc-500">คลิกแก้ไข Matrix เพื่อเปิดสิทธิ์ระดับลึกของ role นั้น</p>
            </div>
            <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>{roles.length} items</span>
          </div>

          <div className="max-h-[calc(100vh-18rem)] overflow-auto p-4">
            {roles.length === 0 ? (
              <div className="flex min-h-[240px] items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-slate-50 px-4 text-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-950">ยังไม่มีบทบาท</p>
                  <p className="mt-2 text-[11px] text-zinc-500">สร้าง role ใหม่ทางซ้ายเพื่อเริ่มจัดโครงสิทธิ์</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {roles.map((r) => (
                  <div key={r.role_id} className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>{r.role_code}</span>
                          <span className={`${pillClass} border-slate-200 bg-slate-100 text-slate-700`}>ID {r.role_id}</span>
                        </div>
                        <SectionTitle as="h4" className="mt-2 text-sm font-semibold text-zinc-950">{r.role_name}</SectionTitle>
                        <p className="mt-1 text-[11px] leading-5 text-zinc-500 line-clamp-2">{r.description || 'ไม่มีรายละเอียด'}</p>
                      </div>

                      <button
                        onClick={() => handleDeleteRole(r.role_id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-400"
                        aria-label={`delete-role-${r.role_id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-zinc-400">จัดสิทธิ์ต่อได้ 2 ทาง</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setMatrixSelectedRole(r.role_id);
                            setActiveTab('matrix');
                          }}
                          className="text-[10px] font-medium uppercase tracking-[0.14em] border border-zinc-200 rounded-full px-3 py-1.5"
                        >
                          แก้ไข Matrix
                        </button>
                        <span className="text-[10px] text-zinc-400">หรือสร้าง role แล้วไปกำหนดใน Matrix ภายหลัง</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
