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
            <h1 className="text-2xl font-bold text-gray-950 tracking-tight">การจัดการต้นทุนและประวัติงานซ่อม</h1>
          </div>
          <h3 className="text-xl font-semibold text-gray-950 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <button onClick={onNew} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><FaPlus size={18} /></div>
                <p className="text-base font-semibold text-gray-950 group-hover:text-orange-700 transition-colors">บันทึกงานซ่อมใหม่</p>
              </div>
              <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เปิด JOB ใหม่และระบุรายการอะไหล่ที่ใช้สำหรับรถแต่ละคัน (Key-in หรือ Import Excel)</p>
            </button>
            <button onClick={onOpenInquiry} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><FaMagnifyingGlass size={18} /></div>
                <p className="text-base font-semibold text-gray-950 group-hover:text-orange-700 transition-colors">สอบถามรายการซ่อมแต่ละคัน</p>
              </div>
              <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ค้นหาประวัติการซ่อมและเบิกอะไหล่แยกตามหมายเลขตัวถัง</p>
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <SummaryCard icon={TbTools} label="จำนวนงานซ่อมทั้งหมด" value={items.length} unit="รายการ" color="orange" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
        <SummaryCard icon={TbTools} label="งานซ่อมที่เสร็จสิ้น" value={items.filter(i => i.current_status === 'completed').length} unit="รายการ" color="emerald" isActive={statusFilter === 'recorded'} onClick={() => setStatusFilter('recorded')} />
        <SummaryCard icon={TbTools} label="งานซ่อมรอดำเนินการ" value={items.filter(i => i.current_status === 'pending').length} unit="รายการ" color="amber" isActive={statusFilter === 'pending'} onClick={() => setStatusFilter('pending')} />
        <SummaryCard icon={TbTools} label="รายการที่ยกเลิก" value={items.filter(i => i.current_status === 'cancelled').length} unit="รายการ" color="rose" isActive={statusFilter === 'cancelled'} onClick={() => setStatusFilter('cancelled')} />
      </section>

      <DashboardMainTable
        title="รายการงานซ่อมและต้นทุนสะสม"
        icon={TbTools}
        headerActions={
<<<<<<< HEAD:frontend/src/features/stock/stock-repair/components/RepairDashboard.tsx
          <>
            <div className="flex items-center gap-1.5 p-1 bg-gray-900 border border-gray-800 rounded-xl shadow-inner">
              <button onClick={() => setStatusFilter('pending')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'pending' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>รอดำเนินการ</button>
              <button onClick={() => setStatusFilter('recorded')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'recorded' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>เสร็จสิ้น</button>
              <button onClick={() => setStatusFilter('all')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'all' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>ทั้งหมด</button>
            </div>
            <div className="w-[1px] h-8 bg-gray-800 mx-1" />
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลข JOB, เลขตัวถัง..." />
          </>
=======
          <div className="flex items-center gap-6">
            <div className="w-80">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหาเลข JOB, เลขตัวถัง..."
                isTransparent
              />
            </div>
            <div className="h-8 w-px bg-gray-800" /> {/* Divider */}
            <div className="flex items-center gap-1.5 p-1 bg-gray-900 border border-gray-800 rounded-xl shadow-inner shrink-0">
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === 'pending' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                รอดำเนินการ
              </button>
              <button
                onClick={() => setStatusFilter('recorded')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === 'recorded' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                เสร็จสิ้น
              </button>
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === 'all' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
              >
                ทั้งหมด
              </button>
            </div>
          </div>
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/components/RepairDashboard.tsx
        }
        data={paginatedItems}
        onRowClick={onEdit}
        rowClassName={(item) => 
          item.current_status === 'cancelled' 
            ? 'border-l-[6px] border-l-red-500 bg-red-50/10 opacity-70 transition-all grayscale-[0.3]' 
            : ''
        }
        columns={[
          { header: 'เลขที่ JOB', key: 'job_no', width: '10%', render: (item) => <span className={`text-sm font-semibold tracking-tight uppercase whitespace-nowrap ${item.current_status === 'cancelled' ? 'text-gray-700' : 'text-gray-950'}`}>{item.job_no}</span> },
          { header: 'วันที่', key: 'record_date', width: '8%', render: (item) => <span className={`text-sm font-semibold tabular-nums whitespace-nowrap ${item.current_status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.record_date}</span> },
          { header: 'เลขตัวถัง', key: 'chassis_no', width: '15%', render: (item) => <span className={`text-sm font-semibold tracking-tight whitespace-nowrap ${item.current_status === 'cancelled' ? 'text-gray-700' : 'text-gray-950'}`}>{item.chassis_no}</span> },
          { header: 'รถ / ทะเบียน', width: '12%', render: (item) => <span className={`text-sm font-semibold truncate max-w-[150px] ${item.current_status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.brand} {item.model_desc}</span> },
          { header: 'ผู้รับผิดชอบ', width: '10%', render: (item) => <span className={`text-sm font-semibold truncate ${item.current_status === 'cancelled' ? 'text-gray-600' : 'text-gray-950'}`}>{item.mechanic_id || '-'}</span> },
          { header: 'ยอดสุทธิ', align: 'right', width: '10%', render: (item) => <span className={`text-sm font-bold tabular-nums whitespace-nowrap pr-4 ${item.current_status === 'cancelled' ? 'text-gray-700' : 'text-gray-950'}`}>{(item.repair_items || []).reduce((ls: number, li: RepairLineFormData) => ls + ((li.quantity || 1) * li.unit_cost), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span> },
          { header: 'ยอดรวม', align: 'right', width: '10%', render: (item) => <span className={`text-sm font-bold tabular-nums whitespace-nowrap pr-4 ${item.current_status === 'cancelled' ? 'text-gray-700' : 'text-gray-950'}`}>{(item.repair_items || []).reduce((s: number, i: RepairLineFormData) => s + ((i.quantity || 1) * i.unit_cost * (1 + (item.vat_rate / 100))), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span> },
          {
            header: 'สถานะ', align: 'center', width: '10%',
            render: (item) => {
              const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-widest shadow-sm border whitespace-nowrap inline-flex items-center justify-center gap-1.5";
              switch (item.current_status) {
                case 'pending': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>◷ รอดำเนินการ</span>;
                case 'completed': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>✓ เสร็จสิ้น</span>;
                case 'cancelled': return <span className={`${base} bg-red-50 text-red-500 border-red-200`}>✕ ยกเลิกรายการ</span>;
                default: return null;
              }
            }
          },
          {
            header: 'เครื่องมือ', align: 'center', width: '9%',
            render: (item) => (
              <div className="flex justify-center gap-1.5">
                <button 
                  onClick={e => { e.stopPropagation(); onEdit(item); }} 
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all shadow-sm ${
                    item.current_status === 'cancelled'
                      ? 'bg-slate-900 border-slate-900 text-white hover:bg-red-600 hover:border-red-600'
                      : 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50'
                  }`}
                  title={item.current_status === 'cancelled' ? 'ดูรายละเอียด (ยกเลิกแล้ว)' : 'แก้ไขรายการ'}
                >
                  {item.current_status === 'cancelled' ? (
                    <TbSearch size={14} />
                  ) : (
                    <FaPencil size={12} />
                  )}
                </button>
                
                {item.current_status !== 'cancelled' && (
                  <button onClick={e => { e.stopPropagation(); onRequestCancel(item.id); }} className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 transition-all shadow-sm" title="ยกเลิกรายการ"><TbBan size={16} /></button>
                )}
              </div>
            )
          }
        ]}
        pagination={{ currentPage, totalItems, pageSize, onPageChange: setCurrentPage, onPageSizeChange: setPageSize }}
      />
      <ActionSpeedDial actions={['export_excel', 'print_form']} onAction={action => {
        if (action === 'print_form') Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
        if (action === 'export_excel') Alert.info('กำลังส่งออกข้อมูล...', 'ระบบกำลังเตรียมไฟล์ Excel');
      }} />
    </div>
  );
};

export default RepairDashboard;
