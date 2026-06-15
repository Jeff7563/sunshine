import { FaListUl } from 'react-icons/fa6';
import { DashboardMainTable, type ColumnDefinition } from '@/components';
import { BodyText } from '@/components/data-display/Typography';

interface ImportMainTableProps {
  filteredRecords: any[];
  paginatedItems: any[];
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const ImportMainTable = ({
  filteredRecords,
  paginatedItems,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: ImportMainTableProps) => {

  const columns: ColumnDefinition<any>[] = [
    {
      id: 'import_code',
      header: 'เลขที่รับ',
      accessor: (item) => <BodyText as="span" className="font-bold text-gray-950 tracking-tight">{item.import_code}</BodyText>
    },
    {
      id: 'import_date',
      header: 'วันที่รับ',
      accessor: (item) => <BodyText as="span" className="font-bold text-gray-500 tabular-nums">{item.import_date}</BodyText>
    },
    {
      id: 'transfer_code',
      header: 'อ้างอิงเลขที่โอน',
      accessor: (item) => <BodyText as="span" className="text-primary-600 font-bold">{item.transfer_code}</BodyText>
    },
    {
      id: 'from_warehouse',
      header: 'จากสาขา/คลัง',
      accessor: (item) => (
        <div className="flex flex-col">
          <BodyText as="span" className="text-[14px] font-medium text-gray-800">{item.from_warehouse_name}</BodyText>
          <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">{item.from_branch_name}</BodyText>
        </div>
      )
    },
    {
      id: 'to_warehouse',
      header: 'ไปยังสาขา/คลัง',
      accessor: (item) => (
        <div className="flex flex-col">
          <BodyText as="span" className="text-[14px] font-medium text-gray-800">{item.to_warehouse_name}</BodyText>
          <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">{item.to_branch_name}</BodyText>
        </div>
      )
    },
    {
      id: 'vehicle_count',
      header: 'จำนวนคัน',
      className: 'text-center',
      accessor: (item) => (
        <BodyText as="span" className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[12px] font-medium border border-gray-200 shadow-sm">
          {item.vehicles?.length || 0} คัน
        </BodyText>
      )
    },
    {
      id: 'status',
      header: 'สถานะ',
      className: 'text-center',
      accessor: () => (
        <BodyText as="span" className="px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-medium border border-primary-200 uppercase tracking-widest">
          รับแล้ว
        </BodyText>
      )
    }
  ];

  return (
    <DashboardMainTable
      title="รายการรับสินค้าจากโอนย้าย"
      subtitle="Import Logs"
      icon={FaListUl}
      columns={columns}
      data={paginatedItems}
      keyExtractor={(item) => item.id.toString()}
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
