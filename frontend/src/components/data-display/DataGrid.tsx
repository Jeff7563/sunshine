import React, { useState } from 'react';
import { BodyText } from '@/components/data-display/Typography';
import { TbChevronUp, TbChevronDown } from 'react-icons/tb';

export interface DataGridColumn<T> {
  key?: keyof T | string;
  header: React.ReactNode;
  render?: (item: T, index: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string | ((item: T) => string);
  headerClassName?: string;
  sortable?: boolean;
  width?: string;
}

export interface DataGridProps<T> {
  columns: DataGridColumn<T>[];
  data: T[];
  emptyMessage?: React.ReactNode;
  /** Optional filter function applied before sorting/pagination */
  filterFn?: (item: T) => boolean;
  onRowClick?: (item: T) => void;
  onRowDoubleClick?: (item: T) => void;
  rowClassName?: (item: T) => string;
  containerClassName?: string;
  defaultSortKey?: string;
  defaultSortDirection?: 'asc' | 'desc';
  summaryRow?: Partial<Record<keyof T | string, React.ReactNode>>;
  pagination?: boolean;
  pageSize?: number;
}

export default function DataGrid<T extends { id?: number | string }>({
  columns,
  data,
  emptyMessage = 'ไม่พบข้อมูล',
  filterFn,
  onRowClick,
  onRowDoubleClick,
  rowClassName,
  containerClassName = 'w-full',
  defaultSortKey,
  defaultSortDirection = 'asc',
  summaryRow,
  pagination = false,
  pageSize = 10,
}: Readonly<DataGridProps<T>>) {
  const [sortKey, setSortKey] = useState<string | null>(defaultSortKey || null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>(defaultSortKey ? defaultSortDirection : null);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const handleSort = (key?: string) => {
    if (!key) return;
    if (sortKey === key) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else {
        setSortKey(null);
        setSortDirection(null);
      }
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const processedData = React.useMemo(() => {
    let result = data;
    if (filterFn) {
      result = result.filter(filterFn);
    }

    if (sortKey && sortDirection) {
      result = [...result].sort((a: any, b: any) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (aVal === bVal) return 0;
        if (aVal == null) return sortDirection === 'asc' ? 1 : -1;
        if (bVal == null) return sortDirection === 'asc' ? -1 : 1;

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
        }

        return sortDirection === 'asc'
          ? String(aVal).localeCompare(String(bVal), 'th')
          : String(bVal).localeCompare(String(aVal), 'th');
      });
    }

    return result;
  }, [data, sortKey, sortDirection, filterFn]);

  const totalPages = Math.ceil(processedData.length / pageSize);
  const currentData = React.useMemo(
    () => (pagination
      ? processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
      : processedData),
    [processedData, pagination, currentPage, pageSize],
  );

  return (
    <div className={`overflow-x-auto ${containerClassName}`}>
      <table className="w-full text-left border-collapse border-b border-gray-200 whitespace-nowrap">
        <thead>
          <tr>
            {columns.map((col, idx) => {
              const isSortable = col.key && col.sortable !== false;
              const isCurrentSort = sortKey === col.key;
              
              // Default to White-Gray Theme
              const defaultHeaderCls = 'bg-gray-50 text-gray-600 border-gray-200 font-bold text-sm border-b border-r';
              const cls = col.headerClassName ?? defaultHeaderCls;

              return (
                <th
                  key={col.key ? String(col.key) : 'col-head-' + idx}
                  onClick={() => isSortable && handleSort(col.key as string)}
                  className={`
                    px-4 py-3 align-middle tracking-wide
                    last:border-r-0 group
                    ${isSortable ? 'cursor-pointer select-none transition-colors hover:brightness-95' : ''}
                    ${cls}
                    ${col.align === 'center' ? 'text-center' : ''}
                    ${col.align === 'right' ? 'text-right' : ''}
                  `}
                  style={{ width: col.width }}
                >
                  <div className={`flex items-center gap-1 ${col.align === 'center' ? 'justify-center' : col.align === 'right' ? 'justify-end' : 'justify-start'}`}>
                    <BodyText as="span" className="text-sm font-medium">{col.header}</BodyText>
                    {isSortable && (
                      <div className="flex flex-col opacity-30 group-hover:opacity-100 transition-opacity ml-1">
                        <TbChevronUp size={10} className={isCurrentSort && sortDirection === 'asc' ? 'opacity-100 text-primary-500' : ''} />
                        <TbChevronDown size={10} className={`-mt-1 ${isCurrentSort && sortDirection === 'desc' ? 'opacity-100 text-primary-500' : ''}`} />
                      </div>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {currentData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-6 py-12 text-center text-sm text-gray-400 bg-gray-50/50"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            currentData.map((row, rIndex) => (
              <tr
                key={row.id ?? rIndex}
                onClick={() => onRowClick?.(row)}
                onDoubleClick={() => onRowDoubleClick?.(row)}
                className={`
                  border-b border-gray-100 transition-colors even:bg-slate-50/50
                  ${onRowClick || onRowDoubleClick ? 'cursor-pointer' : ''}
                  ${rowClassName ? rowClassName(row) : 'hover:bg-primary-50/40'}
                `}
              >
                {columns.map((col, cIndex) => {
                  const val = col.key ? (row as any)[col.key] : null;
                  
                  // Compute dynamic class if it's a function
                  const cellCustomClass = typeof col.className === 'function' ? col.className(row) : (col.className || '');
                  
                  return (
                    <td
                      key={col.key ? String(col.key) : 'col-data-' + cIndex}
                      className={`
                        px-4 py-2 text-sm text-gray-700
                        border-r border-gray-100 last:border-r-0
                        ${col.align === 'center' ? 'text-center' : ''}
                        ${col.align === 'right' ? 'text-right' : ''}
                        ${cellCustomClass}
                      `}
                    >
                      {col.render ? col.render(row, rIndex) : <BodyText as="span" className="text-sm">{val}</BodyText>}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
        {summaryRow && (
          <tfoot className="bg-gray-50/80 font-semibold border-t-2 border-gray-200">
            <tr>
              {columns.map((col, cIndex) => {
                const summaryContent = col.key ? summaryRow[col.key as keyof typeof summaryRow] : null;
                const customAlign = col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left';
                return (
                  <td
                    key={'summary-col-' + cIndex}
                    className={`px-4 py-3 text-sm text-gray-800 border-r border-gray-200 last:border-r-0 ${customAlign}`}
                  >
                    {summaryContent}
                  </td>
                );
              })}
            </tr>
          </tfoot>
        )}
      </table>
      {pagination && totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
          <div className="flex justify-between flex-1 sm:hidden">
            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              ก่อนหน้า
            </button>
            <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="relative ml-3 inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
              ถัดไป
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                แสดง <span className="font-medium">{((currentPage - 1) * pageSize) + 1}</span> ถึง <span className="font-medium">{Math.min(currentPage * pageSize, processedData.length)}</span> จาก <span className="font-medium">{processedData.length}</span> รายการ
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                  <span className="sr-only">Previous</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                      currentPage === page
                        ? 'z-10 bg-primary-50 border-primary-500 text-primary-600'
                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                  <span className="sr-only">Next</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
