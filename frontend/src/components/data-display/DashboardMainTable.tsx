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
 * UI Theme (default):
 * - White ERP card สอดคล้อง FormSection / หน้า setup
 * - icon chip primary-50 + border primary-100
 * - ส่ง isWhiteHeader={false} เมื่อต้องการ header ดำแบบเดิม
 *
 * เหมาะสำหรับ:
 * - หน้ารายการข้อมูล
 * - หน้าจัดการเอกสาร
 * - หน้ารายการรถ / stock / borrow / complaint
 * - ERP Dashboard Table
 */



import React, { useState, useEffect } from 'react';
import { IconType } from 'react-icons';
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate';

import Button from '../forms/Button';
import SearchBar from '../forms/SearchBar';
import Pagination from '../navigation/Pagination';
import { TbAlertCircle, TbCalendar, TbX, TbChevronDown, TbSearch } from 'react-icons/tb';
import DataGrid from './DataGrid';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

// ─── Column Definition ────────────────────────────────────────────────────────
export interface ColumnDefinition<T> {
  header: React.ReactNode;
  key?: keyof T | string;
  id?: keyof T | string; // Support id as an alias for key
  render?: (item: T, index: number) => React.ReactNode;
  accessor?: (item: T, index: number) => React.ReactNode; // Support accessor as an alias for render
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
  title?: string;
  subtitle?: string;
  icon?: IconType;
  headerActions?: React.ReactNode;
  preSearchActions?: React.ReactNode;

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
  emptyMessage?: React.ReactNode;
  onRowClick?: (item: T) => void;
  onRowDoubleClick?: (item: T) => void;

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
  
  /**
   * ข้อมูลสรุปที่จะแสดงในแถวสุดท้าย (tfoot) ของตาราง
   * ใช้ Object โดยให้ key ตรงกับ col.key 
   * หากคอลัมน์ไหนไม่ส่งมาก็จะถูกปล่อยว่างไว้
   * 
   * ตัวอย่าง:
   * summaryRow={{
   *   documentNo: 'รวมทั้งหมด',
   *   transferDoc: '50 ใบ',
   *   transferredGoods: '120 ชิ้น'
   * }}
   */
  summaryRow?: Partial<Record<keyof T | string, React.ReactNode>>;
  /** Allow drag-and-drop column header reordering */
  enableColumnReorder?: boolean;
  onColumnOrderChange?: (orderedKeys: string[]) => void;
  controlledSort?: {
    sortKey: string | null;
    sortDirection: 'asc' | 'desc' | null;
    onSortChange: (key: string) => void;
  };
  /** Whether a row currently shows its expanded detail row (default: none expanded) */
  isRowExpanded?: (item: T) => boolean;
  /** Extra full-width row rendered right below a row when isRowExpanded(item) is true */
  renderExpandedRow?: (item: T, index: number) => React.ReactNode;
}

