/**
 * DashboardMainTable — ERP-style data table with column dividers & date filter
 * McLaren Color System: White 70% / Orange 20% / Black 5% / Gray 5%
 *
 * Features:
 *  - Column dividers เพื่ออ่านง่าย
 *  - Date filter icon (ปฏิทิน) ใน header → เลือก from/to + น้อยกว่า/มากกว่า
 *  - Header แบบ Dark bar (bg-[#0A0A0A]) สอดคล้อง McLaren
 *  - Pagination built-in
 */

import React, { useState, useRef, useEffect } from 'react';
import { IconType } from 'react-icons';
import { ActionType } from './types';
import { Pagination } from './';
import { TbAlertCircle, TbCalendar, TbX, TbChevronDown } from 'react-icons/tb';

// ─── Column Definition ────────────────────────────────────────────────────────
export interface ColumnDefinition<T> {
  header: React.ReactNode;
  key?: keyof T | string;
  render?: (item: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

// ─── Date Filter ──────────────────────────────────────────────────────────────
export type DateFilterMode = 'range' | 'lt' | 'gt';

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
  allowedActions?: ActionType[];

  // Date filter (optional — เปิดใช้เมื่อต้องการ)
  dateFilter?: DateFilterConfig;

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
}

// ─── Date Filter Dropdown ─────────────────────────────────────────────────────
const DateFilterDropdown: React.FC<{
  config: DateFilterConfig;
  onClose: () => void;
}> = ({ config, onClose }) => {
  const [mode, setMode] = useState<DateFilterMode>(config.value.mode || 'range');
  const [from, setFrom] = useState(config.value.from || '');
  const [to, setTo] = useState(config.value.to || '');
  const [singleVal, setSingleVal] = useState(config.value.value || '');

  const today = new Date().toISOString().split('T')[0] ?? '';

  // Default = วันนี้ถึงวันนี้
  useEffect(() => {
    if (!config.value.from && !config.value.to && !config.value.value) {
      setFrom(today);
      setTo(today);
    }
  }, []);

  const apply = () => {
    if (mode === 'range') {
      config.onChange({ mode, from, to });
    } else {
      config.onChange({ mode, value: singleVal });
    }
    onClose();
  };

  const clear = () => {
    config.onChange({ mode: 'range', from: '', to: '' });
    setFrom('');
    setTo('');
    setSingleVal('');
    onClose();
  };

  return (
    <div className="absolute right-0 top-full mt-2 z-50 w-80 bg-white rounded-xl border border-gray-200 shadow-xl shadow-gray-200/60 overflow-hidden">
      {/* Mode Tabs */}
      <div className="flex border-b border-gray-100">
        {([
          { key: 'range', label: 'ช่วงวันที่' },
          { key: 'lt',    label: '< น้อยกว่า' },
          { key: 'gt',    label: '> มากกว่า' },
        ] as { key: DateFilterMode; label: string }[]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setMode(tab.key)}
            className={`flex-1 py-2.5 text-xs font-semibold transition-colors
              ${mode === tab.key
                ? 'text-orange-600 bg-orange-50 border-b-2 border-orange-500'
                : 'text-gray-400 hover:text-gray-600'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Fields */}
      <div className="p-4 space-y-3">
        {mode === 'range' ? (
          <>
            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1 block">จากวันที่</label>
              <input
                type="date"
                value={from}
                onChange={e => setFrom(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-gray-800"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1 block">ถึงวันที่</label>
              <input
                type="date"
                value={to}
                onChange={e => setTo(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-gray-800"
              />
            </div>
          </>
        ) : (
          <div>
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1 block">
              {mode === 'lt' ? 'น้อยกว่าวันที่' : 'มากกว่าวันที่'}
            </label>
            <input
              type="date"
              value={singleVal}
              onChange={e => setSingleVal(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-gray-800"
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 px-4 pb-4">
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
const DashboardMainTable = <T extends { id?: number | string }>({
  title,
  subtitle,
  icon,
  headerActions,
  dateFilter,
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
}: DashboardMainTableProps<T>) => {
  const Icon = icon;
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  // ปิด dropdown เมื่อคลิกนอก
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const activeDateLabel = dateFilter ? getFilterLabel(dateFilter.value) : null;

  return (
    <section className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">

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
          {/* Header Actions (search, filter tabs, etc.) */}
          {headerActions && (
            <div className="flex items-center gap-3">
              {headerActions}
            </div>
          )}

          {/* Date Filter Button */}
          {dateFilter && (
            <div className="relative" ref={datePickerRef}>
              <button
                onClick={() => setShowDatePicker(v => !v)}
                className={`
                  flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold
                  border transition-all
                  ${activeDateLabel
                    ? 'bg-orange-500 text-white border-orange-500 hover:bg-orange-600'
                    : isWhiteHeader
                      ? 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'
                      : 'bg-white/10 text-gray-300 border-white/20 hover:bg-white/20'
                  }
                `}
              >
                <TbCalendar size={15} />
                <span>{activeDateLabel ?? (dateFilter.label ?? 'กรองวันที่')}</span>
                {activeDateLabel ? (
                  <span
                    role="button"
                    onClick={(e) => { e.stopPropagation(); dateFilter.onChange({ mode: 'range', from: '', to: '' }); }}
                    className="ml-1 hover:text-white/70"
                  >
                    <TbX size={12} />
                  </span>
                ) : (
                  <TbChevronDown size={12} />
                )}
              </button>

              {showDatePicker && (
                <DateFilterDropdown
                  config={dateFilter}
                  onClose={() => setShowDatePicker(false)}
                />
              )}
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

      {/* ── Table ────────────────────────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`
                    px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide
                    border-r border-gray-200 last:border-r-0
                    ${col.headerClassName || ''}
                    ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''}
                  `}
                  style={{ width: col.width }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              // Loading rows
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-100">
                  {columns.map((_, ci) => (
                    <td key={ci} className="px-4 py-3 border-r border-gray-100 last:border-r-0">
                      <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: ci === 0 ? '60%' : '80%' }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-16 text-center text-gray-400 text-sm"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item, rowIdx) => {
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
                          key={colIdx}
                          className={`
                            px-4 py-3.5 text-sm text-gray-700
                            border-r border-gray-100 last:border-r-0
                            ${col.className || ''}
                            ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''}
                            ${hasCancelBar ? 'relative pl-6' : ''}
                          `}
                        >
                          {/* Red cancel bar */}
                          {hasCancelBar && (
                            <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-red-400 rounded-r" />
                          )}
                          {col.render
                            ? col.render(item, rowIdx)
                            : col.key
                              ? (item as any)[col.key]
                              : null}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      {footer && (
        <div className="border-t border-gray-100 bg-gray-50/40">
          {footer}
        </div>
      )}

      {/* ── Pagination ───────────────────────────────────────────────────────── */}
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
    </section>
  );
};

export default DashboardMainTable;
