import { useState } from 'react';
import { createPortal } from 'react-dom';
import { TbFileText, TbSettings, TbCheck, TbAlertCircle, TbPlus, TbPencil, TbTrash, TbX } from 'react-icons/tb';
import Swal from 'sweetalert2';
import PageHeader from '../../../../components/layout/PageHeader';
import { useNumberSetup } from '../setup-number/hooks/useNumberSetup';
import { buildRunningPreview } from '../setup-number/utils/numberFormat';
import { normalizeDocumentCode } from '../setup-number/utils/validation';
import { FALLBACK_BRANCH_CODE, FALLBACK_DOCUMENT_CODE } from '../setup-number/constants/numberSetup.constants';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { DocumentItem } from '../setup-number/types';

// ── Modal ────────────────────────────────────────────────────────────────────

interface ModalProps {
  initial?: DocumentItem | null;
  groups: string[];
  onSave: (data: Omit<DocumentItem, 'id'>) => void;
  onClose: () => void;
}

const DocumentModal = ({ initial, groups, onSave, onClose }: ModalProps) => {
  const [group, setGroup] = useState(initial?.group ?? (groups.length === 0 ? '__new__' : ''));
  const [customGroup, setCustomGroup] = useState('');
  const [label, setLabel] = useState(initial?.label ?? '');
  const [code, setCode] = useState(initial?.code ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [run, setRun] = useState(initial?.run ?? true);

  const isNewGroup = group === '__new__' || groups.length === 0;
  const resolvedGroup = isNewGroup ? customGroup.trim() : group;

  const handleSubmit = () => {
    if (!resolvedGroup) { Swal.fire({ icon: 'warning', title: 'กรุณาระบุกลุ่มเอกสาร', confirmButtonText: 'ตกลง' }); return; }
    if (!label.trim()) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกชื่อเอกสาร', confirmButtonText: 'ตกลง' }); return; }
    if (!code.trim()) { Swal.fire({ icon: 'warning', title: 'กรุณากรอกรหัสเอกสาร', confirmButtonText: 'ตกลง' }); return; }
    onSave({ group: resolvedGroup, label: label.trim(), code: normalizeDocumentCode(code), description: description.trim(), run });
    onClose();
  };

  return createPortal(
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
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="ชื่อเอกสาร"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          {/* รหัส */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">รหัสเอกสาร (A-Z) <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(normalizeDocumentCode(e.target.value))}
              placeholder="รหัสเอกสาร"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-center font-mono font-semibold text-primary-600 text-sm outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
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
              onClick={() => setRun((p) => !p)}
              className={`relative h-6 w-11 rounded-full transition-colors ${run ? 'bg-green-500' : 'bg-gray-300'}`}
            >
              <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${run ? 'left-6' : 'left-1'}`} />
            </button>
            <span className="text-sm text-gray-600">{run ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}</span>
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
            className="rounded-lg bg-primary-500 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-600 transition-all"
          >
            {initial ? 'บันทึก' : 'เพิ่ม'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// ── Main Page ────────────────────────────────────────────────────────────────

const PrefixDocOsPage = () => {
  const {
    documents,
    groups,
    formatConfig,
    addDocument,
    updateDocument,
    deleteDocument,
    toggleRun,
    updateCode,
  } = useNumberSetup();

  const { account } = useAuth();
  const branchCode = account?.branch_code || formatConfig.branchCode || FALLBACK_BRANCH_CODE;

  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [modal, setModal] = useState<{ open: boolean; item?: DocumentItem | null }>({ open: false });

  const openAdd = () => setModal({ open: true, item: null });
  const openEdit = (item: DocumentItem) => setModal({ open: true, item });
  const closeModal = () => setModal({ open: false });

  const handleDelete = async (item: DocumentItem) => {
    const r = await Swal.fire({
      icon: 'warning',
      title: `ลบ "${item.label}"?`,
      text: 'ไม่สามารถกู้คืนได้',
      showCancelButton: true,
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
    });
    if (r.isConfirmed) deleteDocument(item.id);
  };

  // จัดกลุ่ม
  const currentGroup = activeGroup ?? groups[0] ?? null;
  const displayItems = currentGroup
    ? documents.filter((d) => d.group === currentGroup)
    : documents.filter((d) => !d.group);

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
            {groups.length === 0 && (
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
                  {documents.filter((d) => d.group === g).length}
                </span>
              </button>
            ))}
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
          {documents.length === 0 && (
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
                key={item.id}
                item={item}
                branchCode={branchCode}
                formatConfig={formatConfig}
                onToggle={() => toggleRun(item.id)}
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
          onSave={(data) => {
            if (modal.item) updateDocument(modal.item.id, data);
            else { addDocument(data); setActiveGroup(data.group); }
          }}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

// ── Row component ─────────────────────────────────────────────────────────────

interface RowProps {
  item: DocumentItem;
  branchCode: string;
  formatConfig: ReturnType<typeof useNumberSetup>['formatConfig'];
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const DocumentRow = ({ item, branchCode, formatConfig, onToggle, onEdit, onDelete }: RowProps) => {
  const preview = buildRunningPreview({
    branchCode,
    docCode: item.code || FALLBACK_DOCUMENT_CODE,
    separator: formatConfig.separator,
    yearFormat: formatConfig.yearFormat,
    includeMonth: formatConfig.includeMonth,
    runningDigits: formatConfig.runningDigits,
  });

  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_90px_minmax(0,1fr)_52px_64px] items-center gap-3 rounded-xl border px-4 py-3 transition-all ${item.run ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'}`}>
      {/* ชื่อ + รายละเอียด */}
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{item.label}</p>
        {item.description && <p className="text-xs text-gray-400 truncate">{item.description}</p>}
      </div>

      {/* รหัส */}
      <div className="flex justify-center">
        <span className="rounded-md bg-gray-100 px-2 py-0.5 font-mono text-xs font-semibold text-primary-600">{item.code}</span>
      </div>

      {/* preview */}
      <div className="flex justify-center">
        <span className={`rounded-md px-3 py-1 font-mono text-xs font-semibold tracking-wider ${item.run ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-300 line-through'}`}>
          {preview}
        </span>
      </div>

      {/* toggle สถานะ */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggle}
          className={`relative h-6 w-11 rounded-full transition-colors ${item.run ? 'bg-green-500' : 'bg-gray-300'}`}
        >
          <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${item.run ? 'left-6' : 'left-1'}`} />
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
