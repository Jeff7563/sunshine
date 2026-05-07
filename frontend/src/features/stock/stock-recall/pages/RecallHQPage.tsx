import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaFloppyDisk, FaArrowLeft, FaXmark, FaPlus, FaCheck, FaPencil, FaTrash } from 'react-icons/fa6';
import { TbArrowBackUp, TbCalendarSearch, TbFolder, TbSortAscending, TbSortDescending, TbArrowsSort, TbSearch, TbChecklist, TbClockBolt, TbUserCircle } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { PageHeader, LookupModal, VoidModal, ScrollToTop, SearchBar, Pagination, StickyFormHeader, DashboardMainTable, SummaryCard, ActionSpeedDial } from '../../components';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import type { StockStatus } from '../../types';
import type { StockBranch } from '../../stock-branch/types';
import type { Account } from '@/features/auth/types';
import type { RecallVehicle, RecallFormData, RecallHistoryItem } from '../types';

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

interface StaffItem {
  emp_code: string;
  name: string;
  role: string;
}

const mockStaff: StaffItem[] = [
  { emp_code: 'S001', name: 'สมชาย สายซ่อม', role: 'Staff' },
  { emp_code: 'S002', name: 'สมหญิง ยิ่งรวย', role: 'Manager' },
  { emp_code: 'S003', name: 'กิตติศักดิ์ รักดี', role: 'Staff' },
];

const mockVehicles: RecallVehicle[] = [
  { id: 1, chassis_no: 'MLHKF1107R5100001', engine_no: 'KF11E-1100001', license_plate: 'กข 1234', brand_name: 'HONDA', model_name: 'Wave 110i', color_name: 'แดง-ดำ', warehouse_id: 'W01', warehouse_name: 'คลังกลาง', transfer_no: '', aging_days: 45, stock_status: 'พร้อมขาย', status: 'มี', status_date: '2026-03-01', condition: 'รถใหม่' },
];

const mockHistory: RecallHistoryItem[] = [
  { id: 1, recall_no: 'RCL-240427-001', recall_date: '2024-04-27', from_branch_name: 'สาขาเชียงใหม่', created_by: 'ADMIN', total_vehicles: 5, status: 'completed' },
  { id: 2, recall_no: 'RCL-240426-045', recall_date: '2024-04-26', from_branch_name: 'สาขาขอนแก่น', created_by: 'JEFF', total_vehicles: 2, status: 'completed' },
  { id: 3, recall_no: 'RCL-240425-012', recall_date: '2024-04-25', from_branch_name: 'สาขากรุงเทพฯ', created_by: 'MOD', total_vehicles: 1, status: 'cancelled' },
];

