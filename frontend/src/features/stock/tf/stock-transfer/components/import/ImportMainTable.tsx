import { useMemo } from 'react';
import { FaListUl } from 'react-icons/fa6';
import { BodyText } from '@/components/data-display/Typography';
import {
  StockHistoryTable,
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';

interface ImportMainTableProps {
  filteredRecords: any[];
  paginatedItems: any[];
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const IMPORT_ALL_COLUMN_KEYS = ['import_code', 'import_date', 'transfer_code', 'from_warehouse', 'to_warehouse', 'vehicle_count', 'status'];
const IMPORT_DEFAULT_VISIBLE_KEYS = [...IMPORT_ALL_COLUMN_KEYS];

const ImportMainTable = ({
  filteredRecords,
  paginatedItems,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: ImportMainTableProps) => {

  const columnDefs = useMemo(
    () => [
      {
        key: 'import_code',
        header: 'เลขที่รับ',
        render: (item: any) => <BodyText as="span" className="font-bold text-gray-950 tracking-tight">{item.import_code}</BodyText>,
      },
      {
        key: 'import_date',
        header: 'วันที่รับ',
        render: (item: any) => <BodyText as="span" className="font-bold text-gray-500 tabular-nums">{item.import_date}</BodyText>,
      },
      {
        key: 'transfer_code',
        header: 'อ้างอิงเลขที่โอน',
        render: (item: any) => <BodyText as="span" className="text-primary-600 font-bold">{item.transfer_code}</BodyText>,
      },
      {
        key: 'from_warehouse',
        header: 'จากสาขา/คลัง',
        render: (item: any) => (
          <div className="flex flex-col">
            <BodyText as="span" className="text-[14px] font-medium text-gray-800">{item.from_warehouse_name}</BodyText>
            <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">{item.from_branch_name}</BodyText>
          </div>
        ),
      },
      {
        key: 'to_warehouse',
        header: 'ไปยังสาขา/คลัง',
        render: (item: any) => (
          <div className="flex flex-col">
            <BodyText as="span" className="text-[14px] font-medium text-gray-800">{item.to_warehouse_name}</BodyText>
            <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">{item.to_branch_name}</BodyText>
          </div>
        ),
      },
      {
        key: 'vehicle_count',
        header: 'จำนวนคัน',
        align: 'center' as const,
        render: (item: any) => (
          <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[12px] font-medium border border-gray-200 shadow-sm">
            {item.vehicles?.length || 0} คัน
          </BodyText>
        ),
      },
      {
        key: 'status',
        header: 'สถานะ',
        align: 'center' as const,
        sortable: false,
        render: () => (
          <BodyText as="span" className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-medium border border-primary-200 uppercase tracking-widest">
            รับแล้ว
          </BodyText>
        ),
      },
    ],
    [],
  );

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: IMPORT_ALL_COLUMN_KEYS,
      defaultVisibleKeys: IMPORT_DEFAULT_VISIBLE_KEYS,
      storageKey: 'stock.transfer.import.columns',
    },
  );

  return (
    <StockHistoryTable
      title="รายการรับสินค้าจากโอนย้าย"
      subtitle="Import Logs"
      icon={FaListUl}
      headerActions={<StockColumnPicker {...columnPickerProps} />}
      data={paginatedItems}
      visibleColumns={visibleColumns}
      onColumnOrderChange={handleColumnOrderChange}
      emptyMessage={filteredRecords.length === 0 ? "ไม่พบข้อมูลรายการรับสินค้า" : undefined}
      pagination={{
        currentPage,
        pageSize,
        totalItems,
        onPageChange,
        onPageSizeChange
      }}
    />
  );
};

export default ImportMainTable;
