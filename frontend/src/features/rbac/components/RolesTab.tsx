'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Trash2, Shield, Settings2, X, Pencil } from 'lucide-react';
import { TbSearch } from 'react-icons/tb';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { toast } from 'sonner';
import { auditLogger } from '@/utils/audit/auditLogger';

interface RolesTabProps {
  roles: any[];
  newRole: { role_code: string; role_name: string; description: string };
  setNewRole: React.Dispatch<React.SetStateAction<any>>;
  handleCreateRole: (e: React.FormEvent) => void;
  handleDeleteRole: (roleId: number) => void;
  setMatrixSelectedRole: (roleId: number) => void;
  setActiveTab: (tab: string) => void;
  onRefetch?: () => void;
}

const ROLE_COLORS = [
  'bg-primary-500', 'bg-violet-500', 'bg-emerald-500', 'bg-amber-500',
  'bg-rose-500', 'bg-sky-500', 'bg-teal-500', 'bg-orange-500',
];

const getRoleColor = (roleCode: string) =>
  ROLE_COLORS[roleCode.charCodeAt(0) % ROLE_COLORS.length]!;

const getInitials = (name: string) =>
  name.split(/[\s_-]/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

// ── Create Modal ─────────────────────────────────────────────────────────────

interface CreateModalProps {
  newRole: { role_code: string; role_name: string; description: string };
  setNewRole: React.Dispatch<React.SetStateAction<any>>;
  handleCreateRole: (e: React.FormEvent) => void;
  onClose: () => void;
}

const CreateRoleModal = ({ newRole, setNewRole, handleCreateRole, onClose }: CreateModalProps) => {
  const handleSubmit = (e: React.FormEvent) => {
    handleCreateRole(e);
    onClose();
  };

  const color = newRole.role_code ? getRoleColor(newRole.role_code) : 'bg-primary-500';

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${color} text-white`}>
              <Shield size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">สร้าง Role ใหม่</h3>
              <p className="text-[11px] text-slate-400">กำหนดสิทธิ์การเข้าถึงระบบ</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-6 py-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Role Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newRole.role_code}
                onChange={(e) => setNewRole({ ...newRole, role_code: e.target.value.toUpperCase().replace(/\s/g, '_') })}
                placeholder="เช่น SALE_MANAGER, ADMIN"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm font-semibold text-primary-600 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                ชื่อ Role <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newRole.role_name}
                onChange={(e) => setNewRole({ ...newRole, role_name: e.target.value })}
                placeholder="เช่น ผู้จัดการฝ่ายขาย"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">รายละเอียด</label>
              <textarea
                value={newRole.description}
                onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                placeholder="อธิบายขอบเขตสิทธิ์ (ถ้ามี)"
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="rounded-xl bg-primary-500 px-6 py-2 text-sm font-bold text-white hover:bg-primary-600 transition-all active:scale-95"
            >
              สร้าง Role
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

// ── Edit Modal ────────────────────────────────────────────────────────────────

interface EditModalProps {
  role: any;
  onClose: () => void;
  onSaved: () => void;
}

const EditRoleModal = ({ role, onClose, onSaved }: EditModalProps) => {
  const [roleName, setRoleName] = useState(role.role_name ?? '');
  const [description, setDescription] = useState(role.description ?? '');
  const [isGlobal, setIsGlobal] = useState<boolean>(role.is_global ?? false);
  const [saving, setSaving] = useState(false);
  const color = getRoleColor(role.role_code || '');

  const handleSave = async () => {
    if (!roleName.trim()) { toast.error('กรุณากรอกชื่อ Role'); return; }
    setSaving(true);
    try {
      await rbacAPI.updateRole(role.role_id, {
        role_name: roleName.trim(),
        description: description.trim(),
        is_global: isGlobal,
      });
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_ROLE', role.role_code, 'แก้ไขชื่อ Role', []);
      toast.success('แก้ไข Role สำเร็จ');
      onSaved();
      onClose();
    } catch {
      toast.error('แก้ไขไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${color} text-white text-sm font-black`}>
              {getInitials(role.role_code || '?')}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">แก้ไข Role</h3>
              <p className="font-mono text-[11px] text-slate-400">{role.role_code}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">ชื่อ Role <span className="text-rose-500">*</span></label>
            <input
              type="text"
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">รายละเอียด</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
            />
          </div>

          {/* ปกติสิทธิ์แยกตามบริษัท — เปิดอันนี้เมื่อ role ต้องใช้ได้ทุกบริษัท เช่น ทีมดูแลระบบ */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <input
              type="checkbox"
              checked={isGlobal}
              onChange={(e) => setIsGlobal(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary-500"
            />
            <span>
              <span className="block text-sm font-semibold text-slate-700">ใช้ได้ทุกบริษัท</span>
              <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">
                ผู้ใช้ที่ได้ role นี้จะใช้สิทธิ์ได้ในทุกบริษัทโดยไม่ต้องผูก role ซ้ำ และไม่ต้องออกจากระบบเพื่อสลับบริษัท
                — ยังทำได้เฉพาะสิ่งที่ role นี้อนุญาตเท่านั้น ไม่ใช่สิทธิ์เต็มระบบ
              </span>
            </span>
          </label>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors">ยกเลิก</button>
          <button type="button" onClick={handleSave} disabled={saving}
            className="rounded-xl bg-primary-500 px-6 py-2 text-sm font-bold text-white hover:bg-primary-600 disabled:opacity-60 transition-all active:scale-95">
            {saving ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// ── Main ─────────────────────────────────────────────────────────────────────

export default function RolesTab({
  roles,
  newRole,
  setNewRole,
  handleCreateRole,
  handleDeleteRole,
  setMatrixSelectedRole,
  setActiveTab,
  onRefetch,
}: RolesTabProps) {
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editingRole, setEditingRole] = useState<any | null>(null);

  const filtered = roles.filter((r) => {
    const q = search.toLowerCase();
    return !q || r.role_code?.toLowerCase().includes(q) || r.role_name?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-800">Role Management</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            ทั้งหมด <span className="font-bold text-slate-700">{roles.length}</span> Role
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-primary-600 transition-all active:scale-95"
        >
          <Plus size={16} /> สร้าง Role ใหม่
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <TbSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="ค้นหา Role Code หรือชื่อ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 transition-all"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-slate-400">
          <Shield size={40} className="mb-3 opacity-20" />
          <p className="text-sm font-semibold">{search ? 'ไม่พบ Role ที่ค้นหา' : 'ยังไม่มี Role'}</p>
          <p className="mt-1 text-xs">{search ? 'ลองเปลี่ยนคำค้นหา' : 'กด "สร้าง Role ใหม่" เพื่อเริ่มต้น'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => {
            const color = getRoleColor(r.role_code || '');
            const initials = getInitials(r.role_code || r.role_name || '?');
            return (
              <div
                key={r.role_id}
                className="group relative flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-primary-100"
              >
                {/* Top */}
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color} text-white text-sm font-black`}>
                    {initials}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => setEditingRole(r)} className="rounded-lg p-1.5 text-slate-300 hover:bg-primary-50 hover:text-primary-500 transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDeleteRole(r.role_id)} className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-50 hover:text-rose-500 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Info */}
                <div className="mt-3 flex-1">
                  <span className="flex flex-wrap items-center gap-1">
                    <span className={`inline-block rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold text-white ${color}`}>
                      {r.role_code}
                    </span>
                    {r.is_global && (
                      <span
                        className="inline-block rounded-lg border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700"
                        title="role นี้ใช้ได้ทุกบริษัท"
                      >
                        ทุกบริษัท
                      </span>
                    )}
                  </span>
                  <h4 className="mt-1.5 text-sm font-bold text-slate-800 leading-snug">{r.role_name}</h4>
                  <p className="mt-1 text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {r.description || 'ไม่มีรายละเอียด'}
                  </p>
                </div>

                {/* Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-3">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">ID: {r.role_id}</span>
                  <button
                    onClick={() => { setMatrixSelectedRole(r.role_id); setActiveTab('matrix'); }}
                    className="flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-[11px] font-bold text-primary-600 hover:bg-primary-100 transition-colors"
                  >
                    <Settings2 size={12} /> ตั้งค่า Matrix
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCreate && (
        <CreateRoleModal
          newRole={newRole}
          setNewRole={setNewRole}
          handleCreateRole={handleCreateRole}
          onClose={() => setShowCreate(false)}
        />
      )}

      {editingRole && (
        <EditRoleModal
          role={editingRole}
          onClose={() => setEditingRole(null)}
          onSaved={() => { setEditingRole(null); onRefetch?.(); }}
        />
      )}
    </div>
  );
}
