/**
 * Dashboard Main Table Component
 *
 * ใช้สำหรับแสดงตารางข้อมูลหลักของระบบในรูปแบบ ERP Dashboard
 * รองรับฟีเจอร์ครบสำหรับหน้าจัดการข้อมูล เช่น
 *
 * - ตารางแสดงข้อมูลแบบ dynamic columns
 * - ระบบค้นหา (Search)
 * - ระบบเรียงข้อมูล (Sorting)
 * - ระบบแบ่งหน้า (Pagination)
 * - Date Filter แบบ Sidebar
 * - Header Actions / ปุ่มเพิ่มเติม
 * - Loading Skeleton
 * - Empty State
 * - Error Alert
 * - Row Click
 * - Custom Row Style
 *
 * UI Theme:
 * - McLaren Design System
 * - White / Orange / Black / Gray
 *
 * เหมาะสำหรับ:
 * - หน้ารายการข้อมูล
 * - หน้าจัดการเอกสาร
 * - หน้ารายการรถ / stock / borrow / complaint
 * - ERP Dashboard Table
 */



import React, { useState, useEffect } from 'react';
import { IconType } from 'react-icons';

import Button from '../forms/Button';
import SearchBar from '../forms/SearchBar';
import Pagination from '../navigation/Pagination';
import { TbAlertCircle, TbCalendar, TbX, TbChevronDown, TbArrowUp, TbArrowDown, TbSelector, TbSearch } from 'react-icons/tb';

// ─── Column Definition ────────────────────────────────────────────────────────
export interface ColumnDefinition<T> {
  header: React.ReactNode;
  key?: keyof T | string;
  render?: (item: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  sortable?: boolean;
}

// ─── Date Filter ──────────────────────────────────────────────────────────────
export type DateFilterMode = 'all' | 'range' | 'lt' | 'gt';

export interface DateFilterValue {
  mode: DateFilterMode;
  from?: string;   // yyyy-mm-dd
  to?: string;     // yyyy-mm-dd
  value?: string;  // สำหรับ lt/gt
}

export interface DateFilterConfig {
  value: DateFilterValue;
  onChange: (val: DateFilterValue) => void;
  /** label ที่ใช้แสดงใน filter pill */
  label?: string;
}

// ─── Props ────────────────────────────────────────────────────────────────────
export interface DashboardMainTableProps<T> {
  // Header
  title: string;
  subtitle?: string;
  icon: IconType;
  headerActions?: React.ReactNode;


  // Date filter (optional — เปิดใช้เมื่อต้องการ)
  dateFilter?: DateFilterConfig;

  // Built-in Actions
  onAsk?: () => void;
  searchConfig?: {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
  };

  // Table
  columns: ColumnDefinition<T>[];
  data: T[];
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;