const RecallHQPage = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const { items: branches } = useStockBranch();

  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState<RecallFormData>({ recall_no: '', recall_date: today, from_branch_id: '', created_by: '', remark: '' });
  const [vehicles, setVehicles] = useState<RecallVehicle[]>([]);
  const [historyItems, setHistoryItems] = useState<RecallHistoryItem[]>([...mockHistory]);
  const [whFilter, setWhFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [modals, setModals] = useState({ branch: false, staff: false, void: false });
  const [statusFilter, setStatusFilter] = useState('all');
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [agingSort, setAgingSort] = useState<'asc' | 'desc' | 'none'>('desc');
  const [dateSort, setDateSort] = useState<'asc' | 'desc' | 'none'>('none');

  // 🔥 Effect: เมื่อเลือกสาขา ให้ดึงรายการรถจากสาขานั้น (จำลอง)
  useEffect(() => {
    if (form.from_branch_id && viewMode === 'form' && isNew) {
      // จำลองการดึงข้อมูลจากสาขา
      const branchName = branches.find(b => String(b.branch_id) === form.from_branch_id)?.branch_name || 'สาขา';
      const simulatedVehicles: RecallVehicle[] = Array.from({ length: 15 }).map((_, i) => ({
        id: Date.now() + i,
        chassis_no: `MLH${Math.random().toString(36).toUpperCase().slice(2, 14)}`,
        engine_no: `KF11E-${Math.floor(1000000 + Math.random() * 9000000)}`,
        license_plate: `กข ${Math.floor(1000 + Math.random() * 9000)}`,
        brand_name: 'HONDA',
        model_name: i % 2 === 0 ? 'Wave 110i' : 'Scoopy-i',
        color_name: i % 3 === 0 ? 'แดง-ดำ' : 'ขาว-ชมพู',
        warehouse_id: `W0${(i % 3) + 1}`,
        warehouse_name: `คลังย่อย ${(i % 3) + 1}`,
        transfer_no: '',
        aging_days: Math.floor(Math.random() * 365),
        stock_status: 'พร้อมขาย',
        status: 'มี',
        status_date: today,
        condition: i % 5 === 0 ? 'มือสอง' : 'รถใหม่'
      }));
      setVehicles(simulatedVehicles);
      Alert.toast(`พบรถในสต็อก ${branchName} จำนวน ${simulatedVehicles.length} คัน`, 'success');
    }
  }, [form.from_branch_id, branches, viewMode, isNew]);

  const handleSelectDeadStock = () => {
    const deadStockIds = filteredVehicles
      .filter(v => v.aging_days >= 180)
      .map(v => v.id);
    
    if (deadStockIds.length === 0) {
      Alert.toast('ไม่พบรายการ Dead Stock ในคลังนี้', 'info');
      return;
    }
    
    setSelectedIds(prev => {
      const next = new Set(prev);
      deadStockIds.forEach(id => next.add(id));
      return next;
    });
    Alert.toast(`เลือก Dead Stock จำนวน ${deadStockIds.length} คัน เรียบร้อยแล้ว`, 'success');
  };

  const selectionSummary = (() => {
    const selectedList = vehicles.filter(v => selectedIds.has(v.id));
    if (selectedList.length === 0) return null;
    const avgAging = Math.round(selectedList.reduce((acc, curr) => acc + curr.aging_days, 0) / selectedList.length);
    const uniqueWarehouses = Array.from(new Set(selectedList.map(v => v.warehouse_id))).sort();
    return { count: selectedList.length, avgAging, warehouses: uniqueWarehouses };
  })();

  // Pagination for History
  const filteredHistoryItems = historyItems.filter(item => {
    const matchesSearch = item.recall_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.from_branch_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'pending' && item.status === 'pending') ||
      (statusFilter === 'completed' && item.status === 'completed') ||
      (statusFilter === 'cancelled' && item.status === 'cancelled');
    return matchesSearch && matchesStatus;
  });

  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(10);
  const paginatedHistory = filteredHistoryItems.slice((historyPage - 1) * historyPageSize, historyPage * historyPageSize);

  // Pagination for Vehicles (Form)
  const [vehiclePage, setVehiclePage] = useState(1);
  const [vehiclePageSize, setVehiclePageSize] = useState(10);
  
  const filteredVehicles = vehicles
    .filter(v => whFilter === 'all' || v.warehouse_id === whFilter)
    .filter(v => {
      if (!vehicleSearch) return true;
      const s = vehicleSearch.toLowerCase();
      return v.chassis_no.toLowerCase().includes(s) || 
             v.engine_no.toLowerCase().includes(s) || 
             v.model_name.toLowerCase().includes(s) ||
             v.license_plate.toLowerCase().includes(s);
    })
    .sort((a, b) => {
      if (agingSort !== 'none') {
        if (agingSort === 'asc') return a.aging_days - b.aging_days;
        return b.aging_days - a.aging_days;
      }
      if (dateSort !== 'none') {
        const dateA = new Date(a.status_date).getTime();
        const dateB = new Date(b.status_date).getTime();
        if (dateSort === 'asc') return dateA - dateB;
        return dateB - dateA;
      }
      return 0;
    });

  const paginatedVehicles = filteredVehicles.slice((vehiclePage - 1) * vehiclePageSize, vehiclePage * vehiclePageSize);

  const setModal = (key: keyof typeof modals, open: boolean) => setModals(prev => ({ ...prev, [key]: open }));

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-tighter">DEAD STOCK ({days} วัน)</span>;
    if (days > 90) return <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-orange-50 text-orange-600 border border-orange-200 uppercase tracking-tighter">{days} วัน</span>;
    return <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-tighter">{days} วัน</span>;
  };

  const statusBadge = (status: StockStatus) => {
    const styles: Record<string, string> = {
      'พร้อมขาย': 'bg-emerald-50 text-emerald-600 border-emerald-100',
      'รับเทิร์น': 'bg-orange-50 text-orange-600 border-orange-100',
      'ประมูล': 'bg-purple-50 text-purple-600 border-purple-100',
      'รับซื้อ': 'bg-blue-50 text-blue-600 border-blue-100',
      'รถคืน': 'bg-red-50 text-red-500 border-red-100',
    };
    return <span className={`px-4 py-1.5 rounded text-sm font-semibold border uppercase tracking-widest shadow-sm ${styles[status] ?? 'bg-gray-50 text-gray-400 border-gray-200'}`}>{status}</span>;
  };

  const docStatusBadge = (status: string) => {
    const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-widest shadow-sm border whitespace-nowrap";
    if (status === 'completed') return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200 px-4 py-1.5`}>✓ เสร็จสิ้น</span>;
    return <span className={`${base} bg-gray-50 text-gray-400 border-gray-200 px-4 py-1.5`}>ยกเลิก</span>;
  };

  const conditionBadge = (condition?: string) => {
    const base = "px-2.5 py-1 rounded text-sm font-semibold shadow-sm whitespace-nowrap";
    if (condition === 'ใหม่' || condition === 'รถใหม่') return <span className={`${base} bg-emerald-600 text-white px-3 py-1.5`}>รถใหม่</span>;
    return <span className={`${base} bg-slate-500 text-white px-3 py-1.5`}>มือสอง</span>;
  };

  const generateRecallNo = () => {
    const datePart = today.split('-').map(p => p.slice(-2)).join('');
    const prefix = `RCL-${datePart}-`;
    const sameDayItems = historyItems.filter(i => i.recall_no.startsWith(prefix));
    
    let nextNum = 1;
    if (sameDayItems.length > 0) {
      const nums = sameDayItems.map(i => {
        const parts = i.recall_no.split('-');
        return parseInt(parts[parts.length - 1], 10);
      }).filter(n => !isNaN(n));
      
      if (nums.length > 0) {
        nextNum = Math.max(...nums) + 1;
      }
    }
    
    return `${prefix}${String(nextNum).padStart(3, '0')}`;
  };

  const handleNew = () => {
    const newRecallNo = generateRecallNo();
    setForm({ recall_no: newRecallNo, recall_date: today, from_branch_id: '', created_by: '', remark: '' });
    setSelectedIds(new Set());
    setVehicles([]);
    setIsNew(true);
    setViewMode('form');
  };

  const handleSave = () => {
    if (!form.recall_no) { Alert.warning('กรุณากรอกเลขที่เรียกกลับ'); return; }
    Alert.success('บันทึกสำเร็จ');
    setViewMode('dashboard');
  };

  const handleVoid = (_remark: string) => {
    Alert.success('ยกเลิกสำเร็จ');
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
                <div className="flex items-baseline gap-4">
                  <h1 className="text-2xl font-bold text-gray-900 tracking-tight">เรียกเก็บรถเข้าสำนักงานใหญ่</h1>
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <button
                  onClick={handleNew}
                  className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                      <FaPlus size={18} />
                    </div>
                    <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">เริ่มรายการใหม่</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เปิดใบเรียกกลับรถจากทุกสาขา เข้าสู่สต็อกส่วนกลาง HQ</p>
                </button>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <SummaryCard
              icon={TbArrowBackUp}
              label="รายการทั้งหมด"
              value={historyItems.length}
              unit="รายการ"
              color="orange"
              isActive={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
            />
            <SummaryCard
              icon={TbCalendarSearch}
              label="เสร็จสิ้นแล้ว"
              value={historyItems.filter(i => i.status === 'completed').length}
              unit="รายการ"
              color="emerald"
              isActive={statusFilter === 'completed'}
              onClick={() => setStatusFilter('completed')}
            />
            <SummaryCard
              icon={FaXmark}
              label="ยกเลิกรายการ"
              value={historyItems.filter(i => i.status === 'cancelled').length}
              unit="รายการ"
              color="red"
              isActive={statusFilter === 'cancelled'}
              onClick={() => setStatusFilter('cancelled')}
            />
            <SummaryCard
              icon={TbUserCircle}
              label="เจ้าหน้าที่รับผิดชอบ"
              value="3"
              unit="คน"
              color="blue"
              isActive={statusFilter === 'staff'}
              onClick={() => setStatusFilter('staff')}
            />
          </section>

          <DashboardMainTable
            title="ประวัติการเรียกเก็บล่าสุด"
            subtitle={`Total: ${filteredHistoryItems.length} Transactions`}
            icon={TbArrowBackUp}
            headerActions={
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหาเลขที่เรียกเก็บ..."
              />
            }
            data={paginatedHistory}
            onRowClick={(item: RecallHistoryItem) => {
              setForm({ 
                recall_no: item.recall_no, 
                recall_date: item.recall_date, 
                from_branch_id: String(item.from_branch_id || ''), 
                created_by: item.created_by, 
                remark: item.remark || '' 
              });
              setIsNew(false);
              setViewMode('form');
            }}
            columns={[
              {
                header: 'เลขที่ใบเรียกเก็บ',
                key: 'recall_no',
                className: 'text-orange-600 font-bold'
              },
              { header: 'วันที่บันทึก', key: 'recall_date', render: (item: RecallHistoryItem) => <span className="text-base font-semibold text-gray-950 tabular-nums">{item.recall_date}</span> },
              { header: 'สาขาต้นทาง', key: 'from_branch_name', render: (item: RecallHistoryItem) => <span className="text-base font-semibold text-gray-950">{item.from_branch_name}</span> },
              {
                header: 'ผู้บันทึก',
                render: (item: RecallHistoryItem) => (
                  <div className="flex flex-col">
                    <span className="text-base font-semibold text-gray-950">{item.created_by}</span>
                    <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest">STAFF</span>
                  </div>
                )
              },
              {
                header: 'จำนวนรถ',
                align: 'center',
                render: (item: RecallHistoryItem) => <span className="bg-gray-50 text-gray-950 px-3 py-1 rounded-lg text-sm font-semibold border border-gray-200 shadow-sm">{item.total_vehicles} คัน</span>
              },
              {
                header: 'สถานะ',
                align: 'center',
                render: (item: RecallHistoryItem) => docStatusBadge(item.status)
              },
              {
                header: 'เครื่องมือ',
                align: 'right',
                width: '10%',
                render: (item: RecallHistoryItem) => (
                  <div className="flex justify-end gap-2 transition-all">
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setForm({
                          recall_no: item.recall_no,
                          recall_date: item.recall_date,
                          from_branch_id: String(item.from_branch_id || ''),
                          created_by: item.created_by,
                          remark: item.remark || ''
                        }); 
                        setVehicles(item.vehicles || mockVehicles); 
                        setViewMode('form'); 
                      }} 
                      className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn"
                    >
                      <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (item.status === 'cancelled') {
                          Alert.confirm('ลบรายการถาวร?', 'คุณต้องการลบรายการที่ยกเลิกแล้วนี้ออกจากระบบใช่หรือไม่?').then((result) => {
                            if (result.isConfirmed) {
                              setHistoryItems(prev => prev.filter(i => i.id !== item.id));
                              Alert.toast('ลบรายการสำเร็จ', 'success');
                            }
                          });
                        } else {
                          Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกใบเรียกเก็บรถนี้ใช่หรือไม่?').then((result) => {
                            if (result.isConfirmed) {
                              setHistoryItems(prev => prev.map(i => i.id === item.id ? { ...i, status: 'cancelled' } : i));
                              Alert.toast('ยกเลิกรายการสำเร็จ', 'success');
                            }
                          });
                        }
                      }}
                      className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn"
                    >
                      <FaTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                    </button>
                  </div>
                )
              }
            ]}
            pagination={{
              currentPage: historyPage,
              totalItems: filteredHistoryItems.length,
              pageSize: historyPageSize,
              onPageChange: setHistoryPage,
              onPageSizeChange: (size) => { setHistoryPageSize(size); setHistoryPage(1); }
            }}
          />
          <ActionSpeedDial 
            onAction={(action) => {
              Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์');
            }} 
          />
        </div>
        <ScrollToTop containerRef={scrollRef} />
      </div>
    );
  }

  return (
    <div className="relative min-h-0 flex flex-col h-full bg-gray-50/30">

      <StickyFormHeader
        title="เรียกเก็บรถ"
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
      <div ref={scrollRef} className="flex-1 p-8 space-y-8 overflow-y-auto bg-gray-50/50">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start max-w-[1800px] mx-auto">
          
          {/* Main Content Section (8 cols) */}
          <div className="xl:col-span-8 space-y-8">
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/20 p-10 relative overflow-hidden group/form transition-all">
              <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover/form:opacity-60 transition-opacity" />
              
              <div className="flex items-center gap-5 mb-10 border-b border-gray-50 pb-8 relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm transition-transform group-hover/form:scale-110">
                  <TbArrowBackUp size={36} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-950 tracking-tight">ข้อมูลใบเรียกเก็บรถ</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                    <span className="text-[12px] font-bold text-slate-400 uppercase tracking-widest italic">Inventory Recall & Consolidation</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 relative z-10">
                {/* Recall No */}
                <div className="space-y-3 group/field">
                  <label className="text-base font-semibold text-slate-500 uppercase tracking-widest ml-1">เลขที่เรียกกลับ <span className="text-orange-500">*</span></label>
                  <div className="w-full px-6 py-4 rounded-[1.5rem] border border-slate-100 bg-slate-50/50 text-lg font-bold text-slate-900 shadow-inner flex items-center gap-3 transition-all group-hover/field:border-orange-200">
                    <span className="w-2 h-2 bg-orange-400 rounded-full" />
                    {form.recall_no || 'AUTO GENERATED'}
                  </div>
                </div>

                {/* Recall Date */}
                <div className="space-y-3 group/field">
                  <label className="text-base font-semibold text-slate-500 uppercase tracking-widest ml-1">วันที่เรียกเก็บ</label>
                  <input
                    type="date"
                    value={form.recall_date}
                    onChange={e => setForm(p => ({ ...p, recall_date: e.target.value }))}
                    className="w-full px-6 py-4 rounded-[1.5rem] border border-gray-100 bg-white text-base font-semibold text-gray-900 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 outline-none transition-all group-hover/field:border-orange-100 shadow-sm"
                  />
                </div>

                {/* From Branch */}
                <div className="md:col-span-2 space-y-3 group/field">
                  <label className="text-base font-semibold text-slate-500 uppercase tracking-widest ml-1">สาขาที่รถอยู่ (ต้นทาง)</label>
                  <div className="flex group/lookup">
                    <input
                      readOnly
                      value={(() => {
                        const b = branches.find(x => String(x.branch_id) === form.from_branch_id);
                        return b ? `${b.branch_code} - ${b.branch_name}` : '';
                      })()}
                      placeholder="คลิกเลือกสาขาที่ต้องการเรียกเก็บรถ..."
                      className="w-full px-6 py-4 rounded-l-[1.5rem] border border-gray-100 text-base font-semibold text-gray-900 outline-none bg-white cursor-pointer caret-transparent group-hover/field:border-orange-200 shadow-sm transition-all border-r-0"
                      onClick={() => setModal('branch', true)}
                    />
                    <button onClick={() => setModal('branch', true)} className="px-8 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-[1.5rem] border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0">
                      <TbFolder size={22} className="group-hover/lookup:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>

                {/* Remark */}
                <div className="md:col-span-2 space-y-3 group/field">
                  <div className="flex items-center gap-2 ml-1">
                    <TbChecklist className="text-orange-500" size={18} />
                    <label className="text-base font-semibold text-slate-500 uppercase tracking-widest">หมายเหตุเพิ่มเติม</label>
                  </div>
                  <textarea
                    value={form.remark}
                    onChange={e => setForm(p => ({ ...p, remark: e.target.value }))}
                    rows={4}
                    className="w-full px-8 py-6 rounded-[2rem] border border-slate-100 bg-slate-50/20 text-base font-semibold text-slate-800 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/5 outline-none transition-all resize-none group-hover/field:border-slate-200 shadow-sm"
                    placeholder="ระบุเหตุผลในการเรียกเก็บ หรือรายละเอียดอื่นๆ..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Section (4 cols) */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/10 p-8 relative overflow-hidden group/sidebar">
              <div className="flex items-center gap-3 mb-8 border-b border-gray-50 pb-6 relative z-10">
                <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl border border-blue-100 shadow-sm transition-transform group-hover/sidebar:rotate-6">
                  <TbUserCircle size={24} />
                </div>
                <h5 className="text-xl font-bold text-gray-800 tracking-tight">บุคลากรผู้รับผิดชอบ</h5>
              </div>

              <div className="space-y-6 relative z-10">
                <div className="space-y-3 group/field">
                  <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest ml-1">พนักงานผู้ทำรายการ</label>
                  <div className="flex group/lookup">
                    <input
                      readOnly
                      value={form.created_by}
                      placeholder="เลือกพนักงาน..."
                      className="w-full px-5 py-4 rounded-l-2xl border border-gray-100 text-base font-semibold text-gray-900 outline-none bg-white cursor-pointer caret-transparent group-hover/field:border-blue-200 shadow-sm transition-all border-r-0"
                      onClick={() => setModal('staff', true)}
                    />
                    <button onClick={() => setModal('staff', true)} className="px-5 bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all rounded-r-2xl border border-blue-600 shadow-lg shadow-blue-200/20 shrink-0">
                      <TbSearch size={20} className="group-hover/lookup:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>

                <div className="pt-4 space-y-4">
                  <div className="bg-gray-50/50 rounded-2xl p-5 border border-dashed border-gray-200">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">สรุปรายการ</p>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-500">สถานะเอกสาร</span>
                        <span className="text-sm font-bold text-orange-600">Draft</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-500">จำนวนรถที่เลือก</span>
                        <span className="text-sm font-bold text-gray-900">{selectedIds.size} คัน</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle Stock Table */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden group/table relative">
          <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-orange-500 gap-6">
            <h3 className="text-white font-semibold text-base tracking-widest uppercase shrink-0">รายการรถในสต็อก</h3>
            
            <div className="flex items-center gap-3 flex-1 justify-end">
              <button
                onClick={handleSelectDeadStock}
                className="px-4 py-2 bg-rose-500/10 border border-rose-500/30 text-rose-500 rounded-lg text-sm font-bold hover:bg-rose-500 hover:text-white transition-all flex items-center gap-2 group/dead"
              >
                <TbClockBolt size={18} className="group-hover/dead:animate-pulse" /> เลือก Dead Stock
              </button>

              <div className="h-8 w-[1px] bg-gray-800 mx-1" />

              <select
                value={whFilter}
                onChange={(e) => setWhFilter(e.target.value)}
                className="bg-gray-900 text-white border border-gray-800 rounded-lg px-4 py-2 text-sm font-semibold outline-none focus:bg-gray-800 transition-all cursor-pointer backdrop-blur-md shadow-inner min-w-[160px]"
              >
                <option value="all" className="text-gray-300">ทั้งหมดทุกคลัง</option>
                {Array.from(new Set(vehicles.map(v => v.warehouse_id))).map(id => (
                  <option key={id} value={id} className="text-gray-300">{id} - {vehicles.find(v => v.warehouse_id === id)?.warehouse_name}</option>
                ))}
              </select>

              <div className="relative w-full max-w-sm">
                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="text"
                  placeholder="ค้นหาเลขตัวถัง, เลขเครื่อง, ทะเบียน..."
                  value={vehicleSearch}
                  onChange={(e) => setVehicleSearch(e.target.value)}
                  className="w-full bg-gray-900 text-white border border-gray-800 rounded-lg pl-10 pr-4 py-2 text-sm font-semibold outline-none focus:bg-gray-800 focus:border-orange-500/50 transition-all shadow-inner"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto relative">
            {selectionSummary && (
              <div className="sticky bottom-0 left-0 right-0 bg-orange-600 text-white px-8 py-3.5 flex items-center justify-between shadow-[0_-10px_30px_rgba(234,88,12,0.2)] animate-in slide-in-from-bottom duration-300 z-20">
                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <TbChecklist size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 leading-none">จำนวนรถที่เลือก</p>
                      <p className="text-lg font-bold leading-none mt-1">{selectionSummary.count} คัน</p>
                    </div>
                  </div>
                  
                  <div className="w-[1px] h-8 bg-white/20" />
                  
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <TbClockBolt size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 leading-none">อายุสต็อกเฉลี่ย</p>
                      <p className="text-lg font-bold leading-none mt-1">{selectionSummary.avgAging} วัน</p>
                    </div>
                  </div>

                  <div className="w-[1px] h-8 bg-white/20" />

                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <TbFolder size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 leading-none">คลังสินค้าที่เลือก</p>
                      <p className="text-lg font-bold leading-none mt-1">{selectionSummary.warehouses.join(', ')}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setSelectedIds(new Set())}
                    className="px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-sm font-bold transition-all active:scale-95"
                  >
                    ล้างการเลือกทั้งหมด
                  </button>
                  <button
                    onClick={() => setViewMode('dashboard')}
                    className="px-8 py-2 bg-white text-orange-600 rounded-xl text-sm font-bold hover:bg-orange-50 transition-all shadow-lg active:scale-95"
                  >
                    ยืนยันรายการที่เลือก
                  </button>
                </div>
              </div>
            )}

            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/80 text-base font-semibold text-gray-500 uppercase tracking-widest border-b border-gray-100">
                  <th className="px-6 py-4 w-14 text-center">เลือก</th>
                  <th className="px-6 py-4">เลขตัวถัง</th>
                  <th className="px-6 py-4">เลขเครื่อง</th>
                  <th className="px-6 py-4">ทะเบียน</th>
                  <th className="px-6 py-4">ยี่ห้อ</th>
                  <th className="px-6 py-4">รุ่น</th>
                  <th className="px-6 py-4">สี</th>
                  <th className="px-6 py-4 text-center">รหัสคลัง</th>
                  <th 
                    className="px-6 py-4 text-center cursor-pointer hover:bg-orange-50 transition-colors group/sort"
                    onClick={() => {
                      setDateSort('none');
                      if (agingSort === 'desc') setAgingSort('asc');
                      else if (agingSort === 'asc') setAgingSort('none');
                      else setAgingSort('desc');
                    }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      อายุสต็อก
                      {agingSort === 'desc' && <TbSortDescending className="text-orange-500" size={18} />}
                      {agingSort === 'asc' && <TbSortAscending className="text-orange-500" size={18} />}
                      {agingSort === 'none' && <TbArrowsSort className="text-gray-300 group-hover/sort:text-orange-300" size={18} />}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center">สถานะ</th>
                  <th 
                    className="px-6 py-4 text-center cursor-pointer hover:bg-orange-50 transition-colors group/sort"
                    onClick={() => {
                      setAgingSort('none');
                      if (dateSort === 'desc') setDateSort('asc');
                      else if (dateSort === 'asc') setDateSort('none');
                      else setDateSort('desc');
                    }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      วันที่
                      {dateSort === 'desc' && <TbSortDescending className="text-orange-500" size={18} />}
                      {dateSort === 'asc' && <TbSortAscending className="text-orange-500" size={18} />}
                      {dateSort === 'none' && <TbArrowsSort className="text-gray-300 group-hover/sort:text-orange-300" size={18} />}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
                {filteredVehicles.length === 0 ? (
                  <tr><td colSpan={11} className="px-8 py-20 text-center text-gray-500 font-bold italic opacity-60">ไม่พบข้อมูลรถในคลัง</td></tr>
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
                        <td className="px-6 py-6 font-semibold text-orange-600 tracking-tight text-sm">{v.chassis_no}</td>
                        <td className="px-6 py-6 font-semibold text-gray-600 text-sm">{v.engine_no}</td>
                        <td className="px-6 py-6 font-semibold text-gray-700 text-sm">{v.license_plate || '-'}</td>
                        <td className="px-6 py-6">
                          <div className="flex items-center gap-2">
                            {conditionBadge(v.condition)}
                            <span className="text-sm font-semibold text-gray-800">{v.brand_name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-sm font-semibold text-gray-800">{v.model_name}</td>
                        <td className="px-6 py-6 text-sm font-semibold text-gray-600 uppercase tracking-widest">{v.color_name}</td>
                        <td className="px-6 py-6 text-center text-sm font-semibold text-gray-600">{v.warehouse_id}</td>
                        <td className="px-6 py-6 text-center">{agingBadge(v.aging_days)}</td>
                        <td className="px-6 py-6 text-center">{statusBadge(v.stock_status)}</td>
                        <td className="px-6 py-6 text-center text-sm font-semibold text-gray-600 tabular-nums">{v.status_date || '-'}</td>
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
            <span className="text-sm font-semibold text-gray-600 uppercase tracking-widest leading-none">รวมทั้งหมด {filteredVehicles.length} คัน</span>
            {whFilter !== 'all' && (
              <button onClick={() => setWhFilter('all')} className="text-sm font-semibold text-orange-500 hover:text-orange-700 uppercase tracking-widest underline underline-offset-8 transition-colors">
                ล้างตัวกรองคลัง
              </button>
            )}
          </div>
        </div>
      </div>

      <LookupModal 
        open={modals.branch} 
        title="เลือกสาขา" 
        data={branches.map(b => ({ ...b, label: `${b.branch_code} - ${b.branch_name}` }))} 
        columns={[
          { key: 'branch_code', label: 'รหัสสาขา' },
          { key: 'branch_name', label: 'ชื่อสาขา' }
        ]} 
        onSelect={(b: StockBranch) => { 
          setForm(p => ({ ...p, from_branch_id: String(b.branch_id) })); 
          setModal('branch', false); 
        }} 
        onClose={() => setModal('branch', false)} 
      />
      <LookupModal 
        open={modals.staff} 
        title="เลือกพนักงาน" 
        data={mockStaff.map(s => ({ ...s, label: `${s.emp_code} - ${s.name}` }))} 
        columns={[
          { key: 'emp_code', label: 'รหัสพนักงาน' },
          { key: 'name', label: 'ชื่อ-นามสกุล' }
        ]} 
        onSelect={(s: StaffItem) => { 
          setForm(p => ({ ...p, created_by: `${s.emp_code} - ${s.name}` })); 
          setModal('staff', false); 
        }} 
        onClose={() => setModal('staff', false)} 
      />
      <VoidModal open={modals.void} onClose={() => setModal('void', false)} onConfirm={handleVoid} docNo={form.recall_no} docType="ใบเรียกเก็บรถ" title="ปิดใบเรียกเก็บ" />
      <ScrollToTop containerRef={scrollRef} />
      <ActionSpeedDial
        onAction={(action) => {
          Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์');
        }}
      />
    </div>
  );
};

export default RecallHQPage;
