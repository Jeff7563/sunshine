import { useState, useMemo, useEffect, useRef } from 'react';
import { FaXmark } from 'react-icons/fa6';
import { TbFolder } from 'react-icons/tb';

export interface ModelLookupColumn<T = Record<string, unknown>> {
  key: keyof T & string;
  label: string;
  width?: string;
}

export interface ModelLookupProps<T extends Record<string, unknown> = Record<string, unknown>> {
  placeholder?: string;
  label?: string;
  displayFormat?: (item: T) => string;
  modalTitle?: string;
  data: T[];
  columns: ModelLookupColumn<T>[];
  value?: T | null;
  onSelect: (item: T) => void;
  onClear?: () => void;
  required?: boolean;
}

function ModelLookup<T extends Record<string, unknown>>({
  placeholder = 'เลือกข้อมูล...',
  label,
  displayFormat = (item) => String(Object.values(item)[0] ?? ''),
  modalTitle = 'เลือกข้อมูล',
  data,
  columns,
  value,
  onSelect,
  onClear,
  required = false,
}: ModelLookupProps<T>) {
  const [open, setOpen] = useState(false);
  const [searchColumn, setSearchColumn] = useState<string>(columns[0]?.key ?? '');
  const [searchText, setSearchText] = useState('');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus the search input whenever the modal opens
  useEffect(() => {
    if (open) {
      searchInputRef.current?.focus();
    }
  }, [open]);

  const filtered = useMemo(() => {
    if (!searchText) return data;
    return data.filter((row) => {
      const val = String(row[searchColumn] ?? '').toLowerCase();
      return val.includes(searchText.toLowerCase());
    });
  }, [data, searchColumn, searchText]);

  // Pagination
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const handleOpen = () => {
    setOpen(true);
    setSearchText('');
    setSelectedIdx(null);
    setSearchColumn(columns[0]?.key ?? '');
    setCurrentPage(1);
  };

  const handleClose = () => setOpen(false);

  const handleSelect = (item: T) => {
    onSelect(item);
    handleClose();
  };

  const handleRowDoubleClick = (idx: number) => {
    const row = paginatedData[idx];
    if (row) handleSelect(row);
  };

  const handleConfirm = () => {
    if (selectedIdx !== null) {
      const row = paginatedData[selectedIdx];
      if (row) handleSelect(row);
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-gray-600 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input Display */}
      <div className="flex w-full group">
        <div className="relative flex-grow">
          <div
            onClick={handleOpen}
            className="w-full h-full pl-4 py-2.5 border border-gray-200 border-r-0 rounded-l-xl text-sm cursor-pointer flex items-center"
          >
            <span className={value ? 'text-gray-900' : 'text-gray-400'}>
              {value ? displayFormat(value) : placeholder}
            </span>
          </div>
          {value && onClear && (
            <button
              type="button"
              onClick={onClear}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FaXmark className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={handleOpen}
          className="bg-orangeUKH hover:bg-orange-600 px-5 flex items-center justify-center text-white rounded-r-xl transition-all active:scale-95 border border-orangeUKH"
        >
          <TbFolder className="w-4 h-4" />
        </button>
      </div>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleClose} />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl mx-4 overflow-hidden animate-in fade-in zoom-in">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-white">
              <h3 className="text-lg font-bold text-gray-800">{modalTitle}</h3>
              <button onClick={handleClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all">
                <FaXmark className="w-4 h-4" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <label className="text-sm font-semibold text-gray-500 whitespace-nowrap">ค้นหาตาม</label>
                <select
                  value={searchColumn}
                  onChange={(e) => setSearchColumn(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white cursor-pointer focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none min-w-[140px]"
                >
                  {columns.map((col) => (
                    <option key={col.key} value={col.key}>{col.label}</option>
                  ))}
                </select>
                <div className="relative flex-1">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchText}
                    onChange={(e) => {
                      setSearchText(e.target.value);
                      setSelectedIdx(null);
                      setCurrentPage(1);
                    }}
                    placeholder="พิมพ์คำค้นหา..."
                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none transition-all"
                  />
                  <TbFolder className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            {/* Data Table */}
            <div className="max-h-[320px] overflow-auto">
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
                  {paginatedData.length === 0 ? (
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
                            ? 'bg-orange-50 text-orange-700'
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
                <div className="flex items-center gap-2">
                  <label className="text-xs text-gray-500 font-medium">แสดง</label>
                  <select
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); setSelectedIdx(null); }}
                    className="px-2 py-1 rounded text-xs border border-gray-200 bg-white cursor-pointer focus:ring-2 focus:ring-orange-200 focus:border-orange-400 outline-none transition-all"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                  <span className="text-xs text-gray-500">รายการ</span>
                </div>
                <p className="text-xs text-gray-400">
                  {totalItems} รายการ {selectedIdx !== null ? `(เลือกแถวที่ ${(safePage - 1) * pageSize + selectedIdx + 1})` : '— ดับเบิลคลิกเพื่อเลือก'}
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
                  type="button"
                  onClick={handleClose}
                  className="px-6 py-2 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={selectedIdx === null}
                  className="bg-gradient-to-r from-orange-400 to-orange-500 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ตกลง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ModelLookup;