  // Pagination
  pagination?: {
    currentPage: number;
    totalItems: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    pageSizeOptions?: number[];
  };
  footer?: React.ReactNode;
  isWhiteHeader?: boolean;
  rowClassName?: (item: T) => string;
  getRowStyle?: (item: T) => string;
  containerClassName?: string;
}

// ─── Helper for Custom DD/MM/YYYY Date Input ──────────────────────────────────
const FormattedDateInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}> = ({ value, onChange, placeholder = 'วว/ดด/ปปปป' }) => {
  const formatDisplay = (val: string) => {
    if (!val) return '';
    const parts = val.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return val;
  };

  const displayValue = formatDisplay(value);

  return (
    <div className="relative w-full">
      {/* Visual Text Input styled as a date picker input */}
      <input
        type="text"
        readOnly
        placeholder={placeholder}
        value={displayValue}
        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none bg-white text-gray-800 font-bold pr-10 cursor-pointer focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 shadow-sm"
      />
      {/* Native Hidden Date Input overlapping completely */}
      <input
        type="date"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      {/* Calendar Icon on the right */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
        <TbCalendar size={18} />
      </div>
    </div>
  );
};

// ─── Date Filter Dropdown ─────────────────────────────────────────────────────
// ─── Date Filter Sidebar ──────────────────────────────────────────────────────
const DateFilterSidebar: React.FC<{
  config: DateFilterConfig;
  onClose: () => void;
}> = ({ config, onClose }) => {
  const [from, setFrom] = useState(config.value.from || '');
  const [to, setTo] = useState(config.value.to || '');

  const today = new Date().toISOString().split('T')[0] ?? '';

  // Default = วันนี้ถึงวันนี้
  useEffect(() => {
    if (!config.value.from && !config.value.to) {
      setFrom(today);
      setTo(today);
    }
  }, []);

  const apply = () => {
    config.onChange({ mode: 'range', from, to });
  };

  const clear = () => {
    config.onChange({ mode: 'range', from: '', to: '' });
    setFrom('');
    setTo('');
  };

  return (
    <div className="w-72 shrink-0 border-l border-gray-100 bg-white p-5 flex flex-col justify-between animate-in slide-in-from-right duration-250">
      <div className="space-y-4">
        {/* Title & Close Icon */}
        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
          <span className="text-sm font-bold text-gray-800">กรองช่วงวันที่</span>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <TbX size={16} />
          </button>
        </div>

        {/* Inputs */}
        <div className="space-y-3">
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">จากวันที่</span>
            <FormattedDateInput value={from} onChange={setFrom} placeholder="วว/ดด/ปปปป" />
          </div>
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">ถึงวันที่</span>
            <FormattedDateInput value={to} onChange={setTo} placeholder="วว/ดด/ปปปป" />
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-4 border-t border-gray-100 mt-6">
        <button
          onClick={clear}
          className="flex-1 py-2 text-xs font-semibold text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          ล้างค่า
        </button>
        <button
          onClick={apply}
          className="flex-1 py-2 text-xs font-bold text-white bg-orange-500 rounded-lg hover:bg-orange-600 transition-colors"
        >
          ยืนยัน
        </button>
      </div>
    </div>
  );
};

// ─── Format Date Display ──────────────────────────────────────────────────────
const formatDateTH = (d?: string) => {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: '2-digit' });
  } catch { return d; }
};

const getFilterLabel = (val: DateFilterValue): string | null => {
  if (val.mode === 'range' && val.from && val.to) {
    if (val.from === val.to) return formatDateTH(val.from);
    return `${formatDateTH(val.from)} – ${formatDateTH(val.to)}`;
  }
  if (val.mode === 'lt' && val.value) return `< ${formatDateTH(val.value)}`;
  if (val.mode === 'gt' && val.value) return `> ${formatDateTH(val.value)}`;
  return null;
};