// ─── Helper for Custom DD/MM/YYYY Date Input ──────────────────────────────────
const FormattedDateInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}> = ({ value, onChange, placeholder = 'วว/ดด/ปปปป' }) => {
  // ต้องมีสิทธิ์ RBAC action EDIT_DATE ของเมนูปัจจุบันถึงแก้วันที่ได้
  const canEditDate = useCanEditDate();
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
        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none bg-white text-gray-800 font-normal pr-10 cursor-pointer focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 shadow-sm"
      />
      {/* Native Hidden Date Input overlapping completely */}
      <input
        type="date"
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={!canEditDate}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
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
  }, [config.value.from, config.value.to, today]);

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
          className="flex-1 py-2 text-xs font-bold text-white bg-primary-500 rounded-lg hover:bg-primary-600 transition-colors"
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
function DashboardMainTable<T extends object>({
  title,
  subtitle,
  icon,
  headerActions,
  preSearchActions,
  dateFilter,
  onAsk,
  searchConfig,
  columns,
  data,
  loading = false,
  emptyMessage = 'ไม่พบข้อมูลในระบบ',
  onRowClick,
  onRowDoubleClick,
  pagination,
  footer,
  isWhiteHeader = true,
  error = null,
  rowClassName,
  getRowStyle,
  containerClassName,
  summaryRow,
  enableColumnReorder,
  onColumnOrderChange,
  controlledSort,
  isRowExpanded,
  renderExpandedRow,
}: Readonly<DashboardMainTableProps<T>>) {
  const Icon = icon;
  const [showDatePicker, setShowDatePicker] = useState(false);
  const activeDateLabel = dateFilter ? getFilterLabel(dateFilter.value) : null;

  return (
    <section className={containerClassName ?? "bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm"}>

      {/* ── Header Bar ──────────────────────────────────────────────────────── */}
      <div className={`
        ${isWhiteHeader ? 'bg-white border-b border-gray-100' : 'bg-[#0A0A0A]'}
        px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4
      `}>
        {/* Left: Icon + Title */}
        <div className="flex items-center gap-3">
          {Icon && (
            <div className={`shrink-0
              ${isWhiteHeader
                ? 'p-1.5 rounded-lg bg-primary-50 border border-primary-100 text-primary-500'
                : 'p-2.5 rounded-lg bg-white/10 text-primary-400'}
            `}>
              <Icon size={isWhiteHeader ? 16 : 22} />
            </div>
          )}
          <div>
            {title && (
              <SectionTitle as="h3" className={`font-semibold leading-tight tracking-tight
                ${isWhiteHeader ? 'text-[15px] text-gray-900' : 'text-base text-white'}
              `}>
                {title}
              </SectionTitle>
            )}
            {subtitle && (
              <BodyText className="text-xs font-normal text-gray-400 mt-0.5 tracking-wide">
                {subtitle}
              </BodyText>
            )}
          </div>
        </div>

        {/* Right: Actions + Date Filter */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Pre-Search Actions (like Radio buttons) */}
          {preSearchActions && (
            <div className="flex items-center gap-3">
              {preSearchActions}
            </div>
          )}

          {/* Default Actions: Ask & Search */}
          {onAsk && (
            <Button 
              variant={isWhiteHeader ? "secondary" : "outline"} 
              className={!isWhiteHeader ? "!bg-white !text-gray-900 !border-transparent hover:!bg-gray-50" : ""}
              icon={TbSearch} 
              onClick={onAsk}
            >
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
                  ${activeDateLabel ? 'bg-primary-500 text-white border-primary-500 hover:bg-primary-600' : ''}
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
      <div className="flex gap-0 items-stretch border-t border-gray-100 relative flex-1 min-h-0">
        
        {/* Left Side: Table Content, Footer, Pagination */}
        <div className="grow min-w-0 flex flex-col flex-1">
          
          {/* Table */}
          <div className="overflow-x-auto grow flex flex-col flex-1 min-h-0">
            {loading ? (
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {columns.map((col, idx) => (
                      <th
                        key={col.key ? String(col.key) : 'col-head-skeleton-' + idx}
                        className={`px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide border-r border-gray-200 last:border-r-0 ${col.headerClassName || ''}`}
                        style={{ width: col.width }}
                      >
                        {col.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <tr key={'loading-row-' + i} className="border-b border-gray-100">
                      {columns.map((col, ci) => (
                        <td key={'loading-col-' + i + '-' + ci} className={`px-4 py-3 border-r border-gray-100 last:border-r-0 ${col.className || ''}`}>
                          <div className="h-4 bg-gray-100 rounded animate-pulse" style={{ width: ci === 0 ? '60%' : '80%' }} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <DataGrid
                containerClassName="grow"
                columns={columns.map((col, colIdx) => ({
                  key: col.key || col.id,
                  header: col.header,
                  align: col.align,
                  sortable: col.sortable,
                  width: col.width,
                  headerClassName: col.headerClassName || 'bg-gray-50 text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                  className: (item: T) => {
                    const isCancelled = (item as any).status === 'cancelled' || (item as any).current_status === 'C' || (item as any).stock_status === 'รถคืน';
                    const hasCancelBar = colIdx === 0 && isCancelled;
                    let baseClass = col.className || '';
                    if (hasCancelBar) {
                      baseClass += ' relative pl-6 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:bg-red-400 before:rounded-r';
                    }
                    return baseClass;
                  },
                  render: col.render || col.accessor
                }))}
                data={data}
                emptyMessage={emptyMessage}
                onRowClick={onRowClick}
                onRowDoubleClick={onRowDoubleClick}
                rowClassName={(item: T) => {
                  const isCancelled = (item as any).status === 'cancelled' || (item as any).current_status === 'C' || (item as any).stock_status === 'รถคืน';
                  const customClass = rowClassName?.(item) || getRowStyle?.(item) || '';
                  return `transition-colors ${onRowClick || onRowDoubleClick ? 'hover:bg-primary-50/40' : ''} ${isCancelled ? 'opacity-60' : ''} ${customClass}`;
                }}
                summaryRow={summaryRow}
                enableColumnReorder={enableColumnReorder}
                onColumnOrderChange={onColumnOrderChange}
                controlledSort={controlledSort}
                isRowExpanded={isRowExpanded}
                renderExpandedRow={renderExpandedRow}
              />
            )}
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
