import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { DashboardMainTable } from '@/components';
import type { StockTableColumnDef } from './useStockTableColumns';
import { STOCK_HISTORY_TABLE_HEADER_CLASS } from './stockTableConstants';

type SortDirection = 'asc' | 'desc';

interface StockHistoryTableProps<T extends { id?: string | number }> {
  title?: string;
  subtitle?: string;
  icon?: IconType;
  headerActions?: ReactNode;
  data: T[];
  visibleColumns: StockTableColumnDef<T>[];
  onColumnOrderChange: (orderedKeys: string[]) => void;
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T) => string;
  emptyMessage?: ReactNode;
  footer?: ReactNode;
  pagination?: {
    currentPage: number;
    totalItems: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange?: (size: number) => void;
  };
  controlledSort?: {
    sortKey: string | null;
    sortDirection: SortDirection | null;
    onSortChange: (key: string) => void;
  };
  /** Keys that cannot be sorted (default: `tools`) */
  nonSortableKeys?: string[];
  /** Allow drag-reorder on column headers (default: true) */
  enableColumnReorder?: boolean;
}

/**
 * Stock history table — column reorder + shared header styling.
 * Pair with `useStockTableColumns` and `StockColumnPicker`.
 */
export function StockHistoryTable<T extends { id?: string | number }>({
  title,
  subtitle,
  icon,
  headerActions,
  data,
  visibleColumns,
  onColumnOrderChange,
  onRowClick,
  rowClassName,
  emptyMessage,
  footer,
  pagination,
  controlledSort,
  nonSortableKeys = ['tools'],
  enableColumnReorder = true,
}: StockHistoryTableProps<T>) {
  return (
    <DashboardMainTable
      title={title}
      subtitle={subtitle}
      icon={icon}
      headerActions={headerActions}
      isWhiteHeader
      data={data}
      onRowClick={onRowClick}
      enableColumnReorder={enableColumnReorder}
      onColumnOrderChange={onColumnOrderChange}
      controlledSort={controlledSort}
      rowClassName={rowClassName}
      emptyMessage={emptyMessage}
      footer={footer}
      columns={visibleColumns.map((col) => ({
        header: col.header,
        key: col.key,
        sortable: col.sortable ?? !nonSortableKeys.includes(col.key),
        align: col.align,
        width: col.width,
        headerClassName: STOCK_HISTORY_TABLE_HEADER_CLASS,
        render: (item: T, index: number) => col.render(item, index),
      }))}
      pagination={pagination ? { ...pagination, onPageSizeChange: pagination.onPageSizeChange ?? (() => undefined) } : undefined}
    />
  );
}
