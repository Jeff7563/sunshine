import { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaMagnifyingGlass, FaXmark } from 'react-icons/fa6';

export interface LookupColumn {
  key: string;
  label: string;
  width?: string;
}

export interface LookupModalProps {
  open: boolean;
  title: string;
  columns: LookupColumn[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSelect: (row: any) => void;
  onClose: () => void;
  /** column key ที่จะ return กลับเป็น display text */
  displayKey?: string;
  /** lazy mode: ไม่แสดงข้อมูลจนกว่าจะกดค้นหา (ป้องกัน data overload) */
  lazy?: boolean;
  /** row id ที่ต้องการ highlight เมื่อเปิด modal */
  selectedRowId?: number | string | null;
  /** เลือกจากการคลิกแถวครั้งเดียวแล้วปิด modal ทันที */
  selectOnRowClick?: boolean;
}

const PAGE_SIZE = 20;

const LookupModal = ({
  open,
  title,
  columns,
  data,
  onSelect,
  onClose,
  displayKey,
  lazy = false,
  selectedRowId = null,
  selectOnRowClick = false,
}: LookupModalProps) => {
  const [searchColumn, setSearchColumn] = useState(columns[0]?.key ?? '');
  const [searchText, setSearchText] = useState('');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const searchRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setSearchText('');
      setSearchColumn(columns[0]?.key ?? '');
      setHasSearched(false);
      setCurrentPage(1);
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [open, columns]);

  const filtered = useMemo(() => {
    // In lazy mode, don't show data until user has searched
    if (lazy && !hasSearched) return [];
    if (!data) return [];
    if (!searchText) return data;
    return data.filter((row) => {
      const val = String(row[searchColumn] ?? '').toLowerCase();
      return val.includes(searchText.toLowerCase());
    });
  }, [data, searchColumn, searchText, lazy, hasSearched]);

  // Pagination
  const totalItems = (filtered || []).length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  useEffect(() => {
    if (!open) return;
    if (selectedRowId === null || selectedRowId === undefined) {
      setSelectedIdx(null);
      return;
    }

    const nextIdx = paginatedData.findIndex((row) => String(row.id ?? '') === String(selectedRowId));
    setSelectedIdx(nextIdx >= 0 ? nextIdx : null);
  }, [open, paginatedData, selectedRowId]);

  const handleSearch = () => {
    setHasSearched(true);
    setSelectedIdx(null);
    setCurrentPage(1);
  };

  const handleConfirm = () => {
    if (selectedIdx !== null && paginatedData[selectedIdx]) {
      onSelect(paginatedData[selectedIdx]);
    }
    onClose();
  };

  const handleRowDoubleClick = (idx: number) => {
    const row = paginatedData[idx];
    if (row) {
      onSelect(row);
      onClose();
    }
  };

  const handleRowClick = (idx: number) => {
    const row = paginatedData[idx];
    setSelectedIdx(idx);
    if (selectOnRowClick && row) {
      onSelect(row);
      onClose();
    }
  };

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[50000] flex items-center justify-center p-2 sm:p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative flex max-h-[90vh] w-full max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl animate-in fade-in zoom-in duration-200 sm:max-w-4xl lg:max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-accent-50 to-white px-4 py-4 sm:px-6">
          <h3 className="pr-4 text-base font-semibold text-gray-800 sm:text-lg">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all">
            <FaXmark className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="border-b border-gray-100 bg-gray-50/50 px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="text-sm font-semibold text-gray-500 whitespace-nowrap">ค้นหาตาม</label>
            <select
              value={searchColumn}
              onChange={(e) => setSearchColumn(e.target.value)}
              className="min-w-0 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none transition-all focus:border-accent-400 focus:ring-2 focus:ring-accent-200 sm:min-w-[180px]"
            >
              {columns.map((col) => (
                <option key={col.key} value={col.key}>{col.label}</option>
              ))}
            </select>
            <div className="relative w-full flex-1">
              <input
                ref={searchRef}
                type="text"
                value={searchText}
                onChange={(e) => { setSearchText(e.target.value); setSelectedIdx(null); }}
                placeholder="พิมพ์คำค้นหา..."
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-accent-200 focus:border-accent-400 outline-none transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  }
                }}
              />
              <FaMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
            </div>
            <button
              onClick={handleSearch}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-accent-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-accent-600 sm:flex-none"
            >
              <FaMagnifyingGlass className="w-3 h-3" />
              ค้นหา
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="flex-1 overflow-auto">
          <table className="min-w-[860px] w-full table-auto text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider sticky top-0">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-3 py-3 font-semibold align-top whitespace-normal break-words sm:px-4"
                    style={col.width ? { width: col.width } : undefined}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {lazy && !hasSearched ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400">
                    กรุณาพิมพ์คำค้นหาแล้วกดปุ่ม "ค้นหา" เพื่อแสดงข้อมูล
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400">
                    ไม่พบข้อมูล
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, idx) => (
                  <tr
                    key={idx}
                    onClick={() => handleRowClick(idx)}
                    onDoubleClick={() => handleRowDoubleClick(idx)}
                    className={`cursor-pointer transition-all ${
                      selectedIdx === idx
                        ? 'bg-accent-50 text-accent-700'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="px-3 py-2.5 align-top whitespace-normal break-words sm:px-4">
                        {String(row[col.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer with pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-100 bg-gray-50/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <p className="text-xs text-gray-400">
              {totalItems} รายการ {selectedIdx !== null ? `(เลือกแถวที่ ${(safePage - 1) * PAGE_SIZE + selectedIdx + 1})` : selectOnRowClick ? '— คลิกเพื่อเลือก' : '— ดับเบิลคลิกเพื่อเลือก'}
            </p>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); setSelectedIdx(null); }}
                  disabled={safePage <= 1}
                  className="px-2 py-1 rounded text-xs text-gray-500 hover:bg-gray-200 disabled:opacity-30 transition-all"
                >
                  ‹ ก่อนหน้า
                </button>
                <span className="text-xs text-gray-500 px-2">
                  หน้า {safePage}/{totalPages}
                </span>
                <button
                  onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); setSelectedIdx(null); }}
                  disabled={safePage >= totalPages}
                  className="px-2 py-1 rounded text-xs text-gray-500 hover:bg-gray-200 disabled:opacity-30 transition-all"
                >
                  ถัดไป ›
                </button>
              </div>
            )}
          </div>
          <div className="flex w-full gap-3 sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 rounded-xl px-6 py-2 text-sm font-semibold text-gray-500 transition-all hover:bg-gray-100 sm:flex-none"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirm}
              disabled={selectedIdx === null}
              className="flex-1 rounded-xl bg-gradient-to-r from-accent-400 to-accent-500 px-6 py-2 text-sm font-semibold text-white shadow-md transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
            >
              ตกลง
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default LookupModal;
