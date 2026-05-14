import React from 'react';
import { IconType } from 'react-icons';
import { ActionType } from './types';
import { Pagination } from './';
import { TbAlertCircle } from 'react-icons/tb';


export interface ColumnDefinition<T> {
  header: React.ReactNode;
  key?: keyof T | string;
  render?: (item: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

export interface DashboardMainTableProps<T> {
  // Header Props
  title: string;
  subtitle?: string;
  icon: IconType;
  headerActions?: React.ReactNode;
  allowedActions?: ActionType[]; // เพิ่มการรองรับรายการเอกสาร

  // Table Props
  columns: ColumnDefinition<T>[];
  data: T[];
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  onRowClick?: (item: T) => void;

  // Pagination Props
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
  error?: string | null;
  rowClassName?: (item: T) => string;
  getRowStyle?: (item: T) => string;
}

const DashboardMainTable = <T extends { id?: number | string }>({
  title,
  subtitle,
  icon,
  headerActions,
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
  getRowStyle
}: DashboardMainTableProps<T>) => {
  const Icon = icon;

  return (
    <section className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm transition-all hover:shadow-md">
      {/* 🧾 Dashboard Header - Standard V4 Black Bar or White Variant */}
      <div className={`${isWhiteHeader ? 'bg-white' : 'bg-gray-950'} px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500 relative overflow-hidden group`}>
        {/* Subtle Background Glow */}
        <div className={`absolute top-0 right-0 w-64 h-64 ${isWhiteHeader ? 'bg-orange-500/10' : 'bg-orange-500'} rounded-full blur-[100px] ${isWhiteHeader ? 'opacity-100' : 'opacity-10'} -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:opacity-20 transition-opacity`} />

        <div className="flex items-center gap-4 relative z-10">
          <div className={`p-3 ${isWhiteHeader ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-gray-900 border-gray-800 text-orange-500'} border rounded-2xl shadow-sm group-hover:scale-105 transition-transform`}>
            <Icon size={28} />
          </div>
          <div>
            <h3 className={`text-xl font-semibold ${isWhiteHeader ? 'text-gray-950' : 'text-white'} tracking-tight leading-tight`}>{title}</h3>
            <p className={`text-sm font-semibold ${isWhiteHeader ? 'text-gray-400' : 'text-gray-400'} mt-1 uppercase tracking-widest opacity-80 leading-none`}>
              {subtitle}
            </p>
          </div>
        </div>

        {/* Action Area (Search, Buttons, etc.) */}
        {headerActions && (
          <div className="flex items-center gap-4 relative z-10">
            {headerActions}
          </div>
        )}
      </div>

      {/* ⚠️ Error Alert Area */}
      {error && (
        <div className="mx-8 mt-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-bold flex items-center gap-3 animate-shake">
          <TbAlertCircle size={20} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 📊 Table Content Area */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/80 text-base font-semibold text-gray-700 border-b border-gray-100">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`px-6 py-5 ${col.headerClassName || ''} ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''
                    }`}
                  style={{ width: col.width }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-400 font-bold italic">
                  กำลังโหลดข้อมูล...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item, rowIdx) => {
                const customClass = rowClassName?.(item) || getRowStyle?.(item) || '';
                return (
                  <tr
                    key={item.id || rowIdx}
                    onClick={() => onRowClick?.(item)}
                    className={`group transition-all border-b border-gray-50 last:border-0 hover:bg-orange-50/30 ${onRowClick ? 'cursor-pointer' : ''
                      } ${customClass}`}
                  >
                    {columns.map((col, colIdx) => {
                      // Apply the 6px red bar directly if the item is cancelled
                      const isFirstCol = colIdx === 0;
                      const isCancelled = (item as any).status === 'cancelled' || (item as any).current_status === 'C' || (item as any).stock_status === 'รถคืน';
                      const hasRedBar = isFirstCol && isCancelled;
                      const barClass = hasRedBar 
                        ? 'relative before:content-[""] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[6px] before:bg-red-500 before:z-10' 
                        : '';
                      
                      return (
                        <td
                          key={colIdx}
                          className={`px-6 py-6 text-sm font-semibold text-gray-950 ${col.className || ''} ${col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''
                            } ${barClass}`}
                        >
                          {hasRedBar && (
                            <div className="absolute left-0 top-0 bottom-0 w-[6px] bg-red-500 z-50 shadow-[2px_0_10px_rgba(239,68,68,0.3)]" />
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

      {/* Footer Area (Summary, etc.) */}
      {footer && (
        <div className="border-t border-gray-100 bg-gray-50/30">
          {footer}
        </div>
      )}

      {/* 📑 Pagination Area */}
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
