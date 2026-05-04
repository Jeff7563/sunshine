import React from 'react';
import { TbFileDescription } from 'react-icons/tb';
import { SearchBar, Pagination, DashboardMainTable } from '../../components';

interface TransferHistoryTableProps {
  items: any[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  currentPage: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
  onRowClick: (item: any) => void;
}

const TransferHistoryTable = ({
  items,
  searchTerm,
  setSearchTerm,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onRowClick
}: TransferHistoryTableProps) => {
  return (
    <DashboardMainTable
      title="รายการประวัติการโอนย้าย"
      icon={TbFileDescription}
      headerActions={
        <>
          <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่โอน, สาขา..." />
          <div className="px-5 py-2.5 bg-orange-500/10 rounded-full border border-orange-500/20 text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em]">Sync Live</div>
        </>
      }
      data={items}
      onRowClick={onRowClick}
      columns={[
        { header: 'เลขที่ใบโอนย้าย', key: 'transfer_no', render: (item) => <span className="text-base font-bold text-orange-600 tracking-tight">{item.transfer_no}</span> },
        { header: 'วันที่บันทึก', key: 'transfer_date', align: 'center', render: (item) => <span className="text-base font-semibold text-gray-950 tabular-nums">{item.transfer_date}</span> },
        { header: 'สาขาต้นทาง', key: 'from_branch_name' },
        { header: 'คลังต้นทาง', key: 'from_warehouse_name', className: 'text-gray-600' },
        { header: 'สาขาปลายทาง', key: 'to_branch_name' },
        { header: 'คลังปลายทาง', key: 'to_warehouse_name', className: 'text-gray-600' },
        {
          header: 'จำนวนรถ',
          align: 'center',
          render: (item) => <span className="bg-gray-50 text-gray-950 px-3 py-1 rounded-lg text-sm font-bold border border-gray-200 shadow-sm">{item.vehicles?.length || 0} คัน</span>
        },
        {
          header: 'สถานะ',
          align: 'center',
          render: (item) => (
            <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border shadow-sm ${item.status === 'completed' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>
              {item.status === 'completed' ? 'โอนสำเร็จ' : 'ยกเลิก'}
            </span>
          )
        }
      ]}
      pagination={{
        currentPage,
        totalItems: items.length,
        pageSize,
        onPageChange,
        onPageSizeChange
      }}
    />
  );
};

export default TransferHistoryTable;
