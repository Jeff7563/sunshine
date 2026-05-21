import { FaPlus, FaPencil } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription, TbSearch, TbBan } from 'react-icons/tb';
<<<<<<< HEAD:frontend/src/features/stock/stock-cost/components/CostDashboard.tsx
import { SummaryCard, SearchBar, DashboardMainTable, InquiryButton, ActionSpeedDial } from '../../components';
import { formatDate } from '../../utils/formatDate';
import { Alert } from '@/utils/sweetalert';
import type { StockCostItem } from '../types';
import type { StockBranch } from '../../stock-branch/types';
=======
import { SummaryCard, SearchBar, DashboardMainTable, InquiryButton } from '../../../components';
import { formatDate } from '../../../utils/formatDate';
import type { StockCostItem } from '../types';
import type { BranchItem } from '../../../types';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/pd/stock-cost/components/CostDashboard.tsx

interface CostDashboardProps {
  items: StockCostItem[];
  filteredItems: StockCostItem[];
  paginatedItems: StockCostItem[];
  branches: StockBranch[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  statusFilter: 'all' | 'recorded' | 'pending' | 'cancelled';
  setStatusFilter: (v: 'all' | 'recorded' | 'pending' | 'cancelled') => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
  onNew: () => void;
  onEdit: (item: StockCostItem) => void;
  onRequestCancel: (id: number, reason: string) => void;
}

const statusBadge = (status: string) => {
  const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-widest shadow-sm border whitespace-nowrap inline-flex items-center justify-center gap-1.5";
  switch (status) {
    case 'recorded': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>✓ บันทึกต้นทุนแล้ว</span>;
    case 'pending': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>◷ รอดำเนินการ</span>;
    case 'cancelled': return <span className={`${base} bg-red-50 text-red-500 border-red-200`}>✕ ยกเลิกรายการ</span>;
    default: return null;
  }
};

const CostDashboard = ({
  items, filteredItems, paginatedItems, branches,
  searchTerm, setSearchTerm, statusFilter, setStatusFilter,
  currentPage, setCurrentPage, pageSize, setPageSize,
  onNew, onEdit, onRequestCancel,
}: CostDashboardProps) => {
  return (
    <div className="space-y-6 p-8">
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm"><TbCurrencyBaht size={32} /></div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">ระบบบันทึกต้นทุน</h1>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <button onClick={onNew} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><FaPlus size={18} /></div>
                <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">บันทึกต้นทุนใหม่</p>
              </div>
              <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ลงรายละเอียดราคาทุนรายคัน อ้างอิงจากใบรับสินค้า</p>
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <SummaryCard icon={TbCurrencyBaht} label="ยอดเงินทุนสะสม" value={items.reduce((s, i) => s + (i.status === 'recorded' ? (Number(i.total_amount_inc_tax) || 0) : 0), 0).toLocaleString()} unit="บาท" color="orange" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        <SummaryCard icon={TbFileDescription} label="เอกสารค้างบันทึก" value={items.filter(i => i.status === 'pending').length} unit="บิล" color="amber" isActive={statusFilter === 'pending'} onClick={() => setStatusFilter('pending')} />
        <SummaryCard icon={TbCurrencyBaht} label="บันทึกสำเร็จวันนี้" value={items.filter(i => i.status === 'recorded').length} unit="บิล" color="emerald" isActive={statusFilter === 'recorded'} onClick={() => setStatusFilter('recorded')} />
        <SummaryCard icon={TbCurrencyBaht} label="ยกเลิกรายการ" value={items.filter(i => i.status === 'cancelled').length} unit="บิล" color="gray" isActive={statusFilter === 'cancelled'} onClick={() => setStatusFilter('cancelled')} />
      </section>

      <DashboardMainTable
        title="บันทึกข้อมูลต้นทุนสินค้ารับ"
        icon={TbFileDescription}
        headerActions={
          <>
            <InquiryButton title="สอบถามเอกสารต้นทุน" columns={[{ key: 'cost_code', label: 'เลขที่เอกสาร' }, { key: 'receive_ref_no', label: 'เลขที่ใบรับ' }, { key: 'creditor_name', label: 'ผู้จำหน่าย' }]} data={items} onSelect={onEdit} />
            <div className="w-px h-8 bg-gray-800" />
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาบันทึกต้นทุน..." />
          </>
        }
        data={paginatedItems}
        onRowClick={onEdit}
        getRowStyle={(item) => 
          item.status === 'cancelled' 
            ? 'border-l-[6px] border-l-red-500 bg-red-50/10 opacity-70 transition-all grayscale-[0.3]' 
            : ''
        }
        columns={[
          { header: 'เลขที่รับ', key: 'receive_ref_no', width: '12%', render: (item: StockCostItem) => <span className={`text-sm font-bold whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'} tracking-tight`}>{item.receive_ref_no}</span> },
          { header: 'ใบกำกับ', key: 'tax_invoice_no', width: '12%', render: (item: StockCostItem) => <span className={`text-sm font-semibold whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.tax_invoice_no || '-'}</span> },
          { header: 'วันที่รับ', key: 'record_date', width: '12%', render: (item: StockCostItem) => <span className={`text-sm font-semibold tabular-nums whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{formatDate(item.record_date)}</span> },
          { header: 'สาขา', key: 'branch_id', width: '12%', render: (item: StockCostItem) => <span className={`text-sm font-semibold ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{branches.find(b => b.id === item.branch_id)?.branch_name || '-'}</span> },
          { header: 'เจ้าหนี้', width: '20%', render: (item: StockCostItem) => <span className={`text-sm font-bold uppercase truncate max-w-[300px] ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`} title={item.creditor_name}>{item.creditor_name}</span> },
          { header: 'เลขที่ใบส่ง', key: 'delivery_no', width: '12%', render: (item: StockCostItem) => <span className={`text-sm font-semibold whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.delivery_no || '-'}</span> },
          { header: 'จำนวนคัน', align: 'center', width: '8%', render: (item: StockCostItem) => <span className={`px-3 py-1.5 rounded-lg text-sm font-bold border shadow-sm whitespace-nowrap ${item.status === 'cancelled' ? 'bg-gray-100/50 text-gray-400 border-gray-100' : 'bg-gray-50 text-gray-700 border-gray-200'}`}>{(item.vehicles || []).length} คัน</span> },
          { header: 'สถานะ', align: 'center', width: '10%', render: (item: StockCostItem) => statusBadge(item.status) },
          {
            header: 'เครื่องมือ', align: 'center', width: '10%',
            render: (item: StockCostItem) => (
              <div className="flex justify-center gap-2 transition-all">
                <button 
                  onClick={e => { e.stopPropagation(); onEdit(item); }} 
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${
                    item.status === 'cancelled'
                      ? 'bg-slate-900 border-slate-900 text-white hover:bg-red-600 hover:border-red-600'
                      : 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                  }`}
                  title={item.status === 'cancelled' ? 'ดูรายละเอียด (ยกเลิกแล้ว)' : 'แก้ไขรายการ'}
                >
                  {item.status === 'cancelled' ? (
                    <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  ) : (
                    <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  )}
                </button>
                
                {item.status !== 'cancelled' && (
                  <button 
                    onClick={e => { e.stopPropagation(); onRequestCancel(item.id); }} 
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
                    title="ยกเลิกรายการ"
                  >
                    <TbBan className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                  </button>
                )}
              </div>
            )
          }
        ]}
        pagination={{ currentPage, totalItems: filteredItems.length, pageSize, onPageChange: setCurrentPage, onPageSizeChange: setPageSize }}
      />
      <ActionSpeedDial actions={['receipt']} onAction={action => { if (action === 'receipt') Alert.info('กำลังเตรียมใบรับสินค้า...', 'ระบบกำลังประมวลผลเอกสารเพื่อดาวน์โหลด'); }} />
    </div>
  );
};

export default CostDashboard;
