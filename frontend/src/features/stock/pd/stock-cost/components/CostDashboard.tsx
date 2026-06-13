import { FaPlus, FaPencil } from 'react-icons/fa6';
import { TbCurrencyBaht, TbFileDescription, TbSearch, TbBan } from 'react-icons/tb';
import { SummaryCard, SearchBar, DashboardMainTable, InquiryButton, FeatureCard, PageTitle } from '@/components';
import type { DateFilterValue } from '@/components';
import { formatDate } from '../../../utils/formatDate';
import type { StockCostItem } from '../types';
import type { BranchItem } from '../../../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface CostDashboardProps {
  items: StockCostItem[];
  filteredItems: StockCostItem[];
  paginatedItems: StockCostItem[];
  branches: BranchItem[];
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  statusFilter: 'all' | 'recorded' | 'pending' | 'cancelled';
  setStatusFilter: (v: 'all' | 'recorded' | 'pending' | 'cancelled') => void;
  dateFilterVal: DateFilterValue;
  setDateFilterVal: (v: DateFilterValue) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
  onNew: () => void;
  onEdit: (item: StockCostItem) => void;
  onRequestCancel: (id: number) => void;
}

const statusBadge = (status: string) => {
  const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-widest shadow-sm border whitespace-nowrap inline-flex items-center justify-center gap-1.5";
  switch (status) {
    case 'recorded': return <BodyText as="span" className={`${base} bg-primary-50 text-primary-600 border-primary-200`}>✓ บันทึกต้นทุนแล้ว</BodyText>;
    case 'pending': return <BodyText as="span" className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>◷ รอดำเนินการ</BodyText>;
    case 'cancelled': return <BodyText as="span" className={`${base} bg-red-50 text-red-500 border-red-200`}>✕ ยกเลิกรายการ</BodyText>;
    default: return null;
  }
};

const CostDashboard = ({
  items, filteredItems, paginatedItems, branches,
  searchTerm, setSearchTerm, statusFilter, setStatusFilter,
  dateFilterVal, setDateFilterVal,
  currentPage, setCurrentPage, pageSize, setPageSize,
  onNew, onEdit, onRequestCancel,
}: CostDashboardProps) => {
  return (
    <div className="space-y-6 p-8">
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500 shadow-sm">
            <TbCurrencyBaht size={22} />
          </div>
          <div>
            <PageTitle>ระบบบันทึกต้นทุน</PageTitle>
          </div>
        </div>

        <SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <FeatureCard
            icon={FaPlus}
            title="บันทึกต้นทุนใหม่"
            description="ลงรายละเอียดราคาทุนรายคัน อ้างอิงจากใบรับสินค้า"
            variant="accent"
            onClick={onNew}
          />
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
        dateFilter={{
          value: dateFilterVal,
          onChange: setDateFilterVal,
          label: 'กรองวันที่'
        }}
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
            ? 'bg-red-50/10 opacity-70 transition-all grayscale-[0.3]' 
            : ''
        }
        columns={[
          { header: 'เลขที่รับ', key: 'receive_ref_no', width: '12%', render: (item: StockCostItem) => <BodyText as="span" className={`text-sm font-bold whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'} tracking-tight`}>{item.receive_ref_no}</BodyText> },
          { header: 'ใบกำกับ', key: 'tax_invoice_no', width: '12%', render: (item: StockCostItem) => <BodyText as="span" className={`text-sm font-semibold whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.tax_invoice_no || '-'}</BodyText> },
          { header: 'วันที่รับ', key: 'record_date', width: '12%', render: (item: StockCostItem) => <BodyText as="span" className={`text-sm font-semibold tabular-nums whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{formatDate(item.record_date)}</BodyText> },
          { header: 'สาขา', key: 'branch_id', width: '12%', render: (item: StockCostItem) => <BodyText as="span" className={`text-sm font-semibold ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{branches.find((b: BranchItem) => b.branch_id === item.branch_id)?.branch_name || '-'}</BodyText> },
          { header: 'เจ้าหนี้', width: '20%', render: (item: StockCostItem) => <BodyText as="span" className={`text-sm font-bold uppercase truncate max-w-[300px] ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`} title={item.creditor_name}>{item.creditor_name}</BodyText> },
          { header: 'เลขที่ใบส่ง', key: 'delivery_no', width: '12%', render: (item: StockCostItem) => <BodyText as="span" className={`text-sm font-semibold whitespace-nowrap ${item.status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.delivery_no || '-'}</BodyText> },
          { header: 'จำนวนคัน', align: 'center', width: '8%', render: (item: StockCostItem) => <BodyText as="span" className={`px-3 py-1.5 rounded-lg text-sm font-bold border shadow-sm whitespace-nowrap ${item.status === 'cancelled' ? 'bg-gray-100/50 text-gray-400 border-gray-100' : 'bg-gray-50 text-gray-700 border-gray-200'}`}>{(item.vehicles || []).length} คัน</BodyText> },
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

    </div>
  );
};

export default CostDashboard;
