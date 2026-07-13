import { TbTools, TbCheck, TbTrash } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import type { ToolDefinition } from '@/regionAPI/hooks';

interface ToolsManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: ToolDefinition[];
  selectedIds: string[];
  maxSelection: number;
  onSave: (ids: string[]) => void;
}

export default function ToolsManagerModal({
  isOpen,
  onClose,
  catalog,
  selectedIds,
  maxSelection,
  onSave,
}: ToolsManagerModalProps) {
  const toggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onSave(selectedIds.filter((sid) => sid !== id));
      return;
    }
    if (selectedIds.length >= maxSelection) return;
    onSave([...selectedIds, id]);
  };

  return (
    <DetailModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="จัดการเครื่องมือ"
      subtitle={`เลือกได้สูงสุด ${maxSelection} รายการ · ปุ่มที่เลือกจะแสดงในเมนู "เครื่องมือ"`}
      icon={<TbTools className="w-5 h-5" />}
      widthClass="max-w-[min(520px,94vw)]"
      footer={
        <div className="flex items-center justify-between w-full">
          <span className="text-sm text-slate-500">
            เลือกแล้ว {selectedIds.length}/{maxSelection}
          </span>
          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => onSave([])}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <TbTrash size={14} />
                ล้างทั้งหมด
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              ปิด
            </button>
          </div>
        </div>
      }
    >
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {catalog.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-10">ไม่มีเครื่องมือให้เลือกในโมดูลนี้</p>
        ) : (
          catalog.map((item) => {
            const picked = selectedIds.includes(item.id);
            const full = !picked && selectedIds.length >= maxSelection;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggle(item.id)}
                disabled={full}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-slate-50 last:border-b-0 transition-colors ${
                  picked ? 'bg-primary-50/60' : full ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                    picked ? 'border-primary-500 bg-primary-500 text-white' : 'border-slate-300 bg-white'
                  }`}
                >
                  {picked && <TbCheck size={13} />}
                </span>
                {Icon ? (
                  <span className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    <Icon size={16} className="text-slate-600" />
                  </span>
                ) : (
                  <span className="w-8 shrink-0" />
                )}
                <span className="min-w-0 flex-1 text-sm font-medium text-slate-800 truncate">{item.label}</span>
              </button>
            );
          })
        )}
      </div>
    </DetailModalShell>
  );
}
