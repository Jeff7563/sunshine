import { FaPlus, FaPencil, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbTools, TbSearch, TbBan } from 'react-icons/tb';
import { SummaryCard, SearchBar, DashboardMainTable, ActionSpeedDial } from '@/components';
import { Alert } from '@/utils/sweetalert';
import type { StockRepairItem, RepairLineFormData } from '../types';

interface RepairDashboardProps {
  items: StockRepairItem[];
  paginatedItems: StockRepairItem[];
  totalItems: number;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  statusFilter: 'all' | 'recorded' | 'pending' | 'cancelled';
  setStatusFilter: (v: 'all' | 'recorded' | 'pending' | 'cancelled') => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
  onNew: () => void;
  onEdit: (item: StockRepairItem) => void;
  onRequestCancel: (id: number) => void;
  onOpenInquiry: () => void;
}

const RepairDashboard = ({
  items, paginatedItems, totalItems,
  searchTerm, setSearchTerm, statusFilter, setStatusFilter,
  currentPage, setCurrentPage, pageSize, setPageSize,
  onNew, onEdit, onRequestCancel, onOpenInquiry,
}: RepairDashboardProps) => {
  return (
    <div className="space-y-6 p-8">
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm"><TbTools size={32} /></div>
            <h1 className="text-2xl font-bold text-gray-950 tracking-tight">เธเธฒเธฃเธเธฑเธ”เธเธฒเธฃเธ•เนเธเธ—เธธเธเนเธฅเธฐเธเธฃเธฐเธงเธฑเธ•เธดเธเธฒเธเธเนเธญเธก</h1>
          </div>
          <h3 className="text-xl font-semibold text-gray-950 tracking-tight mb-4 px-1">เธฃเธฒเธขเธเธฒเธฃเธเธฑเธเธ—เธถเธเธ”เนเธงเธ</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <button onClick={onNew} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><FaPlus size={18} /></div>
                <p className="text-base font-semibold text-gray-950 group-hover:text-orange-700 transition-colors">เธเธฑเธเธ—เธถเธเธเธฒเธเธเนเธญเธกเนเธซเธกเน</p>
              </div>
              <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เน€เธเธดเธ” JOB เนเธซเธกเนเนเธฅเธฐเธฃเธฐเธเธธเธฃเธฒเธขเธเธฒเธฃเธญเธฐเนเธซเธฅเนเธ—เธตเนเนเธเนเธชเธณเธซเธฃเธฑเธเธฃเธ–เนเธ•เนเธฅเธฐเธเธฑเธ (Key-in เธซเธฃเธทเธญ Import Excel)</p>
            </button>
            <button onClick={onOpenInquiry} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><FaMagnifyingGlass size={18} /></div>
                <p className="text-base font-semibold text-gray-950 group-hover:text-orange-700 transition-colors">เธชเธญเธเธ–เธฒเธกเธฃเธฒเธขเธเธฒเธฃเธเนเธญเธกเนเธ•เนเธฅเธฐเธเธฑเธ</p>
              </div>
              <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เธเนเธเธซเธฒเธเธฃเธฐเธงเธฑเธ•เธดเธเธฒเธฃเธเนเธญเธกเนเธฅเธฐเน€เธเธดเธเธญเธฐเนเธซเธฅเนเนเธขเธเธ•เธฒเธกเธซเธกเธฒเธขเน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ</p>
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <SummaryCard icon={TbTools} label="เธเธณเธเธงเธเธเธฒเธเธเนเธญเธกเธ—เธฑเนเธเธซเธกเธ”" value={items.length} unit="เธฃเธฒเธขเธเธฒเธฃ" color="orange" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        <SummaryCard icon={TbTools} label="เธเธฒเธเธเนเธญเธกเธ—เธตเนเน€เธชเธฃเนเธเธชเธดเนเธ" value={items.filter(i => i.current_status === 'completed').length} unit="เธฃเธฒเธขเธเธฒเธฃ" color="emerald" isActive={statusFilter === 'recorded'} onClick={() => setStatusFilter('recorded')} />
        <SummaryCard icon={TbTools} label="เธเธฒเธเธเนเธญเธกเธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ" value={items.filter(i => i.current_status === 'pending').length} unit="เธฃเธฒเธขเธเธฒเธฃ" color="amber" isActive={statusFilter === 'pending'} onClick={() => setStatusFilter('pending')} />
        <SummaryCard icon={TbTools} label="เธฃเธฒเธขเธเธฒเธฃเธ—เธตเนเธขเธเน€เธฅเธดเธ" value={items.filter(i => i.current_status === 'cancelled').length} unit="เธฃเธฒเธขเธเธฒเธฃ" color="rose" isActive={statusFilter === 'cancelled'} onClick={() => setStatusFilter('cancelled')} />
      </section>

      <DashboardMainTable
        title="เธฃเธฒเธขเธเธฒเธฃเธเธฒเธเธเนเธญเธกเนเธฅเธฐเธ•เนเธเธ—เธธเธเธชเธฐเธชเธก"
        icon={TbTools}
        headerActions={
          <div className="flex items-center gap-6">
            <div className="w-80">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="เธเนเธเธซเธฒเน€เธฅเธ JOB, เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ..."
                isTransparent
              />
            </div>
            <div className="h-8 w-px bg-gray-800" /> {/* Divider */}
            <div className="flex items-center gap-1.5 p-1 bg-gray-900 border border-gray-800 rounded-xl shadow-inner shrink-0">
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === 'pending' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ
              </button>
              <button
                onClick={() => setStatusFilter('recorded')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === 'recorded' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                เน€เธชเธฃเนเธเธชเธดเนเธ
              </button>
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === 'all' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                เธ—เธฑเนเธเธซเธกเธ”
              </button>
            </div>
          </div>
        }
        data={paginatedItems}
        onRowClick={onEdit}
        rowClassName={(item) => 
          item.current_status === 'cancelled' 
            ? 'border-l-[6px] border-l-red-500 bg-red-50/10 opacity-70 transition-all grayscale-[0.3]' 
            : ''
        }
        columns={[
          { header: 'เน€เธฅเธเธ—เธตเน JOB', key: 'job_no', width: '10%', render: (item) => <span className={`text-sm font-semibold tracking-tight uppercase whitespace-nowrap ${item.current_status === 'cancelled' ? 'text-gray-700' : 'text-gray-950'}`}>{item.job_no}</span> },
          { header: 'เธงเธฑเธเธ—เธตเน', key: 'record_date', width: '8%', render: (item) => <span className={`text-sm font-semibold tabular-nums whitespace-nowrap ${item.current_status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.record_date}</span> },
          { header: 'เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ', key: 'chassis_no', width: '15%', render: (item) => <span className={`text-sm font-semibold tracking-tight whitespace-nowrap ${item.current_status === 'cancelled' ? 'text-gray-700' : 'text-gray-950'}`}>{item.chassis_no}</span> },
          { header: 'เธฃเธ– / เธ—เธฐเน€เธเธตเธขเธ', width: '12%', render: (item) => <span className={`text-sm font-semibold truncate max-w-[150px] ${item.current_status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.brand} {item.model_desc}</span> },
          { header: 'เธเธนเนเธฃเธฑเธเธเธดเธ”เธเธญเธ', width: '10%', render: (item) => <span className={`text-sm font-semibold truncate ${item.current_status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.mechanic_id || '-'}</span> },
          { header: 'เธขเธญเธ”เธชเธธเธ—เธเธด', align: 'right', width: '10%', render: (item) => <span className={`text-sm font-bold tabular-nums whitespace-nowrap pr-4 ${item.current_status === 'cancelled' ? 'text-gray-700' : 'text-gray-950'}`}>{(item.repair_items || []).reduce((ls: number, li: RepairLineFormData) => ls + ((li.quantity || 1) * li.unit_cost), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span> },
          { header: 'เธขเธญเธ”เธฃเธงเธก', align: 'right', width: '10%', render: (item) => <span className={`text-sm font-bold tabular-nums whitespace-nowrap pr-4 ${item.current_status === 'cancelled' ? 'text-gray-700' : 'text-gray-950'}`}>{(item.repair_items || []).reduce((s: number, i: RepairLineFormData) => s + ((i.quantity || 1) * i.unit_cost * (1 + (item.vat_rate / 100))), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span> },
          {
            header: 'เธชเธ–เธฒเธเธฐ', align: 'center', width: '10%',
            render: (item) => {
              const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-widest shadow-sm border whitespace-nowrap inline-flex items-center justify-center gap-1.5";
              switch (item.current_status) {
                case 'pending': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>โ—ท เธฃเธญเธ”เธณเน€เธเธดเธเธเธฒเธฃ</span>;
                case 'completed': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>โ“ เน€เธชเธฃเนเธเธชเธดเนเธ</span>;
                case 'cancelled': return <span className={`${base} bg-red-50 text-red-500 border-red-200`}>โ• เธขเธเน€เธฅเธดเธเธฃเธฒเธขเธเธฒเธฃ</span>;
                default: return null;
              }
            }
          },
          {
            header: 'เน€เธเธฃเธทเนเธญเธเธกเธทเธญ', align: 'center', width: '9%',
            render: (item) => (
              <div className="flex justify-center gap-1.5">
                <button 
                  onClick={e => { e.stopPropagation(); onEdit(item); }} 
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all shadow-sm ${
                    item.current_status === 'cancelled'
                      ? 'bg-slate-900 border-slate-900 text-white hover:bg-red-600 hover:border-red-600'
                      : 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50'
                  }`}
                  title={item.current_status === 'cancelled' ? 'เธ”เธนเธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ” (เธขเธเน€เธฅเธดเธเนเธฅเนเธง)' : 'เนเธเนเนเธเธฃเธฒเธขเธเธฒเธฃ'}
                >
                  {item.current_status === 'cancelled' ? (
                    <TbSearch size={14} />
                  ) : (
                    <FaPencil size={12} />
                  )}
                </button>
                
                {item.current_status !== 'cancelled' && (
                  <button onClick={e => { e.stopPropagation(); onRequestCancel(item.id); }} className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 transition-all shadow-sm" title="เธขเธเน€เธฅเธดเธเธฃเธฒเธขเธเธฒเธฃ"><TbBan size={16} /></button>
                )}
              </div>
            )
          }
        ]}
        pagination={{ currentPage, totalItems, pageSize, onPageChange: setCurrentPage, onPageSizeChange: setPageSize }}
      />
      <ActionSpeedDial actions={['export_excel', 'print_form']} onAction={action => {
        if (action === 'print_form') Alert.info('เธเธณเธฅเธฑเธเธเธดเธกเธเนเน€เธญเธเธชเธฒเธฃ...', 'เธฃเธฐเธเธเธเธณเธฅเธฑเธเน€เธ•เธฃเธตเธขเธกเนเธเธฅเนเน€เธเธทเนเธญเธ”เธฒเธงเธเนเนเธซเธฅเธ”');
        if (action === 'export_excel') Alert.info('เธเธณเธฅเธฑเธเธชเนเธเธญเธญเธเธเนเธญเธกเธนเธฅ...', 'เธฃเธฐเธเธเธเธณเธฅเธฑเธเน€เธ•เธฃเธตเธขเธกเนเธเธฅเน Excel');
      }} />
    </div>
  );
};

export default RepairDashboard;
