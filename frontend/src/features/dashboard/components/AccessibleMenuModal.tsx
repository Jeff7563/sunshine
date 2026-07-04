import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Search, ChevronRight, Check, X, Trash2 } from 'lucide-react';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import type { AccessibleMenuEntry } from '../hooks/useDashboardAccess';

type Mode = 'browse' | 'pick';

type MenuGroup = {
  groupName: string;
  items: AccessibleMenuEntry[];
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  entries: AccessibleMenuEntry[];
  brandColor: string;
  mode?: Mode;
  selectedPaths?: string[];
  maxSelection?: number;
  onSaveSelection?: (paths: string[]) => void;
  title?: string;
  subtitle?: string;
};

function buildGroups(items: AccessibleMenuEntry[]): MenuGroup[] {
  const map = new Map<string, { rootOrder: number; items: AccessibleMenuEntry[] }>();

  for (const entry of items) {
    const bucket = map.get(entry.rootName) ?? {
      rootOrder: entry.rootOrder,
      items: [],
    };
    bucket.items.push(entry);
    map.set(entry.rootName, bucket);
  }

  return Array.from(map.entries())
    .sort(([, a], [, b]) => a.rootOrder - b.rootOrder)
    .map(([groupName, data]) => ({
      groupName,
      items: data.items.sort(
        (a, b) => a.menuOrder - b.menuOrder || a.name.localeCompare(b.name, 'th'),
      ),
    }));
}

function MenuRow({
  entry,
  brandColor,
  isPick,
  picked,
  pickFull,
  onClick,
}: {
  entry: AccessibleMenuEntry;
  brandColor: string;
  isPick: boolean;
  picked: boolean;
  pickFull: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pickFull}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-b border-zinc-50 last:border-b-0 ${
        picked
          ? 'bg-zinc-50'
          : pickFull
            ? 'opacity-40 cursor-not-allowed'
            : 'hover:bg-zinc-50/80'
      }`}
    >
      {isPick && (
        <span
          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
            picked ? 'border-transparent text-white' : 'border-zinc-300 bg-white'
          }`}
          style={picked ? { backgroundColor: brandColor } : undefined}
        >
          {picked && <Check className="w-3 h-3" />}
        </span>
      )}
      <span className="min-w-0 flex-1 text-sm font-medium text-zinc-800">{entry.name}</span>
      {!isPick && <ChevronRight className="w-4 h-4 text-zinc-300 shrink-0" />}
    </button>
  );
}

