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

      <div className="relative bg-white rounded-2xl shadow-[0_22px_58px_rgba(15,23,42,0.2)] border border-orange-100 w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in">
        <div className="flex items-start justify-between px-5 sm:px-6 py-4 border-b border-orange-100 bg-gradient-to-r from-orange-50 via-white to-slate-50 gap-3">
          <div>
            <h3 className="text-lg font-black text-slate-900 mt-1">{title}</h3>
            <p className="text-xs text-slate-500 mt-1">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-orange-100 text-slate-400 hover:text-orange-700 transition-all">
            <FaXmark className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-4 bg-slate-50/70 border-b border-orange-100">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <label className="text-sm font-semibold text-slate-600 whitespace-nowrap">ค้นหาตาม</label>
            <select
              value={searchColumn}
              onChange={(e) => {
                setSearchColumn(e.target.value);
                setSelectedIdx(null);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white cursor-pointer focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none min-w-[160px]"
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
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-orange-200 focus:border-orange-300 outline-none transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearch();
                  }
                }}
              />
              <FaMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
            </div>
            <button
              onClick={handleSearch}
              className="px-5 py-2.5 rounded-xl bg-orangeUKH text-white text-sm font-bold hover:opacity-95 transition-all flex items-center justify-center gap-1.5 shadow-sm min-w-[110px]"
            >
              <FaMagnifyingGlass className="w-3 h-3" />
              ค้นหา
            </button>
          </div>
        </div>

        <div ref={tableContainerRef} className="max-h-[360px] overflow-auto bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600 text-xs uppercase tracking-wider sticky top-0 z-[1]">
              <tr>
                <th className="px-4 py-3 font-bold w-16">ลำดับ</th>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    ref={(el) => {
                      colHeaderRefs.current[col.key] = el;
                    }}
                    className={`px-4 py-3 font-bold transition-colors duration-200 ${
                      searchColumn === col.key ? 'bg-orange-200 text-orange-800' : 'bg-slate-100 text-slate-600'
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
                    className={`cursor-pointer transition-all ${selectedIdx === idx ? 'bg-orange-50 text-orange-800' : 'hover:bg-slate-50'}`}
                  >
                    <td className="px-4 py-2.5 text-slate-500 font-semibold">{(safePage - 1) * pageSize + idx + 1}</td>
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

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 sm:px-6 py-4 border-t border-orange-100 bg-slate-50/70">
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
              className="px-6 py-2 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-200 transition-all"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleConfirm}
              disabled={selectedIdx === null}
              className="bg-orangeUKH text-white px-6 py-2 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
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
