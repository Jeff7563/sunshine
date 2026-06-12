import { TbFileDescription, TbSearch } from 'react-icons/tb';
import { FaPencil } from 'react-icons/fa6';
import { SearchBar, DashboardMainTable } from '@/features/stock/components';
import { DateFilterValue, InquiryButton } from '@/components';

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
    <DashboardMainTable
      title="รายการประวัติการโอนย้าย"
      icon={TbFileDescription}
      dateFilter={{
        value: dateFilterVal,
        onChange: setDateFilterVal,
        label: 'กรองวันที่'
      }}
      headerActions={
        <>
          <select 
            className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:border-orange-500 shadow-sm shrink-0"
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
        </>
      }
      data={items}
      onRowClick={onRowClick}
      columns={[
        { 
          header: 'ประเภท', 
          key: 'transfer_type',
          render: (item) => {
            const types: Record<string, { label: string, color: string }> = {
              branch: { label: 'โอนต่างสาขา', color: 'bg-blue-50 text-blue-600 border-blue-200' },
              warehouse: { label: 'โอนคลัง', color: 'bg-purple-50 text-purple-600 border-purple-200' },
              receiving: { label: 'รับเข้าโอนย้าย', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
              approval: { label: 'รออนุมัติ', color: 'bg-amber-50 text-amber-600 border-amber-200' }
            };
            const config = types[item.transfer_type || 'branch'] || types.branch;
            if (!config) return null;
            return (
              <BodyText as="span" className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border shadow-sm ${config.color}`}>
                {config.label}
              </BodyText>
            );
          }
        },
        { header: 'เลขที่ใบโอนย้าย', key: 'transfer_no', render: (item) => <BodyText as="span" className="text-base font-bold text-orange-600 tracking-tight">{item.transfer_no}</BodyText> },
        { header: 'วันที่บันทึก', key: 'transfer_date', align: 'center', render: (item) => <BodyText as="span" className="text-base font-semibold text-gray-950 tabular-nums">{item.transfer_date}</BodyText> },
        { 
          header: 'สาขาต้นทาง', 
          key: 'from_branch_id',
          render: (item) => {
            const branch = branches?.find((b: BranchItem) => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
            const wh = warehouses?.find((w: WarehouseItem) => w.id === item.from_warehouse_id);
            return (
              <div className="flex flex-col">
                <BodyText as="span" className="text-sm font-semibold text-gray-950">{branch?.branch_name || '-'}</BodyText>
                <BodyText as="span" className="text-sm font-semibold text-gray-400 uppercase tracking-tight">{wh?.warehouse_name || '-'}</BodyText>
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
                <BodyText as="span" className="text-sm font-semibold text-gray-950">{branch?.branch_name || '-'}</BodyText>
                <BodyText as="span" className="text-sm font-semibold text-gray-400 uppercase tracking-tight">{wh?.warehouse_name || '-'}</BodyText>
              </div>
            );
          }
        },
        {
          header: 'จำนวนรถ',
          align: 'center',
          render: (item) => <BodyText as="span" className="bg-gray-50 text-gray-950 px-3 py-1 rounded-lg text-sm font-bold border border-gray-200 shadow-sm">{item.vehicles?.length || 0} คัน</BodyText>
        },
        {
          header: 'สถานะ',
          align: 'center',
          render: (item) => {
            const configs: Record<string, string> = {
              pending: 'bg-amber-50 text-amber-600 border-amber-200',
              approved: 'bg-blue-50 text-blue-600 border-blue-200',
              completed: 'bg-emerald-50 text-emerald-600 border-emerald-200',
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
              <BodyText as="span" className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border shadow-sm ${configs[status] || 'bg-gray-50 text-gray-400 border-gray-200'}`}>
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
                className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${
                  item.status === 'completed'
                    ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800 hover:border-slate-800 shadow-md'
                    : item.status === 'cancelled'
                      ? 'bg-slate-900 border-slate-900 text-white hover:bg-red-600 hover:border-red-600 shadow-md'
                      : 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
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
                  <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                ) : (
                  <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                )}
              </button>
            </div>
          )
        }
      ]}
      getRowStyle={(item) => 
        item.status === 'cancelled' 
          ? 'bg-red-50/10 opacity-70 transition-all grayscale-[0.3]' 
          : ''
      }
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
