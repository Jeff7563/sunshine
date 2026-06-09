//// Lookup Modal Component
//// ใช้สำหรับแสดง popup/modal เพื่อค้นหา เลือก และคืนค่าข้อมูลกลับไปยังฟอร์ม
//// รองรับการค้นหา ตารางข้อมูล pagination และเลือกข้อมูลจากรายการ

import { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaMagnifyingGlass, FaXmark, FaSort, FaSortUp, FaSortDown } from 'react-icons/fa6';
import { TbFolder } from 'react-icons/tb';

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

  /** lazy mode: ไม่แสดงข้อมูลจนกว่าจะกดค้นหา (ป้องกัน data overload) */
  lazy?: boolean;
  /** row id ที่ต้องการ highlight เมื่อเปิด modal */
  selectedRowId?: number | string | null;
  /** เลือกจากการคลิกแถวครั้งเดียวแล้วปิด modal ทันที */
  selectOnRowClick?: boolean;
  /** Custom UI for advanced filtering rendered above the table */
  advancedFilters?: React.ReactNode;
}

const PAGE_SIZE = 10;

const LookupModal = ({
  open,
  title,
  columns = [],
  data = [],
  onSelect,
  onClose,
  lazy = false,
  selectedRowId = null,
  selectOnRowClick = false,
  advancedFilters,
}: LookupModalProps) => {
  const [searchColumn, setSearchColumn] = useState(columns[0]?.key ?? '');
  const [searchText, setSearchText] = useState('');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setSearchText('');
      setSearchColumn(columns[0]?.key ?? '');
      setHasSearched(false);
      setCurrentPage(1);
      setSortConfig(null);
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [open, columns]);

  const filtered = useMemo(() => {
    // In lazy mode, don't show data until user has searched
    if (lazy && !hasSearched) return [];
    if (!data) return [];
    
    let result = [...data];
    if (searchText) {
      result = result.filter((row) => {
        const val = String(row[searchColumn] ?? '').toLowerCase();
        return val.includes(searchText.toLowerCase());
      });
    }

    if (sortConfig) {
      result.sort((a, b) => {
        const aVal = String(a[sortConfig.key] ?? '').toLowerCase();
        const bVal = String(b[sortConfig.key] ?? '').toLowerCase();
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [data, searchColumn, searchText, lazy, hasSearched, sortConfig]);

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

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig?.key === key && sortConfig?.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig?.key === key && sortConfig?.direction === 'desc') {
      setSortConfig(null);
      return;
    }
    setSortConfig({ key, direction });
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
    setSelectedIdx(idx);
    if (selectOnRowClick) {
      onSelect(paginatedData[idx]);
      onClose();
    }
  };

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-950/80 backdrop-blur-md" 
        onClick={onClose}
        onKeyDown={(e) => { if (e.key === 'Enter') onClose(); }}
      />

      {/* Modal - Exact V4 uiup Style */}
      <div className="relative z-10 w-full max-w-[1200px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-orange-500 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-gray-900 rounded-lg border border-gray-800">
              <TbFolder className="text-orange-500" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white tracking-tight">{title}</h3>
              <p className="text-sm font-semibold text-gray-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-900 rounded-xl"
          >
            <FaXmark size={20} />
          </button>
        </div>

        {/* Advanced Filters (if any) */}
        {advancedFilters && (
          <div className="bg-gray-50 border-b border-gray-200">
            {advancedFilters}
          </div>
        )}

        {/* Search Bar */}
        <div className="p-6 bg-orange-50/20 border-b border-orange-100 flex items-center gap-4 shrink-0">
          <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">ค้นหาตาม</span>
          <select
            value={searchColumn}
            onChange={(e) => { setSearchColumn(e.target.value); setSearchText(''); setSelectedIdx(null); }}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-orange-500/20 cursor-pointer"
          >
            {columns.map((col) => (
              <option key={col.key} value={col.key}>{col.label}</option>
            ))}
          </select>
          <div className="flex-1 relative">
            <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              ref={searchRef}
              type="text"
              value={searchText}
              onChange={(e) => { setSearchText(e.target.value); setSelectedIdx(null); }}
              placeholder="พิมพ์คำค้นหา..."
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-orange-200 rounded-xl text-sm font-semibold focus:ring-4 focus:ring-orange-500/10 outline-none"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <button 
            onClick={handleSearch}
            className={`px-8 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 ${
              searchText.trim()
                ? 'bg-orange-500 text-white border border-orange-500'
                : 'bg-white border-2 border-gray-200 text-gray-500 hover:bg-orange-500 hover:border-orange-500 hover:text-white'
            }`}
          >
            <FaMagnifyingGlass size={18} /> ค้นหา
          </button>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-20">
              <tr className="bg-gray-50 text-sm font-medium text-gray-500 uppercase tracking-wider border-b border-gray-100">
                <th className="px-6 py-4 w-20 text-center">ลำดับ</th>
                {columns.map((col) => (
                  <th 
                    key={col.key} 
                    className={`px-6 py-4 cursor-pointer whitespace-nowrap hover:bg-gray-100 transition-colors ${searchColumn === col.key ? 'bg-orange-100 text-orange-700' : ''}`}
                    style={col.width ? { width: col.width } : undefined}
                    onClick={() => handleSort(col.key)}
                  >
                    <div className="flex items-center gap-1.5">
                      {col.label}
                      <span className="text-gray-400 flex flex-col justify-center text-[10px]">
                        {sortConfig?.key !== col.key && <FaSort className="opacity-30 text-sm" />}
                        {sortConfig?.key === col.key && sortConfig.direction === 'asc' && <FaSortUp className="text-orange-500 text-sm" />}
                        {sortConfig?.key === col.key && sortConfig.direction === 'desc' && <FaSortDown className="text-orange-500 text-sm" />}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 bg-white">
              {lazy && !hasSearched && (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-24 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="p-4 bg-orange-50 text-orange-400 rounded-full">
                        <FaMagnifyingGlass size={32} />
                      </div>
                      <p className="text-gray-400 font-semibold text-sm tracking-tight uppercase">กรุณาพิมพ์คำค้นหาแล้วกดปุ่ม "ค้นหา" เพื่อแสดงข้อมูล</p>
                    </div>
                  </td>
                </tr>
              )}
              {(!lazy || hasSearched) && paginatedData.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-24 text-center text-sm text-gray-400 font-medium italic">
                    ไม่พบข้อมูลที่ค้นหา
                  </td>
                </tr>
              )}
              {(!lazy || hasSearched) && paginatedData.length > 0 && paginatedData.map((row, idx) => {
                const uniqueKey = row && columns.length > 0 ? String(row[columns[0].key] || idx) + '-' + idx : `row-${idx}`;
                return (
                  <tr
                    key={uniqueKey}
                    onClick={() => handleRowClick(idx)}
                    onDoubleClick={() => handleRowDoubleClick(idx)}
                    className={`group cursor-pointer ${
                      selectedIdx === idx
                        ? 'bg-orange-100/30'
                        : 'hover:bg-orange-50/50'
                    }`}
                  >
                    <td className="px-6 py-4 text-sm text-gray-400 font-semibold text-center tabular-nums whitespace-nowrap">
                      {(safePage - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    {columns.map((col) => (
                      <td 
                        key={col.key} 
                        className={`px-6 py-4 text-sm font-semibold whitespace-nowrap ${
                          searchColumn === col.key 
                            ? 'bg-orange-50/40 text-orange-600' 
                            : 'text-gray-700'
                        } group-hover:text-orange-600`}
                      >
                        {String(row[col.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-6">
            <span className="text-gray-400 font-semibold text-sm">
              {totalItems} รายการ {(() => {
                if (selectedIdx !== null) return `— เลือกรายการที่ ${(safePage - 1) * PAGE_SIZE + selectedIdx + 1}`;
                return selectOnRowClick ? '— คลิกเพื่อเลือก' : '— ดับเบิลคลิกเพื่อเลือก';
              })()}
            </span>
            
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 ml-4">
                <button
                  onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); setSelectedIdx(null); }}
                  disabled={safePage <= 1}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-orange-500 disabled:opacity-30"
                >
                  <FaMagnifyingGlass className="rotate-180" size={12} />
                </button>
                <span className="text-sm font-semibold text-gray-700 min-w-[3rem] text-center">
                  {safePage} / {totalPages}
                </span>
                <button
                  onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); setSelectedIdx(null); }}
                  disabled={safePage >= totalPages}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-orange-500 disabled:opacity-30"
                >
                  <FaMagnifyingGlass size={12} />
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button 
              onClick={onClose} 
              className="px-6 py-2 text-base font-semibold text-gray-500 hover:bg-gray-100 rounded-xl"
            >
              ยกเลิก
            </button>
            <button 
              onClick={handleConfirm}
              disabled={selectedIdx === null}
              className={`px-10 py-2.5 rounded-xl text-base font-semibold ${
                selectedIdx === null
                  ? 'bg-orange-200 text-white cursor-not-allowed'
                  : 'bg-orange-500 text-white border border-orange-400'
              }`}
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
