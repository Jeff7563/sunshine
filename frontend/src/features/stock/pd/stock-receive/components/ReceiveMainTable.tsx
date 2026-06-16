import { FaPencil, FaTrash, FaListUl } from 'react-icons/fa6';
import { Pagination } from '@/features/stock/components';
import { formatDate } from '@/features/stock/utils/formatDate';
import { Alert } from '@/utils/sweetalert';
import type { StockReceiveItem } from '../types';
import { BodyText } from '@/components/data-display/Typography';
import { DashboardMainTable, type ColumnDefinition } from '@/components';

interface ReceiveMainTableProps {
  filteredItems: StockReceiveItem[];
  paginatedItems: StockReceiveItem[];
  selectedReceiveId: number | null;
  setSelectedReceiveId: (id: number | null) => void;
  onEdit: (item: StockReceiveItem) => void;
  onDelete: (id: number) => void;
  onCancelRequest: (id: number, reason: string) => void;
  statusBadge: (status: string) => React.ReactNode;
  branches: { id: number; branch_name: string }[];
  warehouses: { id: number; warehouse_name: string }[];
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const ReceiveMainTable = ({
  filteredItems,
  paginatedItems,
  selectedReceiveId,
  setSelectedReceiveId,
  onEdit,
  onDelete,
  onCancelRequest,
  statusBadge,
  branches,
  warehouses,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ReceiveMainTableProps) => {
  const handleCancelClick = (item: StockReceiveItem) => {
    Alert.fire({
      title: 'ระบุเหตุผลการยกเลิกใบรับรถ',
      input: 'text',
      inputPlaceholder: 'กรอกเหตุผลที่ต้องการยกเลิก...',
      showCancelButton: true,
      confirmButtonText: 'ยืนยันยกเลิก',
      cancelButtonText: 'ปิด',
      confirmButtonColor: '#ef4444',
      inputValidator: (value) => {
        if (!value) return 'กรุณาระบุเหตุผลการยกเลิก';
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed) {
        onCancelRequest(item.id, result.value);
        Alert.success('ยกเลิกใบรับรถเรียบร้อยแล้ว');
      }
    });
  };

  const columns: ColumnDefinition<StockReceiveItem>[] = [
    {
      id: 'receive_id',
      header: 'เลขที่รับ / ใบกำกับ',
      accessor: (item) => (
        <div className="flex flex-col">
          <BodyText as="span" className="font-medium text-gray-800">{item.receive_id}</BodyText>
          <div className="flex gap-1.5 mt-1">
            <BodyText as="span" className="px-2 py-0.5 bg-gray-50 text-gray-500 rounded-lg text-[10px] font-medium border border-gray-100 uppercase tracking-tighter">
              {item.condition}
            </BodyText>
            <BodyText as="span" className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-medium border border-indigo-100 uppercase tracking-tight">
              {item.source_from || 'พร้อมขาย'}
            </BodyText>
          </div>
          <div className="text-[10px] text-gray-400 mt-1">โดย: {item.created_by || 'system'}</div>
          {item.invoice_no && (
            <div className="flex items-center gap-1 mt-1 text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded w-fit border border-blue-100">
              INV: {item.invoice_no}
            </div>
          )}
          {item.cancel_reason && (
            <div className="mt-1 text-[10px] text-red-500 font-semibold bg-red-50 px-1.5 py-0.5 rounded border border-red-100 inline-block">
              ยกเลิก: {item.cancel_reason} ({item.cancelled_by})
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'receive_date',
      header: 'วันที่รับ',
      accessor: (item) => <span className="text-gray-600">{formatDate(item.receive_date)}</span>,
    },
    {
      id: 'branch',
      header: 'สาขา',
      accessor: (item) => <span className="text-gray-600">{branches.find((b) => b.id === item.branch_id)?.branch_name || item.branch_name || '-'}</span>,
    },
    {
      id: 'supplier',
      header: 'เจ้าหนี้',
      accessor: (item) => (
        <div>
          <BodyText as="p" className="font-medium uppercase">{item.supplier_id}</BodyText>
          <BodyText as="p" className="text-xs text-gray-400">{item.creditor_name}</BodyText>
        </div>
      ),
    },
    {
      id: 'delivery_no',
      header: 'เลขที่ใบส่ง',
      accessor: (item) => <span className="text-gray-500 text-xs">{item.delivery_no || '-'}</span>,
    },
    {
      id: 'warehouse',
      header: 'คลัง',
      accessor: (item) => <span className="text-gray-600">{warehouses.find((w) => w.id === item.warehouse_id)?.warehouse_name || item.warehouse_name || '-'}</span>,
    },
    {
      id: 'vehicle_count',
      header: 'จำนวนคัน',
      className: 'text-center',
      accessor: (item) => (
        <BodyText as="span" className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
          {item.vehicles.length} คัน
        </BodyText>
      ),
    },
    {
      id: 'status',
      header: 'สถานะ',
      className: 'text-center',
      accessor: (item) => (
        <div className="flex flex-col items-center gap-1">
          {statusBadge(item.status)}
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'เครื่องมือ',
      className: 'text-right',
      accessor: (item) => {
        const isCancelled = item.status === 'cancelled';
        if (isCancelled) return null;
        return (
          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
            <button
              onClick={(event) => {
                event.stopPropagation();
                onEdit(item);
              }}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"
              title="แก้ไข"
            >
              <FaPencil className="w-3 h-3" />
            </button>
            <button
              onClick={(event) => {
                event.stopPropagation();
                handleCancelClick(item);
              }}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"
              title="ยกเลิกใบรับรถ"
            >
              <FaTrash className="w-3 h-3" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <DashboardMainTable
        title="รายการใบรับรถเข้า"
        icon={FaListUl}
        isWhiteHeader={true}
        columns={columns}
        data={paginatedItems}
        keyExtractor={(item) => item.id.toString()}
        emptyMessage={filteredItems.length === 0 ? "ไม่พบข้อมูล" : undefined}
        onRowClick={(item) => setSelectedReceiveId(item.id)}
        selectedRowId={selectedReceiveId?.toString()}
        getRowClassName={(item) => item.status === 'cancelled' ? 'opacity-60 border-l-4 border-l-red-400' : 'border-l-4 border-l-transparent'}
      />
      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        pageSizeOptions={[10, 20, 30]}
      />
    </div>
  );
};

export default ReceiveMainTable;