export default function AccessibleMenuModal({
  isOpen,
  onClose,
  entries,
  brandColor,
  mode = 'browse',
  selectedPaths = [],
  maxSelection = 8,
  onSaveSelection,
  title,
  subtitle,
}: Props) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [draftSelection, setDraftSelection] = useState<string[]>(selectedPaths);
  const [activeGroupName, setActiveGroupName] = useState<string | null>(null);

  const isPick = mode === 'pick';
  const isSearching = search.trim().length > 0;

  useEffect(() => {
    if (isOpen && isPick) {
      setDraftSelection(selectedPaths);
    }
    if (!isOpen) {
      setSearch('');
      setActiveGroupName(null);
    }
  }, [isOpen, isPick, selectedPaths]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.path.toLowerCase().includes(q) ||
        e.rootName.toLowerCase().includes(q) ||
        (e.parentName?.toLowerCase().includes(q) ?? false),
    );
  }, [entries, search]);

  const grouped = useMemo(() => buildGroups(filtered), [filtered]);

  useEffect(() => {
    if (!isOpen || grouped.length === 0) return;
    setActiveGroupName((prev) => {
      if (prev && grouped.some((g) => g.groupName === prev)) return prev;
      return grouped[0]?.groupName ?? prev;
    });
  }, [isOpen, grouped]);

  const activeGroup = grouped.find((g) => g.groupName === activeGroupName) ?? grouped[0];

  const entryByPath = useMemo(
    () => new Map(entries.map((entry) => [entry.path, entry])),
    [entries],
  );

  const selectedEntries = useMemo(
    () => draftSelection
      .map((path) => entryByPath.get(path))
      .filter((entry): entry is AccessibleMenuEntry => Boolean(entry)),
    [draftSelection, entryByPath],
  );

  const togglePick = (path: string) => {
    setDraftSelection((prev) => {
      if (prev.includes(path)) return prev.filter((p) => p !== path);
      if (prev.length >= maxSelection) return prev;
      return [...prev, path];
    });
  };

  const handleItemClick = (entry: AccessibleMenuEntry) => {
    if (isPick) {
      togglePick(entry.path);
      return;
    }
    onClose();
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    navigate(entry.path);
  };

  const handleSave = () => {
    onSaveSelection?.(draftSelection);
    onClose();
  };

  const renderRow = (entry: AccessibleMenuEntry) => {
    const picked = isPick && draftSelection.includes(entry.path);
    const pickFull = isPick && !picked && draftSelection.length >= maxSelection;

    return (
      <MenuRow
        key={entry.id}
        entry={entry}
        brandColor={brandColor}
        isPick={isPick}
        picked={picked}
        pickFull={pickFull}
        onClick={() => handleItemClick(entry)}
      />
    );
  };

  const modalTitle = title ?? (isPick ? 'จัดการงานที่ใช้บ่อย' : 'งานที่คุณเข้าถึงได้');
  const modalSubtitle =
    subtitle ??
    (isPick
      ? `เลือกได้สูงสุด ${maxSelection} รายการ · จัดการรายการที่เลือกได้ทางขวา`
      : `${entries.length} รายการ · เลือกกลุ่มงานทางซ้าย หรือค้นหาด้านบน`);

  return (
    <DetailModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      subtitle={modalSubtitle}
      icon={<LayoutGrid className="w-5 h-5" />}
      widthClass={isPick ? 'max-w-[min(1320px,96vw)]' : 'max-w-[min(1200px,94vw)]'}
      footer={
        isPick ? (
          <>
            <span className="text-sm text-zinc-500">
              เลือกแล้ว {draftSelection.length}/{maxSelection}
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 text-sm font-semibold text-white rounded-lg transition-colors"
                style={{ backgroundColor: brandColor }}
              >
                บันทึก
              </button>
            </div>
          </>
        ) : undefined
      }
    >
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อเมนู..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-200 bg-white"
          />
        </div>

        {grouped.length === 0 ? (
          <p className="text-sm text-zinc-500 text-center py-12">ไม่พบเมนูที่ตรงกับคำค้นหา</p>
        ) : isSearching ? (
          <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden max-h-[min(60vh,520px)] overflow-y-auto">
            {grouped.map((group) => (
              <div key={group.groupName}>
                <div className="sticky top-0 z-10 px-4 py-2 bg-zinc-100 border-b border-zinc-200 text-xs font-semibold text-zinc-600">
                  {group.groupName}
                  <span className="ml-2 font-normal text-zinc-400">({group.items.length})</span>
                </div>
                {group.items.map((entry) => renderRow(entry))}
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`flex rounded-xl border border-zinc-200 bg-white overflow-hidden min-h-[min(60vh,520px)] max-h-[min(60vh,520px)] ${
              isPick ? 'flex-col lg:flex-row' : ''
            }`}
          >
            <div className={`flex flex-1 min-w-0 min-h-0 ${isPick ? 'lg:border-r lg:border-zinc-200' : ''}`}>
              <nav className="w-[240px] shrink-0 border-r border-zinc-200 bg-zinc-50/50 overflow-y-auto">
                {grouped.map((group) => {
                  const isActive = group.groupName === activeGroup?.groupName;

                  return (
                    <button
                      key={group.groupName}
                      type="button"
                      onClick={() => setActiveGroupName(group.groupName)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-sm transition-colors border-b border-zinc-100/80 ${
                        isActive
                          ? 'bg-white font-semibold text-zinc-900 shadow-sm'
                          : 'text-zinc-600 hover:bg-white/60'
                      }`}
                    >
                      <span className="truncate flex-1">{group.groupName}</span>
                      <span className="text-[11px] text-zinc-400 tabular-nums">{group.items.length}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {activeGroup && (
                  <>
                    <div className="shrink-0 px-5 py-3 border-b border-zinc-100 bg-white">
                      <p className="text-base font-bold text-zinc-900">{activeGroup.groupName}</p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {activeGroup.items.length} เมนู · {isPick ? 'คลิกเพื่อเลือก' : 'คลิกเพื่อเปิด'}
                      </p>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                      {activeGroup.items.map((entry) => renderRow(entry))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {isPick && (
              <aside className="w-full lg:w-[300px] shrink-0 flex flex-col bg-zinc-50/80 border-t lg:border-t-0 lg:border-l border-zinc-200 min-h-[220px] lg:min-h-0">
                <div className="shrink-0 px-4 py-3 border-b border-zinc-200 bg-white flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-zinc-900">รายการที่เลือก</p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {draftSelection.length}/{maxSelection} รายการ
                    </p>
                  </div>
                  {draftSelection.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDraftSelection([])}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      ล้างทั้งหมด
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                  {selectedEntries.length === 0 ? (
                    <p className="text-sm text-zinc-400 text-center py-10 px-4">
                      เลือกเมนูจากรายการด้านซ้าย
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {selectedEntries.map((entry) => (
                          <li
                            key={entry.path}
                            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-white border border-zinc-100"
                          >
                            <p className="min-w-0 flex-1 text-sm font-medium text-zinc-800 truncate">{entry.name}</p>
                            <button
                              type="button"
                              onClick={() => togglePick(entry.path)}
                              className="p-1.5 rounded-md text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                              title="ลบออกจากรายการ"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </li>
                      ))}
                    </ul>
                  )}
                </div>
              </aside>
            )}
          </div>
        )}
      </div>
    </DetailModalShell>
  );
}
