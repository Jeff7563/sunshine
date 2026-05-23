import { TbFileDescription, TbSearch } from 'react-icons/tb';
import { FaPencil } from 'react-icons/fa6';
import { SearchBar, DashboardMainTable } from '@/features/stock/components';

import type { BranchItem, WarehouseItem } from '@/features/stock/types';
import type { StockTransferItem } from '../types';

interface TransferHistoryTableProps {
  items: StockTransferItem[];
  branches?: any[];
  warehouses?: any[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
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
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onRowClick,
}: TransferHistoryTableProps) => {
  return (
    <DashboardMainTable
      title="เธฃเธฒเธขเธเธฒเธฃเธเธฃเธฐเธงเธฑเธ•เธดเธเธฒเธฃเนเธญเธเธขเนเธฒเธข"
      icon={TbFileDescription}
      headerActions={
        <div className="flex items-center gap-4">
          <select
            className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:border-orange-500 shadow-sm"
            value={searchTerm.startsWith('type:') ? searchTerm.split(':')[1] : ''}
            onChange={(e) => setSearchTerm(e.target.value ? `type:${e.target.value}` : '')}
          >
            <option value="">เธ—เธธเธเธเธฃเธฐเน€เธ เธ—</option>
            <option value="branch">เนเธญเธเธ•เนเธฒเธเธชเธฒเธเธฒ</option>
            <option value="warehouse">เนเธญเธเธเธฅเธฑเธ</option>
            <option value="receiving">เธฃเธฑเธเน€เธเนเธฒเนเธญเธเธขเนเธฒเธข</option>
            <option value="approval">เธฃเธญเธญเธเธธเธกเธฑเธ•เธด</option>
          </select>
          <SearchBar value={searchTerm.startsWith('type:') ? '' : searchTerm} onChange={setSearchTerm} placeholder="เธเนเธเธซเธฒเน€เธฅเธเธ—เธตเนเนเธญเธ, เธชเธฒเธเธฒ..." />
        </div>
      }
      data={items}
      onRowClick={onRowClick}
      columns={[
        {
          header: 'เธเธฃเธฐเน€เธ เธ—',
          key: 'transfer_type',
          render: (item) => {
            const types: Record<string, { label: string, color: string }> = {
              branch: { label: 'เนเธญเธเธ•เนเธฒเธเธชเธฒเธเธฒ', color: 'bg-blue-50 text-blue-600 border-blue-200' },
              warehouse: { label: 'เนเธญเธเธเธฅเธฑเธ', color: 'bg-purple-50 text-purple-600 border-purple-200' },
              receiving: { label: 'เธฃเธฑเธเน€เธเนเธฒเนเธญเธเธขเนเธฒเธข', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
              approval: { label: 'เธฃเธญเธญเธเธธเธกเธฑเธ•เธด', color: 'bg-amber-50 text-amber-600 border-amber-200' }
            };
            const config = types[item.transfer_type || 'branch'] || types.branch;
            if (!config) {
              throw new Error('Config is undefined');
            }
            return (
              <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border shadow-sm ${config.color}`}>
                {config.label}
              </span>
            );
          }
        },
        { header: 'เน€เธฅเธเธ—เธตเนเนเธเนเธญเธเธขเนเธฒเธข', key: 'transfer_no', render: (item) => <span className="text-base font-bold text-orange-600 tracking-tight">{item.transfer_no}</span> },
        { header: 'เธงเธฑเธเธ—เธตเนเธเธฑเธเธ—เธถเธ', key: 'transfer_date', align: 'center', render: (item) => <span className="text-base font-semibold text-gray-950 tabular-nums">{item.transfer_date}</span> },
        {
          header: 'เธชเธฒเธเธฒเธ•เนเธเธ—เธฒเธ',
          key: 'from_branch_id',
          render: (item) => {
            const branch = branches?.find(b => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
            const wh = warehouses?.find(w => w.id === item.from_warehouse_id);
            return (
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-950">{branch?.branch_name || '-'}</span>
                <span className="text-sm font-semibold text-gray-400 uppercase tracking-tight">{wh?.warehouse_name || '-'}</span>
              </div>
            );
          }
        },
        {
          header: 'เธชเธฒเธเธฒเธเธฅเธฒเธขเธ—เธฒเธ',
          key: 'to_branch_id',
          render: (item) => {
            const branch = branches?.find(b => b.branch_id === item.to_branch_id || b.id === item.to_branch_id);
            const wh = warehouses?.find(w => w.id === item.to_warehouse_id);
            return (
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-gray-950">{branch?.branch_name || '-'}</span>
                <span className="text-sm font-semibold text-gray-400 uppercase tracking-tight">{wh?.warehouse_name || '-'}</span>
              </div>
            );
          }
        },
        {
          header: 'เธเธณเธเธงเธเธฃเธ–',
          align: 'center',
          render: (item) => <span className="bg-gray-50 text-gray-950 px-3 py-1 rounded-lg text-sm font-bold border border-gray-200 shadow-sm">{item.vehicles?.length || 0} เธเธฑเธ</span>
        },
        {
          header: 'เธชเธ–เธฒเธเธฐ',
          align: 'center',
          render: (item) => {
            const configs: Record<string, string> = {
              pending: 'bg-amber-50 text-amber-600 border-amber-200',
              approved: 'bg-blue-50 text-blue-600 border-blue-200',
              completed: 'bg-emerald-50 text-emerald-600 border-emerald-200',
              cancelled: 'bg-red-50 text-red-600 border-red-200',
            };
            const labels: Record<string, string> = {
              pending: 'เธฃเธญเธญเธเธธเธกเธฑเธ•เธด',
              approved: 'เธญเธเธธเธกเธฑเธ•เธดเนเธฅเนเธง',
              completed: 'เธชเธณเน€เธฃเนเธ',
              cancelled: 'เธขเธเน€เธฅเธดเธ',
            };
            const status = item.status || 'pending';
            return (
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border shadow-sm ${configs[status] || 'bg-gray-50 text-gray-400 border-gray-200'}`}>
                {labels[status] || status}
              </span>
            );
          }
        },
        {
          header: 'เน€เธเธฃเธทเนเธญเธเธกเธทเธญ',
          align: 'center',
          render: (item) => (
            <div className="flex justify-center gap-2">
              <button
                onClick={e => { e.stopPropagation(); onRowClick(item); }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${item.status === 'completed'
                  ? 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800 hover:border-slate-800 shadow-md'
                  : item.status === 'cancelled'
                    ? 'bg-slate-900 border-slate-900 text-white hover:bg-red-600 hover:border-red-600 shadow-md'
                    : 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                  }`}
                title={
                  item.status === 'completed'
                    ? 'เธ”เธนเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ” (เธชเธณเน€เธฃเนเธเนเธฅเนเธง)'
                    : item.status === 'cancelled'
                      ? 'เธ”เธนเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ” (เธขเธเน€เธฅเธดเธเนเธฅเนเธง)'
                      : 'เนเธเนเนเธ/เธ”เธนเธเนเธญเธกเธนเธฅ'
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
          ? 'border-l-[6px] border-l-red-500 bg-red-50/10 opacity-70 transition-all grayscale-[0.3]'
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
