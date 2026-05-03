import { useState, useRef } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaFloppyDisk, FaArrowLeft, FaXmark, FaPlus, FaCheck } from 'react-icons/fa6';
import { TbArrowBackUp, TbUserCircle, TbCalendarSearch, TbCircleCheckFilled, TbCircle, TbFolder } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { PageHeader, LookupModal, VoidModal, ScrollToTop, SearchBar, Pagination, StickyFormHeader } from '../../components';
import type { StockStatus } from '../../types';
import type { RecallVehicle, RecallFormData } from '../../stock-transfer/types';

const today = new Date().toISOString().split('T')[0] ?? '';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { 
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return dateStr; }
};

const mockVehicles: RecallVehicle[] = [
  { id: 1, chassis_no: 'MLHKF1107R5100001', engine_no: 'KF11E-1100001', license_plate: 'กข 1234', brand_name: 'HONDA', model_name: 'Wave 110i', color_name: 'แดง-ดำ', warehouse_id: 'W01', warehouse_name: 'คลังกลาง', transfer_no: '', aging_days: 45, stock_status: 'พร้อมขาย', status: 'มี', status_date: '2026-03-01', condition: 'ใหม่' },
];

const mockHistory = [
  { id: 1, recall_no: 'RCL-240427-001', recall_date: '2024-04-27', from_branch_name: 'สาขาเชียงใหม่', created_by: 'ADMIN', total_vehicles: 5, status: 'completed' },
  { id: 2, recall_no: 'RCL-240426-045', recall_date: '2024-04-26', from_branch_name: 'สาขาขอนแก่น', created_by: 'JEFF', total_vehicles: 2, status: 'completed' },
  { id: 3, recall_no: 'RCL-240425-012', recall_date: '2024-04-25', from_branch_name: 'สาขากรุงเทพฯ', created_by: 'MOD', total_vehicles: 1, status: 'cancelled' },
];

