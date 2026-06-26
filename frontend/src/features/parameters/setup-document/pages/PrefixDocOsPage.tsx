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
                    placeholder="ชื่อกลุ่มใหม่ เช่น กฎหมาย"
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
                placeholder="ชื่อกลุ่มใหม่ เช่น กฎหมาย"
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
              placeholder="เช่น กฎหมายหนี้"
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
              placeholder="เช่น LW"
              maxLength={3}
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
  const grouped = groups.map((g) => ({
    group: g,
    items: documents.filter((d) => d.group === g),
  }));
  const ungrouped = documents.filter((d) => !d.group);

  return (
    <div className="min-w-full">
      <div className="px-8 pt-6 pb-4">
        <PageHeader icon={TbSettings} title="Prefix Doc OS" subtitle="ตั้งค่า prefix และเลขที่เอกสาร" />
      </div>

      <div className="px-8 pb-8">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs text-gray-400">รายการเอกสารทั้งหมด จัดกลุ่มตามประเภท</p>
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

        {/* Grouped list */}
        <div className="space-y-6">
          {grouped.map(({ group, items }) => (
            <div key={group}>
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-md bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-600">{group}</span>
                <span className="text-xs text-gray-400">{items.length} รายการ</span>
              </div>
              <div className="space-y-2">
                {items.map((item) => (
                  <DocumentRow
                    key={item.id}
                    item={item}
                    branchCode={branchCode}
                    formatConfig={formatConfig}
                    onToggle={() => toggleRun(item.id)}
                    onCodeChange={(code) => updateCode(item.id, code)}
                    onEdit={() => openEdit(item)}
                    onDelete={() => handleDelete(item)}
                  />
                ))}
              </div>
            </div>
          ))}

          {ungrouped.length > 0 && (
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-md bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-500">ไม่มีกลุ่ม</span>
              </div>
              <div className="space-y-2">
                {ungrouped.map((item) => (
                  <DocumentRow
                    key={item.id}
                    item={item}
                    branchCode={branchCode}
                    formatConfig={formatConfig}
                    onToggle={() => toggleRun(item.id)}
                    onCodeChange={(code) => updateCode(item.id, code)}
                    onEdit={() => openEdit(item)}
                    onDelete={() => handleDelete(item)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modal.open && (
        <DocumentModal
          initial={modal.item}
          groups={groups}
          onSave={(data) => {
            if (modal.item) updateDocument(modal.item.id, data);
            else addDocument(data);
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
  onCodeChange: (code: string) => void;
  onEdit: () => void;
  onDelete: () => void;
}

const DocumentRow = ({ item, branchCode, formatConfig, onToggle, onCodeChange, onEdit, onDelete }: RowProps) => {
  const preview = buildRunningPreview({
    branchCode,
    docCode: item.code || FALLBACK_DOCUMENT_CODE,
    separator: formatConfig.separator,
    yearFormat: formatConfig.yearFormat,
    includeMonth: formatConfig.includeMonth,
    runningDigits: formatConfig.runningDigits,
  });

  return (
    <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-all ${item.run ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'}`}>
      {/* toggle */}
      <button
        type="button"
        onClick={onToggle}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${item.run ? 'bg-green-500' : 'bg-gray-300'}`}
      >
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${item.run ? 'left-6' : 'left-1'}`} />
      </button>

      {/* label + description */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{item.label}</p>
        {item.description && <p className="text-xs text-gray-400 truncate">{item.description}</p>}
      </div>

      {/* code input */}
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-xs text-gray-400">รหัส</span>
        <input
          type="text"
          value={item.code}
          onChange={(e) => onCodeChange(normalizeDocumentCode(e.target.value))}
          maxLength={3}
          className="w-14 rounded-lg border border-gray-300 px-2 py-1 text-center text-sm font-mono font-semibold text-primary-600 outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
        />
      </div>

      {/* preview */}
      <span className={`min-w-[150px] rounded-md px-3 py-1 text-center font-mono text-xs font-semibold tracking-wider shrink-0 ${item.run ? 'bg-primary-50 text-primary-600' : 'bg-gray-100 text-gray-300 line-through'}`}>
        {preview}
      </span>

      {/* status icon */}
      {item.run
        ? <TbCheck size={15} className="shrink-0 text-green-500" />
        : <TbAlertCircle size={15} className="shrink-0 text-gray-300" />
      }

      {/* actions */}
      <div className="flex items-center gap-1 shrink-0">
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
