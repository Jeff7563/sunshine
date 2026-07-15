import React, { useState, useEffect } from 'react';
import { BodyText } from '@/components/data-display/Typography';
import { TbChevronUp, TbChevronDown, TbGripVertical } from 'react-icons/tb';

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
  /** Allow drag-and-drop column header reordering */
  enableColumnReorder?: boolean;
  onColumnOrderChange?: (orderedKeys: string[]) => void;
  /** External sort control — DataGrid shows arrows but does not sort data (parent sorts) */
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
  enableColumnReorder = false,
  onColumnOrderChange,
  controlledSort,
  isRowExpanded,
  renderExpandedRow,
}: Readonly<DataGridProps<T>>) {
  const [internalSortKey, setInternalSortKey] = useState<string | null>(defaultSortKey || null);
  const [internalSortDirection, setInternalSortDirection] = useState<'asc' | 'desc' | null>(
    defaultSortKey ? defaultSortDirection : null,
  );
  const sortKey = controlledSort ? controlledSort.sortKey : internalSortKey;
  const sortDirection = controlledSort ? controlledSort.sortDirection : internalSortDirection;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [orderedColumns, setOrderedColumns] = useState(columns);

  const columnKeySignature = columns.map((c) => String(c.key)).join('|');

  useEffect(() => {
    setOrderedColumns((prev) => {
      const prevKeys = prev.map((c) => String(c.key)).join('|');
      if (prevKeys !== columnKeySignature) return columns;

      const columnMap = Object.fromEntries(columns.map((c) => [String(c.key), c]));
      return prev.map((col) => columnMap[String(col.key)] ?? col);
    });
  }, [columns, columnKeySignature]);

  const displayColumns = enableColumnReorder ? orderedColumns : columns;

  const reorderColumns = (fromKey: string, toKey: string) => {
    if (fromKey === toKey) return;
    const fromIdx = orderedColumns.findIndex((c) => String(c.key) === fromKey);
    const toIdx = orderedColumns.findIndex((c) => String(c.key) === toKey);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = [...orderedColumns];
    const [moved] = next.splice(fromIdx, 1);
    if (!moved) return;
    next.splice(toIdx, 0, moved);
    setOrderedColumns(next);
    onColumnOrderChange?.(next.map((c) => String(c.key)));
  };

  const handleSort = (key?: string) => {
    if (!key) return;
    if (controlledSort) {
      controlledSort.onSortChange(key);
      return;
    }
    if (sortKey === key) {
      if (sortDirection === 'asc') setInternalSortDirection('desc');
      else {
        setInternalSortKey(null);
        setInternalSortDirection(null);
      }
    } else {
      setInternalSortKey(key);
      setInternalSortDirection('asc');
    }
  };

  const processedData = React.useMemo(() => {
    let result = data;
    if (filterFn) {
      result = result.filter(filterFn);
    }

    if (!controlledSort && sortKey && sortDirection) {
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
  }, [data, sortKey, sortDirection, filterFn, controlledSort]);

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
            {displayColumns.map((col, idx) => {
              const colKey = col.key ? String(col.key) : '';
              const isSortable = !!col.key && col.sortable !== false && colKey !== 'tools';
              const isCurrentSort = sortKey === col.key;
              const isDragging = dragKey === colKey;
              const canDrag = enableColumnReorder && !!colKey && colKey !== 'tools';

              const defaultHeaderCls = 'bg-gray-50 text-gray-600 border-gray-200 font-bold text-sm border-b border-r';
              const cls = col.headerClassName ?? defaultHeaderCls;

              return (
                <th
                  key={col.key ? String(col.key) : 'col-head-' + idx}
                  onDragOver={(e) => {
                    if (!dragKey) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragKey && colKey) reorderColumns(dragKey, colKey);
                    setDragKey(null);
                  }}
                  className={`
                    px-4 py-3 align-middle tracking-wide
                    last:border-r-0 group
                    ${isDragging ? 'opacity-50 bg-primary-50/60' : ''}
                    ${cls}
                    ${col.align === 'center' ? 'text-center' : ''}
                    ${col.align === 'right' ? 'text-right' : ''}
                  `}
                  style={{ width: col.width }}
                >
                  <div className={`flex items-center gap-1 ${col.align === 'center' ? 'justify-center' : col.align === 'right' ? 'justify-end' : 'justify-start'}`}>
                    {canDrag && (
                      <span
                        draggable
                        onDragStart={(e) => {
                          setDragKey(colKey);
                          e.dataTransfer.effectAllowed = 'move';
                          e.stopPropagation();
                        }}
                        onDragEnd={() => setDragKey(null)}
                        className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-500 shrink-0 touch-none"
                        title="ลากเพื่อย้ายคอลัมน์"
                      >
                        <TbGripVertical size={14} />
                      </span>
                    )}
                    {isSortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key as string)}
                        className="inline-flex items-center gap-1 max-w-full group/sort cursor-pointer hover:text-primary-600"
                      >
                        <span className="text-xs font-semibold uppercase tracking-wide truncate">{col.header}</span>
                        <span
                          className="inline-flex flex-col shrink-0 leading-none -space-y-1 text-slate-400 group-hover/sort:text-primary-600"
                          aria-hidden
                        >
                          <TbChevronUp
                            size={10}
                            strokeWidth={2}
                            className={isCurrentSort && sortDirection === 'asc' ? '!text-primary-600' : ''}
                          />
                          <TbChevronDown
                            size={10}
                            strokeWidth={2}
                            className={isCurrentSort && sortDirection === 'desc' ? '!text-primary-600' : ''}
                          />
                        </span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center justify-center">{col.header}</span>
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
                colSpan={displayColumns.length}
                className="px-6 py-12 text-center text-sm text-gray-400 bg-gray-50/50"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            currentData.map((row, rIndex) => (
              <React.Fragment key={row.id ?? rIndex}>
                <tr
                  onClick={() => onRowClick?.(row)}
                  onDoubleClick={() => onRowDoubleClick?.(row)}
                  className={`
                    border-b border-gray-100 transition-colors even:bg-slate-50/50
                    ${onRowClick || onRowDoubleClick ? 'cursor-pointer' : ''}
                    ${rowClassName ? rowClassName(row) : 'hover:bg-primary-50/40'}
                  `}
                >
                  {displayColumns.map((col, cIndex) => {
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
                {isRowExpanded?.(row) && renderExpandedRow && (
                  <tr>
                    <td colSpan={displayColumns.length} className="p-0 border-b border-gray-100">
                      {renderExpandedRow(row, rIndex)}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          )}
        </tbody>
        {summaryRow && (
          <tfoot className="bg-gray-50/80 font-semibold border-t-2 border-gray-200">
            <tr>
              {displayColumns.map((col, cIndex) => {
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
