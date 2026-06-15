import { TbFileDescription, TbSearch } from 'react-icons/tb';
import { FaPencil } from 'react-icons/fa6';
import { SearchBar, DashboardMainTable } from '@/features/stock/components';
import { DateFilterValue, InquiryButton, DataGrid, Pagination } from '@/components';

import type { BranchItem, WarehouseItem } from '@/features/stock/types';
import type { StockTransferItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface TransferHistoryTableProps {
  items: StockTransferItem[];
  branches?: BranchItem[];
  warehouses?: WarehouseItem[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  dateFilterVal: DateFilterValue;
  setDateFilterVal: (v: DateFilterValue) => void;
  currentPage: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
  onRowClick: (item: StockTransferItem) => void;
}

const TransferHistoryTable = ({
  items,
  branches,
  warehouses,
  searchTerm,
  setSearchTerm,
  dateFilterVal,
  setDateFilterVal,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onRowClick,
}: TransferHistoryTableProps) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col">
      {/* Header & Actions */}
      <div className="px-6 py-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <SectionTitle as="h3" className="text-slate-800 font-bold tracking-wide flex items-center gap-2">
          <TbFileDescription className="text-slate-400" size={20} />
          รายการประวัติการโอนย้าย
        </SectionTitle>
        <div className="flex flex-wrap items-center gap-3">
          <select 
            className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm font-normal text-slate-700 outline-none focus:border-primary-500 shadow-sm shrink-0 transition-all hover:border-slate-300"
            value={searchTerm.startsWith('type:') ? searchTerm.split(':')[1] : ''}
            onChange={(e) => setSearchTerm(e.target.value ? `type:${e.target.value}` : '')}
          >
            <option value="">ทุกประเภท</option>
            <option value="branch">โอนต่างสาขา</option>
            <option value="warehouse">โอนคลัง</option>
            <option value="receiving">รับเข้าโอนย้าย</option>
            <option value="approval">รออนุมัติ</option>
          </select>
          <InquiryButton
            title="สอบถามใบโอนย้ายรถ"
            columns={[
              { key: 'transfer_no', label: 'เลขที่ใบโอนย้าย' },
              { key: 'transfer_date', label: 'วันที่โอนย้าย' },
              { key: 'from_branch_name', label: 'สาขาต้นทาง' },
              { key: 'to_branch_name', label: 'สาขาปลายทาง' },
              { key: 'vehicle_count', label: 'จำนวนรถ' },
              { key: 'status', label: 'สถานะ' }
            ]}
            data={items.map((i) => ({
              ...i,
              from_branch_name: branches?.find(b => b.id === i.from_branch_id)?.branch_name || '-',
              to_branch_name: branches?.find(b => b.id === i.to_branch_id)?.branch_name || '-',
              vehicle_count: `${i.vehicles?.length || 0} คัน`
            }))}
            onSelect={onRowClick}
          />
          <SearchBar value={searchTerm.startsWith('type:') ? '' : searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่โอน, สาขา..." />
        </div>
      </div>
      
      {/* DataGrid */}
      <DataGrid
        data={items}
        onRowClick={onRowClick}
        columns={[
          { 
            header: 'ประเภท', 
            key: 'transfer_type',
            render: (item) => {
              const types: Record<string, { label: string, color: string }> = {
                branch: { label: 'โอนต่างสาขา', color: 'bg-slate-50 text-slate-600 border-slate-200' },
                warehouse: { label: 'โอนคลัง', color: 'bg-primary-50 text-primary-600 border-primary-100' },
                receiving: { label: 'รับเข้าโอนย้าย', color: 'bg-primary-50 text-primary-600 border-primary-100' },
                approval: { label: 'รออนุมัติ', color: 'bg-amber-50 text-amber-600 border-amber-100' }
              };
              const config = types[item.transfer_type || 'branch'] || types.branch;
              return (
                <BodyText as="span" className={`px-2.5 py-1 rounded-md text-[10px] font-medium uppercase tracking-widest border shadow-sm ${config?.color}`}>
                  {config?.label}
                </BodyText>
              );
            }
          },
          { header: 'เลขที่ใบโอนย้าย', key: 'transfer_no', render: (item) => <BodyText as="span" className="text-sm font-medium text-slate-800 tracking-tight">{item.transfer_no}</BodyText> },
          { header: 'วันที่บันทึก', key: 'transfer_date', align: 'center', render: (item) => <BodyText as="span" className="text-sm font-medium text-slate-600 tabular-nums">{item.transfer_date}</BodyText> },
          { 
            header: 'สาขาต้นทาง', 
            key: 'from_branch_id',
            render: (item) => {
              const branch = branches?.find((b: BranchItem) => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
              const wh = warehouses?.find((w: WarehouseItem) => w.id === item.from_warehouse_id);
              return (
                <div className="flex flex-col">
                  <BodyText as="span" className="text-sm font-medium text-slate-800 mb-0.5">{branch?.branch_name || '-'}</BodyText>
                  <BodyText as="span" className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">{wh?.warehouse_name || '-'}</BodyText>
                </div>
              );
            }
          },
          { 
            header: 'สาขาปลายทาง', 
            key: 'to_branch_id',
            render: (item) => {
              const branch = branches?.find((b: BranchItem) => b.branch_id === item.to_branch_id || b.id === item.to_branch_id);
              const wh = warehouses?.find((w: WarehouseItem) => w.id === item.to_warehouse_id);
              return (
                <div className="flex flex-col">
                  <BodyText as="span" className="text-sm font-medium text-slate-800 mb-0.5">{branch?.branch_name || '-'}</BodyText>
                  <BodyText as="span" className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">{wh?.warehouse_name || '-'}</BodyText>
                </div>
              );
            }
          },
          {
            header: 'จำนวนรถ',
            align: 'center',
            render: (item) => <BodyText as="span" className="bg-slate-50 text-slate-600 px-3 py-1 rounded-md text-[11px] font-medium border border-slate-200 shadow-sm">{item.vehicles?.length || 0} คัน</BodyText>
          },
          {
            header: 'สถานะ',
            align: 'center',
            render: (item) => {
              const configs: Record<string, string> = {
                pending: 'bg-amber-50 text-amber-600 border-amber-200',
                approved: 'bg-blue-50 text-blue-600 border-blue-200',
                completed: 'bg-primary-50 text-primary-600 border-primary-200',
                cancelled: 'bg-red-50 text-red-600 border-red-200',
              };
              const labels: Record<string, string> = {
                pending: 'รออนุมัติ',
                approved: 'อนุมัติแล้ว',
                completed: 'สำเร็จ',
                cancelled: 'ยกเลิก',
              };
              const status = item.status || 'pending';
              return (
                <BodyText as="span" className={`px-3 py-1 rounded-md text-[10px] font-medium uppercase tracking-widest border shadow-sm ${configs[status] || 'bg-slate-50 text-slate-400 border-slate-200'}`}>
                  {labels[status] || status}
                </BodyText>
              );
            }
          },
          {
            header: 'เครื่องมือ',
            align: 'center',
            render: (item) => (
              <div className="flex justify-center gap-2">
                <button 
                  onClick={e => { e.stopPropagation(); onRowClick(item); }} 
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all group/btn ${
                    item.status === 'completed'
                      ? 'bg-slate-800 border-slate-900 text-white hover:bg-slate-700 shadow-sm'
                      : item.status === 'cancelled'
                        ? 'bg-slate-800 border-slate-900 text-white hover:bg-red-600 hover:border-red-600 shadow-sm'
                        : 'bg-white border-slate-200 text-blue-600 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm'
                  }`}
                  title={
                    item.status === 'completed'
                      ? 'ดูรายละเอียด (สำเร็จแล้ว)'
                      : item.status === 'cancelled'
                        ? 'ดูรายละเอียด (ยกเลิกแล้ว)'
                        : 'แก้ไข/ดูข้อมูล'
                  }
                >
                  {item.status === 'completed' || item.status === 'cancelled' ? (
                    <TbSearch className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  ) : (
                    <FaPencil className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                  )}
                </button>
              </div>
            )
          }
        ]}
      />
      
      {/* Pagination */}
      <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <BodyText className="text-xs font-medium text-slate-500">
          แสดงรายการที่ {(currentPage - 1) * pageSize + 1} ถึง {Math.min(currentPage * pageSize, items.length)} จากทั้งหมด {items.length} รายการ
        </BodyText>
        <Pagination 
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={items.length}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
    </div>
  );
};

export default TransferHistoryTable;
