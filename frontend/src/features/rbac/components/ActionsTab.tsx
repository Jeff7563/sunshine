import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { toast } from 'sonner';
import { Alert } from '@/utils/sweetalert';
import { RbacAction } from '@/regionAPI/rbac/types';
import { auditLogger } from "@/features/parameters/shared/utils/auditLogger";
import { TbPlus, TbPencil, TbTrash, TbX, TbSearch, TbBolt, TbEye, TbEdit, TbShieldCheck, TbDownload, TbUpload, TbSettings } from 'react-icons/tb';

const ACTION_COLORS: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
  VIEW:     { bg: 'bg-sky-50',     text: 'text-sky-600',     icon: <TbEye size={14} /> },
  CREATE:   { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: <TbPlus size={14} /> },
  UPDATE:   { bg: 'bg-amber-50',   text: 'text-amber-600',   icon: <TbEdit size={14} /> },
  DELETE:   { bg: 'bg-rose-50',    text: 'text-rose-600',    icon: <TbTrash size={14} /> },
  APPROVE:  { bg: 'bg-violet-50',  text: 'text-violet-600',  icon: <TbShieldCheck size={14} /> },
  EXPORT:   { bg: 'bg-teal-50',    text: 'text-teal-600',    icon: <TbDownload size={14} /> },
  IMPORT:   { bg: 'bg-indigo-50',  text: 'text-indigo-600',  icon: <TbUpload size={14} /> },
};

const getActionStyle = (code: string): { bg: string; text: string; icon: React.ReactNode } => {
  const upper = code.toUpperCase();
  for (const key of Object.keys(ACTION_COLORS)) {
    if (upper.includes(key)) return ACTION_COLORS[key]!;
  }
  return { bg: 'bg-slate-50', text: 'text-slate-600', icon: <TbSettings size={14} /> };
};

// ── Modal ────────────────────────────────────────────────────────────────────

interface ModalProps {
  editing: RbacAction | null;
  onClose: () => void;
  onSaved: () => void;
}

