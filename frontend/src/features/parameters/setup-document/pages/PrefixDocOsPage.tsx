import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { TbFileText, TbSettings, TbPlus, TbPencil, TbTrash, TbX } from 'react-icons/tb';
import Swal from 'sweetalert2';
import PageHeader from '../../../../components/layout/PageHeader';
import ConfirmSubmitModal from '@/components/modals/ConfirmSubmitModal';
import { buildRunningPreview } from '@/regionAPI/doc/doc_number_setup/utils/numberFormat';
import { normalizeDocumentCode } from '@/regionAPI/doc/doc_number_setup/utils/validation';
import { FALLBACK_BRANCH_CODE, FALLBACK_DOCUMENT_CODE, initialFormatConfig } from '@/regionAPI/doc/doc_number_setup/constants';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useDocSetDocumentPrefixes } from '@/regionAPI/doc/doc_set_document_prefixes';
import { useDocPurposes } from '@/regionAPI/doc/doc_purposes';
import type { DocSetDocumentPrefixRecord, DocSetDocumentPrefixPayload } from '@/regionAPI/doc/doc_set_document_prefixes';
import type { DocPurposeRecord, DocPurposePayload } from '@/regionAPI/doc/doc_purposes';

// ── Purpose Modal ────────────────────────────────────────────────────────────

interface PurposeModalProps {
  initial?: DocPurposeRecord | null;
  onSave: (data: DocPurposePayload) => Promise<void>;
  onClose: () => void;
}