const RecallHQPage = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState<RecallFormData>({ recall_no: '', recall_date: today, from_branch_id: '', created_by: '', remark: '' });
  const [vehicles] = useState<RecallVehicle[]>([...mockVehicles]);
  const [historyItems] = useState([...mockHistory]);
  const [whFilter, setWhFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [modals, setModals] = useState({ branch: false, staff: false, void: false });

  // Pagination for History
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(10);
  const paginatedHistory = historyItems.slice((historyPage - 1) * historyPageSize, historyPage * historyPageSize);

  // Pagination for Vehicles (Form)
  const [vehiclePage, setVehiclePage] = useState(1);
  const [vehiclePageSize, setVehiclePageSize] = useState(10);
  const filteredVehicles = vehicles.filter(v => whFilter === 'all' || v.warehouse_id === whFilter);
  const paginatedVehicles = filteredVehicles.slice((vehiclePage - 1) * vehiclePageSize, vehiclePage * vehiclePageSize);

  const setModal = (key: keyof typeof modals, open: boolean) => setModals(prev => ({ ...prev, [key]: open }));

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-3 py-1.5 rounded-full text-[13px] font-bold bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-tighter">DEAD STOCK ({days} วัน)</span>;
    if (days > 90) return <span className="px-3 py-1.5 rounded-full text-[13px] font-bold bg-orange-50 text-orange-600 border border-orange-200 uppercase tracking-tighter">{days} วัน</span>;
    return <span className="px-3 py-1.5 rounded-full text-[13px] font-bold bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-tighter">{days} วัน</span>;
  };

  const statusBadge = (status: StockStatus) => {
    const styles: Record<string, string> = {
      'พร้อมขาย': 'bg-emerald-50 text-emerald-600 border-emerald-100',
      'รับเทิร์น': 'bg-orange-50 text-orange-600 border-orange-100',
      'ประมูล': 'bg-purple-50 text-purple-600 border-purple-100',
      'รับซื้อ': 'bg-blue-50 text-blue-600 border-blue-100',
      'รถคืน': 'bg-red-50 text-red-500 border-red-100',
    };
    return <span className={`px-4 py-1.5 rounded text-[13px] font-black border uppercase tracking-widest shadow-sm ${styles[status] ?? 'bg-gray-50 text-gray-400 border-gray-200'}`}>{status}</span>;
  };

  const docStatusBadge = (status: string) => {
    const base = "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm border whitespace-nowrap";
    if (status === 'completed') return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200 px-4 py-1.5 text-[13px]`}>✓ เสร็จสิ้น</span>;
    return <span className={`${base} bg-gray-50 text-gray-400 border-gray-200 px-4 py-1.5 text-[13px]`}>ยกเลิก</span>;
  };

  const conditionBadge = (condition: string) => {
    const base = "px-2.5 py-1 rounded text-[11px] font-bold shadow-sm whitespace-nowrap";
    if (condition === 'ใหม่' || condition === 'รถใหม่') return <span className={`${base} bg-emerald-600 text-white px-3 py-1.5 text-[13px]`}>รถใหม่</span>;
    return <span className={`${base} bg-slate-500 text-white px-3 py-1.5 text-[13px]`}>มือสอง</span>;
  };

  const handleNew = () => {
    setForm({ recall_no: `RCL-${today.replace(/-/g, '').slice(2)}-001`, recall_date: today, from_branch_id: '', created_by: '', remark: '' });
    setSelectedIds(new Set());
    setIsNew(true);
    setViewMode('form');
  };

  const handleSave = () => {
    if (!form.recall_no) { Alert.warning('กรุณากรอกเลขที่เรียกกลับ'); return; }
    Alert.toast('บันทึกสำเร็จ', 'success');
    setViewMode('dashboard');
  };

  const handleVoid = (_remark: string) => {
    Alert.toast('ยกเลิกสำเร็จ', 'success');
    setModal('void', false);
    setViewMode('dashboard');
  };

  /* ─── DASHBOARD ─── */
  if (viewMode === 'dashboard') {
    return (
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 bg-gray-50/30">
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                    <TbArrowBackUp size={32} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">เรียกเก็บรถเข้าสำนักงานใหญ่</h1>
                    <p className="mt-0.5 text-sm font-medium text-gray-400">ระบบเรียกเก็บรถจากสาขา</p>
                  </div>
                </div>
                <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  <button
                    onClick={handleNew}
                    className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                        <FaPlus size={18} />
                      </div>
                      <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">เริ่มรายการใหม่</p>
                    </div>
                    <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เปิดใบเรียกกลับรถจากทุกสาขา เข้าสู่สต็อกส่วนกลาง HQ</p>
                  </button>
                  <button
                    onClick={() => document.getElementById('recall-history')?.scrollIntoView({ behavior: 'smooth' })}
                    className="text-left rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-gray-100 text-gray-500 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                        <TbArrowBackUp size={18} />
                      </div>
                      <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">ตรวจสอบประวัติ</p>
                    </div>
                    <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ดูรายการที่เคยเรียกเก็บทั้งหมด พร้อมสถานะการดำเนินงาน</p>
                  </button>
                </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {[
              { label: 'รถที่เรียกเก็บแล้ว', value: vehicles.length, unit: 'คัน', color: 'orange', bg: 'bg-orange-50' },
              { label: 'รอดำเนินการ', value: 0, unit: 'รายการ', color: 'amber', bg: 'bg-amber-50' },
              { label: 'มูลค่าสต็อกเรียกเก็บ', value: '0.00', unit: 'MB', color: 'gray', bg: 'bg-gray-50' },
              { label: 'เจ้าหน้าที่รับผิดชอบ', value: '3', unit: 'คน', color: 'emerald', bg: 'bg-emerald-50' },
            ].map((card, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-xl hover:shadow-orange-200/40 group"
              >
                <div className={`absolute top-0 right-0 w-20 h-20 ${card.bg} rounded-full blur-[40px] opacity-40 -translate-y-1/2 translate-x-1/2`} />
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest relative z-10">{card.label}</p>
                <p className={`text-3xl font-bold mt-2 tabular-nums relative z-10 tracking-tight ${card.color === 'orange' ? 'text-orange-600' : card.color === 'gray' ? 'text-gray-700' : `text-${card.color}-600`}`}>
                  {card.value}
                  <span className="text-base font-bold text-gray-200 italic ml-1">{card.unit}</span>
                </p>
              </div>
            ))}
          </section>

          <section id="recall-history" className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm scroll-mt-6">
            <div className="bg-gray-950 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500">
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
                  <TbArrowBackUp size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 tracking-tight text-white">ประวัติการเรียกเก็บล่าสุด</h3>
                  <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">รายการบันทึกเรียกเก็บรถเข้าสำนักงานใหญ่ทั้งหมดในระบบ</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative group/search">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-gray-900 border border-gray-800 text-white rounded-xl px-6 py-2 text-sm font-bold w-64 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all pl-12 shadow-inner"
                    placeholder="ค้นหาเลขที่เรียกเก็บ..."
                  />
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within/search:text-orange-500 transition-colors">🔍</div>
                </div>
              </div>
            </div>
            <div className="p-0 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                      <th className="px-8 py-4">เลขที่ใบเรียกเก็บ</th>
                      <th className="px-6 py-4">วันที่บันทึก</th>
                      <th className="px-6 py-4">สาขาต้นทาง</th>
                      <th className="px-6 py-4">ผู้บันทึก</th>
                      <th className="px-6 py-4 text-center">จำนวนรถ</th>
                      <th className="px-8 py-4 text-center">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {historyItems.length === 0 ? (
                      <tr><td colSpan={6} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">ไม่พบประวัติการเรียกเก็บในระบบ</td></tr>
                    ) : paginatedHistory.map((item) => (
                      <tr key={item.id} className="hover:bg-orange-50/30 transition-all group cursor-pointer border-b border-gray-50 last:border-0" onClick={() => { setForm({ recall_no: item.recall_no, recall_date: item.recall_date, from_branch_id: item.from_branch_name, created_by: item.created_by, remark: '' }); setIsNew(false); setViewMode('form'); }}>
                        <td className="px-8 py-6 font-bold text-orange-600 tracking-tight text-[15px]">{item.recall_no}</td>
                        <td className="px-6 py-6 font-bold text-gray-500 tabular-nums text-[14px]">{item.recall_date}</td>
                        <td className="px-6 py-6 font-bold text-gray-800 text-[14px]">{item.from_branch_name}</td>
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="text-[14px] font-bold text-gray-800">{item.created_by}</span>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">STAFF</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-center">
                           <span className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[12px] font-bold border border-gray-200 shadow-sm">{item.total_vehicles} คัน</span>
                        </td>
                        <td className="px-8 py-6 text-center">
                          {docStatusBadge(item.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={historyPage}
                totalItems={historyItems.length}
                pageSize={historyPageSize}
                onPageChange={setHistoryPage}
                onPageSizeChange={(size) => { setHistoryPageSize(size); setHistoryPage(1); }}
              />
            </div>
          </section>
        </div>
        <ScrollToTop containerRef={scrollRef} />
      </div>
    );
  }

  return (
    <div className="relative min-h-0 flex flex-col h-full bg-gray-50/30">

        <StickyFormHeader
          title="เรียกเก็บรถ (Recall)"
          icon={TbArrowBackUp}
          breadcrumbs={[{ label: 'Recall' }, { label: 'Form', active: true }]}
          onBack={() => setViewMode('dashboard')}
          onSave={handleSave}
          onExit={() => setViewMode('dashboard')}
          onVoid={!isNew ? () => setModal('void', true) : undefined}
          voidLabel="ปิดใบเรียกเก็บ"
          isNew={isNew}
          recorderName={form.created_by || userName || '-'}
          recordDate={formatMetaDate(form.recall_date) || '-'}
          docNo={form.recall_no || '--'}
          docLabel="Recall No."
          saveLabel="บันทึก"
        />

        {/* ── Form Content ── */}
        <div ref={scrollRef} className="flex-1 p-8 space-y-6 overflow-y-auto">

          {/* Header Form */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-10 overflow-hidden group/form relative transition-all">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover/form:opacity-30 transition-opacity" />
            
            <div className="flex items-center gap-5 mb-10 border-b border-gray-50 pb-8 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm transition-transform group-hover/form:scale-110">
                <TbArrowBackUp size={36} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-950 tracking-tight">ข้อมูลใบเรียกเก็บรถ</h2>
                <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] leading-none">Recall Information Entry</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 relative z-10">
              {/* Recall No */}
              <div className="space-y-2 group/field">
                <label className="text-base font-semibold text-gray-700 leading-tight">เลขที่เรียกกลับ <span className="text-orange-500">*</span></label>
                <input
                  value={form.recall_no}
                  onChange={e => setForm(p => ({ ...p, recall_no: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all group-hover/field:border-orange-200 shadow-sm"
                />
              </div>
              {/* Recall Date */}
              <div className="space-y-2 group/field">
                <label className="text-base font-semibold text-gray-700 leading-tight">วันที่เรียกเก็บ</label>
                <input
                  type="date"
                  value={form.recall_date}
                  onChange={e => setForm(p => ({ ...p, recall_date: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all group-hover/field:border-orange-200 shadow-sm"
                />
              </div>
              {/* From Branch */}
              <div className="space-y-2 group/field">
                <label className="text-base font-semibold text-gray-700 leading-tight">สาขาที่รถอยู่</label>
                <div className="flex">
                  <input
                    readOnly
                    value={form.from_branch_id}
                    placeholder="เลือกสาขาที่บันทึกรถ..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 outline-none bg-white cursor-pointer caret-transparent group-hover/field:border-orange-200 shadow-sm transition-all rounded-r-none border-r-0"
                    onClick={() => setModal('branch', true)}
                  />
                  <button onClick={() => setModal('branch', true)} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0">
                    <TbFolder size={18} />
                  </button>
                </div>
              </div>
              {/* Staff */}
              <div className="space-y-2 group/field">
                <label className="text-base font-semibold text-gray-700 leading-tight">ผู้ทำรายการ</label>
                <div className="flex">
                  <input
                    readOnly
                    value={form.created_by}
                    placeholder="ระบุพนักงานผู้ทำรายการ..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 outline-none bg-white cursor-pointer caret-transparent group-hover/field:border-orange-200 shadow-sm transition-all rounded-r-none border-r-0"
                    onClick={() => setModal('staff', true)}
                  />
                  <button onClick={() => setModal('staff', true)} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0">
                    <TbFolder size={18} />
                  </button>
                </div>
              </div>
              {/* Remark */}
              <div className="space-y-2 md:col-span-2 group/field">
                <label className="text-base font-semibold text-gray-700 leading-tight">หมายเหตุ</label>
                <textarea
                  value={form.remark}
                  onChange={e => setForm(p => ({ ...p, remark: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all resize-none group-hover/field:border-orange-200 shadow-sm"
                  placeholder="ระบุรายละเอียดเพิ่มเติม..."
                />
              </div>
            </div>
          </div>

          {/* Vehicle Stock Table */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden group/table">
            <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-orange-500">
              <div className="flex items-center gap-6">
                <h3 className="text-white font-bold text-[13px] tracking-[0.15em] uppercase">รายการรถในสต็อก</h3>
                <select
                  value={whFilter}
                  onChange={(e) => setWhFilter(e.target.value)}
                  className="bg-gray-900 text-white border border-gray-800 rounded-lg px-4 py-1.5 text-[11px] font-bold outline-none focus:bg-gray-800 transition-all cursor-pointer backdrop-blur-md shadow-inner"
                >
                  <option value="all" className="text-gray-300">ทั้งหมดทุกคลัง</option>
                  {Array.from(new Set(vehicles.map(v => v.warehouse_id))).map(id => (
                    <option key={id} value={id} className="text-gray-300">{id} - {vehicles.find(v => v.warehouse_id === id)?.warehouse_name}</option>
                  ))}
                </select>
              </div>
              {selectedIds.size > 0 && (
                <button
                  onClick={() => setSelectedIds(new Set())}
                  className="px-5 py-2 bg-white/5 border border-white/10 text-white rounded-xl text-[11px] font-bold hover:bg-orange-500 hover:border-orange-500 transition-all flex items-center gap-2 shadow-sm"
                >
                  <FaXmark size={12} className="text-orange-500 group-hover:text-white" /> ล้างการเลือก ({selectedIds.size} คัน)
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                    <th className="px-6 py-4 w-14 text-center">เลือก</th>
                    <th className="px-6 py-4">เลขตัวถัง</th>
                    <th className="px-6 py-4">เลขเครื่อง</th>
                    <th className="px-6 py-4">ทะเบียน</th>
                    <th className="px-6 py-4">ยี่ห้อ / รุ่น / สี</th>
                    <th className="px-6 py-4 text-center">รหัสคลัง</th>
                    <th className="px-6 py-4 text-center">อายุสต็อก</th>
                    <th className="px-6 py-4 text-center">สถานะ</th>
                    <th className="px-6 py-4 text-center">วันที่</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
                  {filteredVehicles.length === 0 ? (
                    <tr><td colSpan={9} className="px-8 py-20 text-center text-gray-300 font-bold italic opacity-60">ไม่พบข้อมูลรถในคลัง</td></tr>
                  ) : (
                    paginatedVehicles.map((v) => {
                      const isSelected = selectedIds.has(v.id);
                      return (
                        <tr
                          key={v.id}
                          className={`transition-all cursor-pointer border-b border-gray-50 last:border-0 hover:bg-orange-50/30 ${isSelected ? 'bg-orange-50/50' : 'bg-white'}`}
                          onClick={() => {
                            const n = new Set(selectedIds);
                            n.has(v.id) ? n.delete(v.id) : n.add(v.id);
                            setSelectedIds(n);
                          }}
                        >
                          <td className="px-6 py-6 text-center">
                            <div className={`w-6 h-6 mx-auto rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-orange-500 border-orange-500 text-white' : 'border-gray-200 bg-white group-hover:border-orange-300'}`}>
                              {isSelected && <FaCheck size={10} />}
                            </div>
                          </td>
                          <td className="px-6 py-6 font-bold text-orange-600 tracking-tight text-[15px]">{v.chassis_no}</td>
                          <td className="px-6 py-6 font-bold text-gray-400 text-[12px]">{v.engine_no}</td>
                          <td className="px-6 py-6 font-bold text-gray-700 text-[14px]">{v.license_plate || '-'}</td>
                          <td className="px-6 py-6">
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center gap-2">
                                {conditionBadge((v as any).condition)}
                                <span className="text-[14px] font-bold text-gray-800">{v.brand_name} {v.model_name}</span>
                              </div>
                              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{v.color_name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-6 text-center text-[13px] font-bold text-gray-400">{v.warehouse_id}</td>
                          <td className="px-6 py-6 text-center">{agingBadge(v.aging_days)}</td>
                          <td className="px-6 py-6 text-center">{statusBadge(v.stock_status)}</td>
                          <td className="px-6 py-6 text-center text-[10px] font-bold text-gray-400 tabular-nums">{v.status_date || '-'}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={vehiclePage}
              totalItems={filteredVehicles.length}
              pageSize={vehiclePageSize}
              onPageChange={setVehiclePage}
              onPageSizeChange={(size) => { setVehiclePageSize(size); setVehiclePage(1); }}
            />

            <div className="bg-gray-50/80 px-10 py-5 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-none">รวมทั้งหมด {filteredVehicles.length} คัน</span>
              {whFilter !== 'all' && (
                <button onClick={() => setWhFilter('all')} className="text-[11px] font-bold text-orange-500 hover:text-orange-700 uppercase tracking-[0.2em] underline underline-offset-8 transition-colors">
                  ล้างตัวกรองคลัง
                </button>
              )}
            </div>
          </div>
        </div>

      <LookupModal open={modals.branch} title="เลือกสาขา" data={[]} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setForm(p => ({ ...p, from_branch_id: String(b.id) })); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
      <LookupModal open={modals.staff} title="เลือกพนักงาน" data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setForm(p => ({ ...p, created_by: s.emp_code })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      <VoidModal open={modals.void} onClose={() => setModal('void', false)} onConfirm={handleVoid} docNo={form.recall_no} docType="ใบเรียกเก็บรถ" title="ปิดใบเรียกเก็บ" />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default RecallHQPage;
