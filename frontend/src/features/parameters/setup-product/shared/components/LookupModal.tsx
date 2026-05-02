import { useState, useMemo, useRef, useEffect } from 'react';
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
  data: Record<string, unknown>[];
  onSelect: (row: Record<string, unknown>) => void;
  onClose: () => void;
  lazy?: boolean;
}

const LookupModal = ({ open, title, columns, data, onSelect, onClose, lazy = false }: LookupModalProps) => {
  const [searchColumn, setSearchColumn] = useState(columns[0]?.key ?? '');
  const [searchText, setSearchText] = useState('');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const searchRef = useRef<HTMLInputElement>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const colHeaderRefs = useRef<Record<string, HTMLTableCellElement | null>>({});

  useEffect(() => {
    const thEl = colHeaderRefs.current[searchColumn];
    const container = tableContainerRef.current;
    if (!thEl || !container) return;
    const scrollTarget = thEl.offsetLeft - container.clientWidth / 2 + thEl.offsetWidth / 2;
    container.scrollTo({ left: Math.max(0, scrollTarget), behavior: 'smooth' });
  }, [searchColumn]);

  useEffect(() => {
    if (open) {
      setSearchText('');
      setSelectedIdx(null);
      setSearchColumn(columns[0]?.key ?? '');
      setHasSearched(false);
      setCurrentPage(1);
      setPageSize(20);
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [open, columns]);

  const filtered = useMemo(() => {
    if (lazy && !hasSearched) return [];
    if (!searchText) return data;
    return data.filter((row) => {
      const val = String(row[searchColumn] ?? '').toLowerCase();
      return val.includes(searchText.toLowerCase());
    });
  }, [data, searchColumn, searchText, lazy, hasSearched]);

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-[0_22px_58px_rgba(15,23,42,0.2)] border border-gray-200 w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in">
        <div className="flex items-center justify-between px-6 py-5 border-b-2 border-orange-500 bg-gray-950 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-900 rounded-lg border border-gray-800">
              <FaMagnifyingGlass className="text-orange-500 w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
              <p className="text-xs font-medium text-gray-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-900 rounded-xl transition-all">
            <FaXmark className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-4 bg-orange-50/20 border-b border-orange-100">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <label className="text-sm font-bold text-gray-700 whitespace-nowrap">ค้นหาตาม</label>
            <select
              value={searchColumn}
              onChange={(e) => {
                setSearchColumn(e.target.value);
                setSelectedIdx(null);
              }}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm bg-white cursor-pointer focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none font-bold text-gray-700 min-w-[160px]"
            >
              {columns.map((col) => (
                <option key={col.key} value={col.key}>
                  {col.label}
                </option>
              ))}
            </select>
            <div className="relative flex-1">
              <input
                ref={searchRef}
                type="text"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setSelectedIdx(null);
                }}
                placeholder="พิมพ์คำค้นหา..."
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-orange-200 rounded-xl text-sm focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  }
                }}
              />
              <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            </div>
            <button
              onClick={handleSearch}
              className={`px-8 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 min-w-[110px] ${
                searchText
                  ? 'bg-orange-500 text-white shadow-orange-200'
                  : 'bg-white border-2 border-gray-200 text-gray-500 hover:bg-orange-500 hover:border-orange-500 hover:text-white shadow-none hover:shadow-orange-200'
              }`}
            >
              <FaMagnifyingGlass className="w-3.5 h-3.5" />
              ค้นหา
            </button>
          </div>
        </div>

        <div ref={tableContainerRef} className="max-h-[360px] overflow-auto bg-white">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] font-bold uppercase tracking-widest sticky top-0 z-[1] border-b border-gray-100">
              <tr>
                <th className="px-4 py-4 bg-gray-50 text-gray-400 font-bold w-16">ลำดับ</th>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    ref={(el) => {
                      colHeaderRefs.current[col.key] = el;
                    }}
                    className={`px-4 py-4 font-bold transition-colors duration-200 ${
                      searchColumn === col.key
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-gray-50 text-gray-400'
                    }`}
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
                  <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-gray-400">
                    กรุณาพิมพ์คำค้นหาแล้วกดปุ่ม "ค้นหา" เพื่อแสดงข้อมูล
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-gray-400">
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
                        ? 'bg-orange-50 text-orange-800'
                        : 'hover:bg-orange-50/50'
                    }`}
                  >
                    <td className="px-4 py-3 text-gray-500 font-semibold">{(safePage - 1) * pageSize + idx + 1}</td>
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-2.5 transition-colors ${searchColumn === col.key ? 'bg-orange-50 font-medium text-orange-900' : ''}`}
                      >
                        {String(row[col.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 sm:px-6 py-4 border-t border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500 font-medium">แสดง</label>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); setSelectedIdx(null); }}
                className="px-2 py-1 rounded text-xs border border-slate-200 bg-white cursor-pointer focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none transition-all"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <span className="text-xs text-slate-500">รายการ</span>
            </div>
            <p className="text-xs text-slate-500">
              {totalItems} รายการ{' '}
              {selectedIdx !== null
                ? `(เลือกแถวที่ ${(safePage - 1) * pageSize + selectedIdx + 1})`
                : '— ดับเบิลคลิกเพื่อเลือก'}
            </p>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    setSelectedIdx(null);
                  }}
                  disabled={safePage <= 1}
                  className="px-2 py-1 rounded text-xs text-slate-500 hover:bg-slate-200 disabled:opacity-30 transition-all"
                >
                  ‹ ก่อนหน้า
                </button>
                <span className="text-xs text-slate-500 px-2">หน้า {safePage}/{totalPages}</span>
                <button
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    setSelectedIdx(null);
                  }}
                  disabled={safePage >= totalPages}
                  className="px-2 py-1 rounded text-xs text-slate-500 hover:bg-slate-200 disabled:opacity-30 transition-all"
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
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-2 rounded-xl text-sm font-bold shadow-lg shadow-orange-200/50 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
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