const PurposeModal = ({ initial, onSave, onClose }: PurposeModalProps) => {
  const [purposeKey, setPurposeKey] = useState(initial?.purpose_key ?? '');
  const [label, setLabel] = useState(initial?.label ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!purposeKey.trim()) { Swal.fire({ icon: 'warning', title: 'กรุณากรอก Purpose Key', confirmButtonText: 'ตกลง' }); return; }
    if (!label.trim()) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกชื่อ', confirmButtonText: 'ตกลง' }); return; }
    setSaving(true);
    try {
      await onSave({ purpose_key: purposeKey.trim().toLowerCase().replace(/\s+/g, '_'), label: label.trim(), description: description.trim() || undefined, is_active: isActive });
      onClose();
    } catch {
      Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', confirmButtonText: 'ตกลง' });
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h3 className="text-base font-semibold text-gray-800">{initial ? 'แก้ไข Purpose' : 'เพิ่ม Purpose'}</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"><TbX size={18} /></button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Purpose Key <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={purposeKey}
              onChange={(e) => setPurposeKey(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              disabled={!!initial}
              placeholder="เช่น credit_approval"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 disabled:bg-gray-50 disabled:text-gray-400"
            />
            <p className="mt-1 text-xs text-gray-400">ตัวพิมพ์เล็ก a-z, 0-9, _ เท่านั้น ดู <a href="https://github.com" className="text-primary-500">PURPOSE_KEYS.md</a></p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">ชื่อ <span className="text-red-500">*</span></label>
            <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="เช่น ใบอนุมัติสินเชื่อ"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">รายละเอียด</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="รายละเอียด (ถ้ามี)"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100" />
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setIsActive(p => !p)}
              className={`relative h-6 w-11 rounded-full transition-colors ${isActive ? 'bg-green-500' : 'bg-gray-300'}`}>
              <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${isActive ? 'left-6' : 'left-1'}`} />
            </button>
            <span className="text-sm text-gray-600">{isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</span>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">ยกเลิก</button>
          <button type="button" onClick={handleSubmit} disabled={saving}
            className="rounded-lg bg-primary-500 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60">
            {saving ? 'กำลังบันทึก...' : initial ? 'บันทึก' : 'เพิ่ม'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// ── Modal ────────────────────────────────────────────────────────────────────

interface ModalProps {
  initial?: DocSetDocumentPrefixRecord | null;
  groups: string[];
  purposes: { purpose_key: string; label: string }[];
  onSave: (data: DocSetDocumentPrefixPayload) => Promise<void>;
  onClose: () => void;
}

const DocumentModal = ({ initial, groups, purposes, onSave, onClose }: ModalProps) => {
  const [group, setGroup] = useState(initial?.group_name ?? (groups.length === 0 ? '__new__' : ''));
  const [customGroup, setCustomGroup] = useState('');
  const [docName, setDocName] = useState(initial?.doc_name ?? '');
  const [code, setCode] = useState(initial?.doc_code ?? '');
  const [purpose, setPurpose] = useState(initial?.purpose ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [saving, setSaving] = useState(false);
  const [confirmData, setConfirmData] = useState<DocSetDocumentPrefixPayload | null>(null);

  const isNewGroup = group === '__new__' || groups.length === 0;
  const resolvedGroup = isNewGroup ? customGroup.trim() : group;

  const handleSubmit = () => {
    if (!resolvedGroup) { Swal.fire({ icon: 'warning', title: 'กรุณาระบุกลุ่มเอกสาร', confirmButtonText: 'ตกลง' }); return; }
    if (!docName.trim()) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกชื่อเอกสาร', confirmButtonText: 'ตกลง' }); return; }
    if (!code.trim()) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกรหัสเอกสาร', confirmButtonText: 'ตกลง' }); return; }
    setConfirmData({
      group_name: resolvedGroup,
      doc_name: docName.trim(),
      doc_code: normalizeDocumentCode(code),
      purpose: purpose || undefined,
      description: description.trim() || undefined,
      is_active: isActive,
    });
  };

  const handleConfirm = async () => {
    if (!confirmData) return;
    setSaving(true);
    try {
      await onSave(confirmData);
      onClose();
    } catch {
      Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', confirmButtonText: 'ตกลง' });
    } finally {
      setSaving(false);
      setConfirmData(null);
    }
  };

  return <>
  {createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h3 className="text-base font-semibold text-gray-800">
            {initial ? 'แก้ไขเอกสาร' : 'เพิ่มเอกสารใหม่'}
          </h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
            <TbX size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {/* กลุ่มเอกสาร */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">กลุ่มเอกสาร <span className="text-red-500">*</span></label>
            {groups.length > 0 ? (
              <>
                <select
                  value={group}
                  onChange={(e) => setGroup(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                >
                  <option value="">-- เลือกกลุ่ม --</option>
                  {groups.map((g) => <option key={g} value={g}>{g}</option>)}
                  <option value="__new__">+ สร้างกลุ่มใหม่</option>
                </select>
                {isNewGroup && (
                  <input
                    type="text"
                    value={customGroup}
                    onChange={(e) => setCustomGroup(e.target.value)}
                    placeholder="ชื่อกลุ่มเอกสาร"
                    className="mt-2 w-full rounded-lg border border-primary-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                    autoFocus
                  />
                )}
              </>
            ) : (
              <input
                type="text"
                value={customGroup}
                onChange={(e) => setCustomGroup(e.target.value)}
                placeholder="ชื่อกลุ่มเอกสาร"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                autoFocus
              />
            )}
          </div>

          {/* ชื่อเอกสาร */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">ชื่อเอกสาร <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder="ชื่อเอกสาร"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          {/* รหัส */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">รหัสเอกสาร (A-Z, 0-9, -) <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(normalizeDocumentCode(e.target.value))}
              placeholder="รหัสเอกสาร"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-center font-mono font-semibold text-primary-600 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          {/* วัตถุประสงค์ */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">ใช้กับ (Purpose)</label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            >
              <option value="">-- ไม่ระบุ --</option>
              {purposes.map((p) => (
                <option key={p.purpose_key} value={p.purpose_key}>{p.label}</option>
              ))}
            </select>
          </div>

          {/* รายละเอียด */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">รายละเอียด</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)"
              rows={2}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 resize-none"
            />
          </div>

          {/* สถานะ */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsActive((p) => !p)}
              className={`relative h-6 w-11 rounded-full transition-colors ${isActive ? 'bg-green-500' : 'bg-gray-300'}`}
            >
              <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${isActive ? 'left-6' : 'left-1'}`} />
            </button>
            <span className="text-sm text-gray-600">{isActive ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 border-t border-gray-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="rounded-lg bg-primary-500 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-600 transition-all disabled:opacity-60"
          >
            {saving ? 'กำลังบันทึก...' : initial ? 'บันทึก' : 'เพิ่ม'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )}

  {confirmData && (
    <ConfirmSubmitModal
      isOpen={!!confirmData}
      onClose={() => setConfirmData(null)}
      onConfirm={handleConfirm}
      data={{
        'กลุ่มเอกสาร': confirmData.group_name,
        'ชื่อเอกสาร': confirmData.doc_name,
        'รหัสเอกสาร': confirmData.doc_code,
        'รายละเอียด': confirmData.description ?? '',
        'สถานะ': confirmData.is_active ?? true,
      }}
    />
  )}
  </>;
};

// ── Main Page ────────────────────────────────────────────────────────────────

const PrefixDocOsPage = () => {
  const { data, loading, createItem, updateItem, deleteItem } = useDocSetDocumentPrefixes();
  const { data: purposes, createItem: createPurpose, updateItem: updatePurpose, deleteItem: deletePurpose } = useDocPurposes();
  const { account } = useAuth();
  const branchCode = account?.branch_code || FALLBACK_BRANCH_CODE;
  const formatConfig = initialFormatConfig;

  const groups = useMemo(
    () => Array.from(new Set(data.map((d) => d.group_name))).filter(Boolean),
    [data],
  );

  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [modal, setModal] = useState<{ open: boolean; item?: DocSetDocumentPrefixRecord | null }>({ open: false });
  const [purposeModal, setPurposeModal] = useState<{ open: boolean; item?: DocPurposeRecord | null }>({ open: false });

  const openAdd = () => setModal({ open: true, item: null });
  const openEdit = (item: DocSetDocumentPrefixRecord) => setModal({ open: true, item });
  const closeModal = () => setModal({ open: false });

  const handleToggle = async (item: DocSetDocumentPrefixRecord) => {
    try {
      await updateItem(item.prefix_id, {
        group_name: item.group_name,
        doc_name: item.doc_name,
        doc_code: item.doc_code,
        description: item.description,
        is_active: !item.is_active,
      });
    } catch {
      Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', confirmButtonText: 'ตกลง' });
    }
  };

  const handleDelete = async (item: DocSetDocumentPrefixRecord) => {
    const r = await Swal.fire({
      icon: 'warning',
      title: `ลบ "${item.doc_name}"?`,
      text: 'ไม่สามารถกู้คืนได้',
      showCancelButton: true,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
    });
    if (r.isConfirmed) {
      try {
        await deleteItem(item.prefix_id);
      } catch {
        Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', confirmButtonText: 'ตกลง' });
      }
    }
  };

  const handleDeletePurpose = async (item: DocPurposeRecord) => {
    const r = await Swal.fire({
      icon: 'warning',
      title: `ลบ "${item.label}"?`,
      text: 'prefix ที่ใช้ purpose นี้จะถูกเคลียร์ค่า "ใช้กับ" ออก',
      showCancelButton: true,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
    });
    if (r.isConfirmed) {
      try { await deletePurpose(item.purpose_id); }
      catch { Swal.fire({ icon: 'error', title: 'เกิดข้อผิดพลาด', confirmButtonText: 'ตกลง' }); }
    }
  };

  const currentGroup = activeGroup ?? groups[0] ?? null;
  const displayItems = currentGroup ? data.filter((d) => d.group_name === currentGroup) : [];

  return (
    <div className="min-w-full">
      <div className="px-8 pt-6 pb-4">
        <PageHeader icon={TbSettings} title="Prefix Doc OS" subtitle="ตั้งค่า prefix และเลขที่เอกสาร" />
      </div>

      <div className="px-8 pb-8 flex gap-6">
        {/* Sidebar กลุ่ม */}
        <div className="w-48 shrink-0">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">กลุ่มเอกสาร</p>
          <div className="flex flex-col gap-1">
            {loading && <p className="text-xs text-gray-400 px-2">กำลังโหลด...</p>}
            {!loading && groups.length === 0 && (
              <p className="text-xs text-gray-400 px-2">ยังไม่มีกลุ่ม</p>
            )}
            {groups.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setActiveGroup(g)}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-all ${
                  currentGroup === g ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span className="truncate">{g}</span>
                <span className={`text-xs ${currentGroup === g ? 'text-white/70' : 'text-gray-400'}`}>
                  {data.filter((d) => d.group_name === g).length}
                </span>
              </button>
            ))}
          </div>

          {/* Purpose section */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Purpose</p>
                <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500">{purposes.length}</span>
              </div>
              <button
                type="button"
                onClick={() => setPurposeModal({ open: true, item: null })}
                className="flex items-center gap-1 rounded-md border border-dashed border-gray-300 px-2 py-1 text-[11px] font-medium text-gray-400 hover:border-primary-400 hover:text-primary-500 transition-all"
              >
                <TbPlus size={11} />
                เพิ่ม
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              {purposes.length === 0 && (
                <div className="rounded-lg border border-dashed border-gray-200 px-3 py-4 text-center">
                  <p className="text-[11px] text-gray-400">ยังไม่มี purpose</p>
                  <p className="mt-0.5 text-[10px] text-gray-300">กด "เพิ่ม" เพื่อเริ่มต้น</p>
                </div>
              )}
              {purposes.map((p) => (
                <div key={p.purpose_id} className="group relative rounded-xl border border-gray-100 bg-white px-3 py-2.5 shadow-sm hover:border-primary-200 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full ${p.is_active ? 'bg-green-400' : 'bg-gray-300'}`} />
                        <p className="truncate text-xs font-semibold text-gray-700">{p.label}</p>
                      </div>
                      <p className="mt-1 font-mono text-[10px] text-gray-400 bg-gray-50 rounded px-1.5 py-0.5 inline-block">{p.purpose_key}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => setPurposeModal({ open: true, item: p })}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-500 transition-colors"
                      >
                        <TbPencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePurpose(p)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                      >
                        <TbTrash size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main panel */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-800">{currentGroup ?? 'เอกสาร'}</h3>
              <p className="text-xs text-gray-400">{displayItems.length} รายการ</p>
            </div>
            <button
              type="button"
              onClick={openAdd}
              className="flex items-center gap-1.5 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-600 transition-all"
            >
              <TbPlus size={16} />
              เพิ่มเอกสาร
            </button>
          </div>

          {/* Empty state */}
          {!loading && data.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 py-20 text-gray-400">
              <TbFileText size={40} className="mb-3 opacity-30" />
              <p className="text-sm font-medium">ยังไม่มีเอกสาร</p>
              <p className="mt-1 text-xs">กด "เพิ่มเอกสาร" เพื่อเริ่มต้น</p>
            </div>
          )}

          {/* Table header */}
          {displayItems.length > 0 && (
            <div className="mb-1 grid grid-cols-[minmax(0,1fr)_90px_minmax(0,1fr)_52px_64px] items-center gap-3 px-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
              <span>ชื่อเอกสาร</span>
              <span className="text-center">รหัส</span>
              <span className="text-center">ตัวอย่างเลขที่</span>
              <span className="text-center">สถานะ</span>
              <span />
            </div>
          )}

          {/* List */}
          <div className="space-y-2">
            {displayItems.map((item) => (
              <DocumentRow
                key={item.prefix_id}
                item={item}
                branchCode={branchCode}
                formatConfig={formatConfig}
                onToggle={() => handleToggle(item)}
                onEdit={() => openEdit(item)}
                onDelete={() => handleDelete(item)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Modal */}
      {modal.open && (
        <DocumentModal
          initial={modal.item}
          groups={groups}
          purposes={purposes}
          onSave={async (data) => {
            if (modal.item) await updateItem(modal.item.prefix_id, data);
            else { await createItem(data); setActiveGroup(data.group_name); }
          }}
          onClose={closeModal}
        />
      )}

      {purposeModal.open && (
        <PurposeModal
          initial={purposeModal.item}
          onSave={async (data) => {
            if (purposeModal.item) await updatePurpose(purposeModal.item.purpose_id, data);
            else await createPurpose(data);
          }}
          onClose={() => setPurposeModal({ open: false })}
        />
      )}
    </div>
  );
};

// ── Row component ─────────────────────────────────────────────────────────────

interface RowProps {
  item: DocSetDocumentPrefixRecord;
  branchCode: string;
  formatConfig: typeof initialFormatConfig;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const DocumentRow = ({ item, branchCode, formatConfig, onToggle, onEdit, onDelete }: RowProps) => {
  const preview = buildRunningPreview({
    branchCode,
    docCode: item.doc_code || FALLBACK_DOCUMENT_CODE,
    separator: formatConfig.separator,
    yearFormat: formatConfig.yearFormat,
    includeMonth: formatConfig.includeMonth,
    runningDigits: formatConfig.runningDigits,
  });

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_90px_minmax(0,1fr)_52px_64px] items-center gap-3 rounded-xl border px-4 py-3 transition-all ${item.is_active ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'}`}>
      {/* ชื่อ + รายละเอียด */}
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{item.doc_name}</p>
        {item.description && <p className="text-xs text-gray-400 truncate">{item.description}</p>}
      </div>

      {/* รหัส */}
      <div className="flex justify-center">
        <span className="rounded-md bg-gray-100 px-2 py-0.5 font-mono text-xs font-semibold text-primary-600">{item.doc_code}</span>
      </div>

      {/* preview */}
      <div className="flex justify-center">
        <span className={`rounded-md px-3 py-1 font-mono text-xs font-semibold tracking-wider ${item.is_active ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-300 line-through'}`}>
          {preview}
        </span>
      </div>

      {/* toggle สถานะ */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggle}
          className={`relative h-6 w-11 rounded-full transition-colors ${item.is_active ? 'bg-green-500' : 'bg-gray-300'}`}
        >
          <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${item.is_active ? 'left-6' : 'left-1'}`} />
        </button>
      </div>

      {/* actions */}
      <div className="flex items-center justify-center gap-1">
        <button type="button" onClick={onEdit} className="rounded-lg p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-all">
          <TbPencil size={15} />
        </button>
        <button type="button" onClick={onDelete} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all">
          <TbTrash size={15} />
        </button>
      </div>
    </div>
  );
};

export default PrefixDocOsPage;