const ActionModal = ({ editing, onClose, onSaved }: ModalProps) => {
  const [form, setForm] = useState({
    action_code: editing?.action_code ?? '',
    action_name: editing?.action_name ?? '',
    description: editing?.description ?? '',
    is_active: editing?.is_active ?? true,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.action_code.trim()) { toast.error('กรุณากรอก Action Code'); return; }
    if (!form.action_name.trim()) { toast.error('กรุณากรอก Action Name'); return; }
    setSaving(true);
    try {
      if (editing) {
        await rbacAPI.updateAction(editing.action_id, form);
        await auditLogger.logAction('UPDATE', 'SETUP_RBAC_ACTION', form.action_code, 'แก้ไข Action', []);
        toast.success('อัปเดต Action สำเร็จ');
      } else {
        await rbacAPI.createAction(form);
        await auditLogger.logAction('CREATE', 'SETUP_RBAC_ACTION', form.action_code, 'สร้าง Action ใหม่', []);
        toast.success('สร้าง Action สำเร็จ');
      }
      onSaved();
      onClose();
    } catch {
      toast.error('บันทึกไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const style = getActionStyle(form.action_code || 'default');

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${style.bg} ${style.text}`}>
              <TbBolt size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">{editing ? 'แก้ไข Action' : 'สร้าง Action ใหม่'}</h3>
              <p className="text-[11px] text-slate-400">{editing ? `แก้ไข ${editing.action_code}` : 'กำหนด permission ใหม่'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition-colors">
            <TbX size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Action Code <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.action_code}
              onChange={(e) => setForm({ ...form, action_code: e.target.value.toUpperCase().replace(/\s/g, '_') })}
              disabled={!!editing}
              placeholder="เช่น VIEW, CREATE, APPROVE"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm font-semibold text-indigo-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
            />
            {form.action_code && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[11px] text-slate-400">Preview:</span>
                <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${style.bg} ${style.text}`}>
                  {style.icon}{form.action_code}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              ชื่อ <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.action_name}
              onChange={(e) => setForm({ ...form, action_name: e.target.value })}
              placeholder="เช่น ดูข้อมูล, สร้างรายการ"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">รายละเอียด</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="อธิบาย permission นี้ (ถ้ามี)"
              rows={2}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-700">เปิดใช้งาน</p>
              <p className="text-[11px] text-slate-400">Role สามารถเลือก permission นี้ได้</p>
            </div>
            <button
              type="button"
              onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}
              className={`relative h-6 w-11 rounded-full transition-colors ${form.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`}
            >
              <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${form.is_active ? 'left-6' : 'left-1'}`} />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-6 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60 transition-all active:scale-95"
          >
            {saving ? 'กำลังบันทึก...' : editing ? 'บันทึก' : 'สร้าง'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// ── Main Component ────────────────────────────────────────────────────────────

const ActionsTab: React.FC = () => {
  const [actions, setActions] = useState<RbacAction[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [modal, setModal] = useState<{ open: boolean; editing: RbacAction | null }>({ open: false, editing: null });

  const fetchActions = async () => {
    setLoading(true);
    try {
      setActions(await rbacAPI.listActions());
    } catch {
      toast.error('โหลดข้อมูลไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchActions(); }, []);

  const filtered = useMemo(() => {
    let list = actions;
    if (filterStatus === 'active') list = list.filter(a => a.is_active);
    if (filterStatus === 'inactive') list = list.filter(a => !a.is_active);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(a => a.action_code.toLowerCase().includes(q) || a.action_name.toLowerCase().includes(q));
    }
    return list;
  }, [actions, search, filterStatus]);

  const handleDelete = async (action: RbacAction) => {
    const r = await Alert.confirm('ลบ Action', `ลบ "${action.action_code}" ออกจากระบบ?`, 'warning');
    if (!r.isConfirmed) return;
    try {
      await rbacAPI.deleteAction(action.action_id);
      await auditLogger.logAction('DELETE', 'SETUP_RBAC_ACTION', String(action.action_id), 'ลบ Action', []);
      toast.success('ลบสำเร็จ');
      fetchActions();
    } catch {
      toast.error('ลบไม่สำเร็จ');
    }
  };

  const handleToggle = async (action: RbacAction) => {
    try {
      await rbacAPI.toggleActionStatus(action.action_id);
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_ACTION', String(action.action_id), 'เปลี่ยนสถานะ Action', []);
      fetchActions();
    } catch {
      toast.error('เปลี่ยนสถานะไม่สำเร็จ');
    }
  };

  const activeCount = actions.filter(a => a.is_active).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-800">Actions Management</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            ทั้งหมด <span className="font-bold text-slate-700">{actions.length}</span> รายการ
            · เปิดใช้ <span className="font-bold text-emerald-600">{activeCount}</span>
            · ปิด <span className="font-bold text-rose-500">{actions.length - activeCount}</span>
          </p>
        </div>
        <button
          onClick={() => setModal({ open: true, editing: null })}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-indigo-700 transition-all active:scale-95"
        >
          <TbPlus size={16} /> เพิ่ม Action
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <TbSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหา Action Code หรือชื่อ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
          />
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
          {(['all', 'active', 'inactive'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`rounded-lg px-3 py-1.5 transition-all ${filterStatus === s ? 'bg-white shadow text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {s === 'all' ? 'ทั้งหมด' : s === 'active' ? 'เปิดใช้' : 'ปิด'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-20 text-slate-400">
          <TbBolt size={36} className="mb-3 opacity-30" />
          <p className="text-sm font-semibold">ไม่พบ Action</p>
          <p className="mt-1 text-xs">{search ? 'ลองเปลี่ยนคำค้นหา' : 'กด "เพิ่ม Action" เพื่อเริ่มต้น'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((action) => {
            const style = getActionStyle(action.action_code);
            return (
              <div
                key={action.action_id}
                className={`group relative rounded-2xl border bg-white p-4 shadow-sm transition-all hover:shadow-md ${action.is_active ? 'border-slate-100' : 'border-slate-100 opacity-60'}`}
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-2">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.bg} ${style.text}`}>
                    {style.icon}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => setModal({ open: true, editing: action })}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                      <TbPencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(action)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    >
                      <TbTrash size={14} />
                    </button>
                  </div>
                </div>

                {/* Info */}
                <div className="mt-3">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-xs font-bold ${style.text}`}>{action.action_code}</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${action.is_active ? 'bg-emerald-400' : 'bg-slate-300'}`} />
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-slate-700">{action.action_name}</p>
                  {action.description && (
                    <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{action.description}</p>
                  )}
                </div>

                {/* Toggle */}
                <div className="mt-3 flex items-center justify-between border-t border-slate-50 pt-3">
                  <span className={`text-[11px] font-semibold ${action.is_active ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {action.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggle(action)}
                    className={`relative h-5 w-9 rounded-full transition-colors ${action.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${action.is_active ? 'left-4' : 'left-0.5'}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal.open && (
        <ActionModal
          editing={modal.editing}
          onClose={() => setModal({ open: false, editing: null })}
          onSaved={fetchActions}
        />
      )}
    </div>
  );
};

export default ActionsTab;
