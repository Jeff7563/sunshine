import { useState, useMemo, useRef, useEffect } from 'react';
import { FaMagnifyingGlass, FaXmark } from 'react-icons/fa6';
import { TbMaximize, TbMinimize } from 'react-icons/tb';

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
}

const PAGE_SIZE = 20;

const LookupModal = ({ open, title, columns, data, onSelect, onClose, lazy = false }: LookupModalProps) => {
  const [searchColumn, setSearchColumn] = useState(columns[0]?.key ?? '');
  const [searchText, setSearchText] = useState('');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setSearchText('');
      setSelectedIdx(null);
      setSearchColumn(columns[0]?.key ?? '');
      setHasSearched(false);
      setCurrentPage(1);
      setIsFullscreen(false);
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [open, columns]);

  const filtered = useMemo(() => {
    // In lazy mode, don't show data until user has searched
    if (lazy && !hasSearched) return [];
    if (!searchText) return data;
    return data.filter((row) => {
      const val = String(row[searchColumn] ?? '').toLowerCase();
      return val.includes(searchText.toLowerCase());
    });
  }, [data, searchColumn, searchText, lazy, hasSearched]);

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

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

  if (!open) return null;

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center ${isFullscreen ? 'p-0' : ''}`}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className={`relative bg-white shadow-2xl border border-gray-200 w-full overflow-hidden animate-in fade-in zoom-in flex flex-col ${
        isFullscreen
          ? 'h-full max-h-none max-w-none rounded-none'
          : 'max-w-2xl mx-4 rounded-2xl'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-accent-50 to-white">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all"
              aria-label={isFullscreen ? 'ออกจากโหมดเต็มจอ' : 'ขยายเต็มจอ'}
            >
              {isFullscreen ? <TbMinimize className="w-4 h-4" /> : <TbMaximize className="w-4 h-4" />}
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all">
              <FaXmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-gray-500 whitespace-nowrap">ค้นหาตาม</label>
            <select
              value={searchColumn}
              onChange={(e) => setSearchColumn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white cursor-pointer focus:ring-2 focus:ring-accent-200 focus:border-accent-400 outline-none min-w-[140px]"
            >
              {columns.map((col) => (
                <option key={col.key} value={col.key}>{col.label}</option>
              ))}
            </select>
            <div className="relative flex-1">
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
              className="px-4 py-2 rounded-lg bg-accent-500 text-white text-sm font-bold hover:bg-accent-600 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <FaMagnifyingGlass className="w-3 h-3" />
              ค้นหา
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className={`overflow-auto ${isFullscreen ? 'flex-1 min-h-0' : 'max-h-[320px]'}`}>
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider sticky top-0">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-3 font-bold" style={col.width ? { width: col.width } : undefined}>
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
                    onClick={() => setSelectedIdx(idx)}
                    onDoubleClick={() => handleRowDoubleClick(idx)}
                    className={`cursor-pointer transition-all ${
                      selectedIdx === idx
                        ? 'bg-accent-50 text-accent-700'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-2.5">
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
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-4">
            <p className="text-xs text-gray-400">
              {totalItems} รายการ {selectedIdx !== null ? `(เลือกแถวที่ ${(safePage - 1) * PAGE_SIZE + selectedIdx + 1})` : '— ดับเบิลคลิกเพื่อเลือก'}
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
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirm}
              disabled={selectedIdx === null}
              className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ตกลง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LookupModal;