// ─── Main Component ───────────────────────────────────────────────────────────
function DashboardMainTable<T extends { id?: number | string }>({
  title,
  subtitle,
  icon,
  headerActions,
  dateFilter,
  onAsk,
  searchConfig,
  columns,
  data,
  loading = false,
  emptyMessage = 'ไม่พบข้อมูลในระบบ',
  onRowClick,
  pagination,
  footer,
  isWhiteHeader = false,
  error = null,
  rowClassName,
  getRowStyle,
  containerClassName,
}: Readonly<DashboardMainTableProps<T>>) {
  const Icon = icon;
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(null);

  const handleSort = (key?: string) => {
    if (!key) return;
    if (sortKey === key) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortKey(null);
        setSortDirection(null);
      }
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const sortedData = React.useMemo(() => {
    if (!sortKey || !sortDirection) return data;
    return [...data].sort((a, b) => {
      let aVal = (a as any)[sortKey];
      let bVal = (b as any)[sortKey];

      if (aVal === undefined || aVal === null) return 1;
      if (bVal === undefined || bVal === null) return -1;

      // Check if values are numeric
      const aNum = Number(aVal);
      const bNum = Number(bVal);
      if (!Number.isNaN(aNum) && !Number.isNaN(bNum) && aVal !== '' && bVal !== '') {
        return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
      }

      // Default string locale compare for Thai/English
      return sortDirection === 'asc'
        ? String(aVal).localeCompare(String(bVal), 'th')
        : String(bVal).localeCompare(String(aVal), 'th');
    });
  }, [data, sortKey, sortDirection]);

  const activeDateLabel = dateFilter ? getFilterLabel(dateFilter.value) : null;

  return (
    <section className={containerClassName ?? "bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm"}>

      {/* ── Header Bar ──────────────────────────────────────────────────────── */}
      <div className={`
        ${isWhiteHeader ? 'bg-white border-b border-gray-100' : 'bg-[#0A0A0A] border-b-2 border-orange-500'}
        px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4
      `}>
        {/* Left: Icon + Title */}
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg shrink-0
            ${isWhiteHeader ? 'bg-orange-50 text-orange-500' : 'bg-white/10 text-orange-400'}
          `}>
            <Icon size={22} />
          </div>
          <div>
            <h3 className={`text-base font-semibold leading-tight
              ${isWhiteHeader ? 'text-gray-900' : 'text-white'}
            `}>
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs font-normal text-gray-400 mt-0.5 tracking-wide">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right: Actions + Date Filter */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Default Actions: Ask & Search */}
          {onAsk && (
            <Button variant="secondary" icon={TbSearch} onClick={onAsk}>
              สอบถาม
            </Button>
          )}

          {searchConfig && (
            <SearchBar 
              value={searchConfig.value} 
              onChange={searchConfig.onChange} 
              placeholder={searchConfig.placeholder ?? 'ค้นหา...'} 
              width="w-64"
            />
          )}

          {/* Header Actions (custom extra actions) */}
          {headerActions && (
            <div className="flex items-center gap-3">
              {headerActions}
            </div>
          )}

          {/* Date Filter Button */}
          {dateFilter && (
            <div className="relative">
              <button
                onClick={() => setShowDatePicker(v => !v)}
                className={`
                  h-10 flex items-center gap-2 px-4 rounded-xl text-sm font-semibold
                  border transition-all shadow-sm
                  ${activeDateLabel ? 'bg-orange-500 text-white border-orange-500 hover:bg-orange-600' : ''}
                  ${(!activeDateLabel && isWhiteHeader) ? 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700' : ''}
                  ${(!activeDateLabel && !isWhiteHeader) ? 'bg-white/10 text-gray-300 border-white/20 hover:bg-white/20' : ''}
                `}
              >
                <TbCalendar size={15} />
                <span>{activeDateLabel ?? (dateFilter.label ?? 'กรองวันที่')}</span>
                {activeDateLabel ? (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); dateFilter.onChange({ mode: 'range', from: '', to: '' }); }}
                    className="ml-1 hover:text-white/70"
                  >
                    <TbX size={12} />
                  </button>
                ) : (
                  <TbChevronDown size={12} />
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Error Alert ──────────────────────────────────────────────────────── */}
      {error && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm font-medium flex items-center gap-2">
          <TbAlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ── Table & Sidebar Section ── */}
      <div className="flex gap-0 items-stretch border-t border-gray-100 relative">
        
        {/* Left Side: Table Content, Footer, Pagination */}
        <div className="flex-1 min-w-0 flex flex-col">
          
          {/* Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  {columns.map((col, idx) => {
                    const isSortable = col.key && col.sortable !== false;
                    const isCurrentSort = sortKey === col.key;

                    return (
                      <th
                        key={col.key ? String(col.key) : 'col-head-' + idx}
                        onClick={() => isSortable && handleSort(col.key as string)}
                        className={`
                          px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide
                          border-r border-gray-200 last:border-r-0 group
                          ${isSortable ? 'cursor-pointer select-none hover:bg-gray-100/70 hover:text-gray-700 transition-colors' : ''}
                          ${col.headerClassName || ''}
                          ${col.align === 'center' ? 'text-center' : ''}
                          ${col.align === 'right' ? 'text-right' : ''}
                        `}
                        style={{ width: col.width }}
                      >
                        <div className={`flex items-center gap-1.5
                          ${col.align === 'center' ? 'justify-center' : ''}
                          ${col.align === 'right' ? 'justify-end' : ''}
                          ${(!col.align || col.align === 'left') ? 'justify-start' : ''}
                        `}>
                          <span>{col.header}</span>
                          {isSortable && (
                            <span className="shrink-0">
                              {isCurrentSort ? (
                                <>
                                  {sortDirection === 'asc' && <TbArrowUp className="text-orange-500" size={14} />}
                                  {sortDirection === 'desc' && <TbArrowDown className="text-orange-500" size={14} />}
                                </>
                              ) : (
                                <TbSelector className="text-gray-300 group-hover:text-gray-400 transition-colors" size={14} />
                              )}
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {(() => {
                  if (loading) {
                    return Array.from({ length: 5 }).map((_, i) => (
                      <tr key={'loading-row-' + i} className="border-b border-gray-100">
                        {columns.map((_, ci) => (
                          <td key={'loading-col-' + i + '-' + ci} className="px-4 py-3 border-r border-gray-100 last:border-r-0">
                            <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: ci === 0 ? '60%' : '80%' }} />
                          </td>
                        ))}
                      </tr>
                    ));
                  }
                  if (data.length === 0) {
                    return (
                      <tr>
                        <td
                          colSpan={columns.length}
                          className="px-6 py-16 text-center text-gray-400 text-sm"
                        >
                          {emptyMessage}
                        </td>
                      </tr>
                    );
                  }
                  return sortedData.map((item, rowIdx) => {
                    const customClass = rowClassName?.(item) || getRowStyle?.(item) || '';
                    const isCancelled = (item as any).status === 'cancelled'
                      || (item as any).current_status === 'C'
                      || (item as any).stock_status === 'รถคืน';

                    return (
                      <tr
                        key={item.id ?? rowIdx}
                        onClick={() => onRowClick?.(item)}
                        className={`
                          border-b border-gray-100 last:border-b-0
                          transition-colors
                          ${onRowClick ? 'cursor-pointer hover:bg-orange-50/40' : ''}
                          ${isCancelled ? 'opacity-60' : ''}
                          ${customClass}
                        `}
                      >
                        {columns.map((col, colIdx) => {
                          const isFirstCol = colIdx === 0;
                          const hasCancelBar = isFirstCol && isCancelled;

                          return (
                            <td
                              key={col.key ? String(col.key) : 'col-body-' + colIdx}
                              className={`
                                px-4 py-3.5 text-sm text-gray-700
                                border-r border-gray-100 last:border-r-0
                                ${col.className || ''}
                                ${col.align === 'center' ? 'text-center' : ''}
                                ${col.align === 'right' ? 'text-right' : ''}
                                ${hasCancelBar ? 'relative pl-6' : ''}
                              `}
                            >
                              {/* Red cancel bar */}
                              {hasCancelBar && (
                                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-red-400 rounded-r" />
                              )}
                              {col.render?.(item, rowIdx)}
                              {!col.render && col.key && (item as any)[col.key]}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          {footer && (
            <div className="border-t border-gray-100 bg-gray-50/40">
              {footer}
            </div>
          )}

          {/* Pagination */}
          {pagination && (
            <Pagination
              currentPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              pageSize={pagination.pageSize}
              onPageChange={pagination.onPageChange}
              onPageSizeChange={pagination.onPageSizeChange}
              pageSizeOptions={pagination.pageSizeOptions || [10, 20, 50]}
            />
          )}

        </div>

        {/* Right Side: Date Filter Sidebar */}
        {showDatePicker && dateFilter && (
          <DateFilterSidebar
            config={dateFilter}
            onClose={() => setShowDatePicker(false)}
          />
        )}

      </div>
    </section>
  );
};

export default DashboardMainTable;
