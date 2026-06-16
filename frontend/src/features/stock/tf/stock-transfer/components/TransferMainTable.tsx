import { FaListUl, FaPencil, FaTrash } from 'react-icons/fa6';
import { DashboardMainTable, type ColumnDefinition } from '@/components';
import { formatDate } from '@/features/stock/utils/formatDate';
import { BodyText } from '@/components/data-display/Typography';

interface TransferMainTableProps {
  filteredItems: any[];
  paginatedItems: any[];
  selectedTransferId: number | null;
  setSelectedTransferId: (id: number | null) => void;
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  statusBadge: (status: string) => React.ReactNode;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const TransferMainTable = ({
  filteredItems,
  paginatedItems,
  selectedTransferId,
  setSelectedTransferId,
  onEdit,
  onDelete,
  statusBadge,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: TransferMainTableProps) => {

  const columns: ColumnDefinition<any>[] = [
    {
      id: 'transfer_code',
      header: 'เลขที่โอน',
      accessor: (item) => <BodyText as="span" className="font-medium text-gray-900">{item.transfer_code}</BodyText>
    },
    {
      id: 'transfer_date',
      header: 'วันที่',
      accessor: (item) => <BodyText as="span" className="text-gray-600">{formatDate(item.transfer_date)}</BodyText>
    },
    {
      id: 'from_warehouse',
      header: 'จากคลัง',
      accessor: (item) => (
        <div>
          <BodyText as="p" className="font-medium">{item.from_warehouse_name}</BodyText>
          <BodyText as="p" className="text-xs text-gray-400">{item.from_branch_name}</BodyText>
        </div>
      )
    },
    {
      id: 'to_warehouse',
      header: 'ไปยังคลัง',
      accessor: (item) => (
        <div>
          <BodyText as="p" className="font-medium">{item.to_warehouse_name}</BodyText>
          <BodyText as="p" className="text-xs text-gray-400">{item.to_branch_name}</BodyText>
        </div>
      )
    },
    {
      id: 'vehicle_count',
      header: 'จำนวนคัน',
      className: 'text-center',
      accessor: (item) => (
        <BodyText as="span" className="bg-accent-50 text-accent-700 px-2 py-0.5 rounded-full text-xs font-medium">
          {item.vehicles?.length || 0} คัน
        </BodyText>
      )
    },
    {
      id: 'status',
      header: 'สถานะ',
      className: 'text-center',
      accessor: (item) => statusBadge(item.status)
    },
    {
      id: 'actions',
      header: 'เครื่องมือ',
      className: 'text-right',
      accessor: (item) => (
        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(item);
            }}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent-50 text-accent-600 hover:bg-accent-100"
          >
            <FaPencil className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item.id);
            }}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"
          >
            <FaTrash className="w-3 h-3" />
          </button>
        </div>
      )
    }
  ];

  return (
    <DashboardMainTable
      title="รายการโอนย้ายสินค้า"
      icon={FaListUl}
      isWhiteHeader={true}
      columns={columns}
      data={paginatedItems}
      keyExtractor={(item) => item.id.toString()}
      emptyMessage={filteredItems.length === 0 ? "ไม่พบข้อมูล" : undefined}
      onRowClick={(item) => setSelectedTransferId(item.id)}
      selectedRowId={selectedTransferId?.toString()}
      getRowClassName={() => 'group cursor-pointer'}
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

export default TransferMainTable;
