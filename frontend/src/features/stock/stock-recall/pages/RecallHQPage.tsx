import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaXmark, FaPlus, FaPencil, FaTrash } from 'react-icons/fa6';
import { TbArrowBackUp, TbCalendarSearch, TbUserCircle, TbSearch, TbClockHour4, TbInfoCircle, TbBan } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { trackChanges, createAuditEntry } from '../../utils/auditLogger';
import { LookupModal, VoidModal, ScrollToTop, SearchBar, StickyFormHeader, DashboardMainTable, SummaryCard, ActionSpeedDial, VoidInformationBanner } from '../../components';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import type { StockBranch } from '../../stock-branch/types';
import type { Account } from '@/features/auth/types';
import type { RecallVehicle, RecallFormData, RecallHistoryItem } from '../types';

import RecallFormHeader from '../components/RecallFormHeader';
import RecallStockTable from '../components/RecallStockTable';

// ─── Constants & Helpers ─────────────────────────────────────────────────────
const today = new Date().toISOString().split('T')[0] ?? '';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};

interface StaffItem { emp_code: string; name: string; role: string; }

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

const docStatusBadge = (status: string) => {
  const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase shadow-sm border whitespace-nowrap";
  if (status === 'completed') return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200 px-4 py-1.5`}>✓ เสร็จสิ้น</span>;
  return <span className={`${base} bg-gray-50 text-gray-400 border-gray-200 px-4 py-1.5`}>ยกเลิก</span>;
};

import { useStockRecall } from '../hooks/useStockRecall';

// ─── Page Component ───────────────────────────────────────────────────────────
const RecallHQPage = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'แอดมินระบบ';

  const { items: branches } = useStockBranch();
  const { items: historyItems, addItem, updateItem, deleteItem, requestCancel, clearHistory } = useStockRecall();

  // ── View & Form State ──────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isNew, setIsNew] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<RecallFormData>({ 
    recall_no: '', 
    recall_date: today, 
    from_branch_id: '', 
    created_by: '', 
    remark: '',
    status: 'completed'
  });
  
  const [modals, setModals] = useState({ branch: false, staff: false, void: false });
  const [itemToVoid, setItemToVoid] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // ── Vehicle Table State ────────────────────────────────────────────────────
  const [vehicles, setVehicles] = useState<RecallVehicle[]>([]);
  const [whFilter, setWhFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [agingSort, setAgingSort] = useState<'asc' | 'desc' | 'none'>('desc');
  const [dateSort, setDateSort] = useState<'asc' | 'desc' | 'none'>('none');
  const [vehiclePage, setVehiclePage] = useState(1);
  const [vehiclePageSize, setVehiclePageSize] = useState(10);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(10);

  // ── Effects ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (form.from_branch_id && viewMode === 'form' && isNew) {
      const branchName = branches.find(b => String(b.branch_id) === form.from_branch_id)?.branch_name || 'สาขา';
      const simulatedVehicles: RecallVehicle[] = Array.from({ length: 15 }).map((_, i) => ({
        id: Date.now() + i,
        chassis_no: `MLH${Math.random().toString(36).toUpperCase().slice(2, 14)}`,
        engine_no: `KF11E-${Math.floor(1000000 + Math.random() * 9000000)}`,
        license_plate: `กข ${Math.floor(1000 + Math.random() * 9000)}`,
        brand_name: 'HONDA', model_name: i % 2 === 0 ? 'Wave 110i' : 'Scoopy-i',
        color_name: i % 3 === 0 ? 'แดง-ดำ' : 'ขาว-ชมพู',
        warehouse_id: `W0${(i % 3) + 1}`, warehouse_name: `คลังย่อย ${(i % 3) + 1}`,
        transfer_no: '', aging_days: Math.floor(Math.random() * 365),
        stock_status: 'พร้อมขาย', status: 'มี', status_date: today,
        condition: i % 5 === 0 ? 'มือสอง' : 'รถใหม่',
      }));
      setVehicles(simulatedVehicles);
      Alert.toast(`พบรถในสต็อก ${branchName} จำนวน ${simulatedVehicles.length} คัน`, 'success');
    }
  }, [form.from_branch_id, branches, viewMode, isNew]);
  
  const isCancelled = form.status === 'cancelled';

  // ── Derived Data ───────────────────────────────────────────────────────────
  const filteredHistoryItems = historyItems.filter(item => {
    const matchesSearch = item.recall_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.from_branch_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paginatedHistory = filteredHistoryItems.slice((historyPage - 1) * historyPageSize, historyPage * historyPageSize);

  const filteredVehicles = vehicles
    .filter(v => whFilter === 'all' || v.warehouse_id === whFilter)
    .filter(v => {
      if (!vehicleSearch) return true;
      const s = vehicleSearch.toLowerCase();
      return v.chassis_no.toLowerCase().includes(s) || v.engine_no.toLowerCase().includes(s) ||
        v.model_name.toLowerCase().includes(s) || v.license_plate.toLowerCase().includes(s);
    })
    .sort((a, b) => {
      if (agingSort !== 'none') return agingSort === 'asc' ? a.aging_days - b.aging_days : b.aging_days - a.aging_days;
      if (dateSort !== 'none') {
        const diff = new Date(a.status_date).getTime() - new Date(b.status_date).getTime();
        return dateSort === 'asc' ? diff : -diff;
      }
      return 0;
    });

  const paginatedVehicles = filteredVehicles.slice((vehiclePage - 1) * vehiclePageSize, vehiclePage * vehiclePageSize);

  const selectionSummary = (() => {
    const selectedList = vehicles.filter(v => selectedIds.has(v.id));
    if (selectedList.length === 0) return null;
    const avgAging = Math.round(selectedList.reduce((acc, curr) => acc + curr.aging_days, 0) / selectedList.length);
    const uniqueWarehouses = Array.from(new Set(selectedList.map(v => v.warehouse_id))).sort();
    return { count: selectedList.length, avgAging, warehouses: uniqueWarehouses };
  })();

  // ── Handlers ───────────────────────────────────────────────────────────────
  const setModal = (key: keyof typeof modals, open: boolean) => setModals(prev => ({ ...prev, [key]: open }));

  const generateRecallNo = () => {
    const datePart = today.split('-').map(p => p.slice(-2)).join('');
    const prefix = `RCL-${datePart}-`;
    const nums = historyItems.filter(i => i.recall_no.startsWith(prefix))
      .map(i => parseInt(i.recall_no.split('-').pop() ?? '0', 10))
      .filter(n => !isNaN(n));
    return `${prefix}${String((nums.length > 0 ? Math.max(...nums) : 0) + 1).padStart(3, '0')}`;
  };

  const handleNew = () => {
    setForm({ recall_no: generateRecallNo(), recall_date: today, from_branch_id: '', created_by: '', remark: '', status: 'completed' });
    setSelectedIds(new Set()); setVehicles([]); setIsNew(true); setEditingId(null); setViewMode('form');
  };

  const handleSave = async () => {
    if (isSaving) return;
    if (!form.recall_no) { Alert.warning('กรุณากรอกเลขที่เรียกกลับ'); return; }
    
    // 🔥 Requirement: ต้องเลือกสาขาต้นทาง
    if (!form.from_branch_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกสาขาต้นทางที่ต้องการเรียกเก็บรถ');
      return;
    }

    // 🔥 Requirement: ต้องเลือกพนักงานผู้ทำรายการ
    if (!form.created_by) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกพนักงานผู้ทำรายการก่อนบันทึก');
      return;
    }
    
    // Check if at least one vehicle is selected
    if (selectedIds.size === 0) {
      Alert.warning('ไม่สามารถบันทึกได้', 'กรุณาเลือกอย่างน้อย 1 รายการเพื่อดำเนินการเรียกเก็บรถ');
      return;
    }

    try {
      setIsSaving(true);
      Alert.loading('กำลังบันทึกข้อมูล...');

      const branchName = branches.find(b => String(b.branch_id) === form.from_branch_id)?.branch_name || 'สาขา';
      const selectedVehicles = vehicles.filter(v => selectedIds.has(v.id));
      
      const data: Omit<RecallHistoryItem, 'id'> = {
        recall_no: form.recall_no,
        recall_date: form.recall_date,
        from_branch_id: form.from_branch_id,
        from_branch_name: branchName,
        created_by: form.created_by || userName,
        total_vehicles: selectedVehicles.length,
        status: 'completed',
        remark: form.remark,
        vehicles: selectedVehicles
      };

      if (isNew) {
        await addItem(data);
      } else if (editingId) {
        await updateItem(editingId, data);
      }

      createAuditEntry({
        action_type: isNew ? 'CREATE' : 'UPDATE',
        module_name: 'stock-recall',
        ref_no: form.recall_no,
        performed_by: userName,
        reason: isNew ? `เปิดใบเรียกเก็บรถจำนวน ${selectedVehicles.length} คัน` : 'แก้ไขข้อมูลใบเรียกเก็บ'
      });

      setTimeout(() => {
        Alert.success('บันทึกสำเร็จ', `ดำเนินการเรียกเก็บรถจำนวน ${selectedVehicles.length} คัน เรียบร้อยแล้ว`);
        setViewMode('dashboard');
        setIsSaving(false);
      }, 600);
    } catch (error) {
      setIsSaving(false);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleVoid = (remark: string) => {
    const targetNo = itemToVoid || form.recall_no;
    
    // 🔥 Use hook's requestCancel for persistence
    requestCancel(targetNo, remark, userName);

    // Requirement #50: Audit Log for Cancellation
    createAuditEntry({
      action_type: 'CANCEL',
      module_name: 'stock-recall',
      ref_no: targetNo,
      performed_by: userName,
      reason: remark
    });

    if (form.recall_no === targetNo) {
      setForm(p => ({ 
        ...p, 
        status: 'cancelled', 
        remark, 
        cancelled_by: userName, 
        cancelled_date: new Date().toISOString() 
      }));
    }

    Alert.success('ยกเลิกสำเร็จ'); 
    setModal('void', false);
    setItemToVoid(null);
  };

  const handleSelectDeadStock = () => {
    const deadStockIds = filteredVehicles.filter(v => v.aging_days >= 180).map(v => v.id);
    if (deadStockIds.length === 0) { Alert.toast('ไม่พบรายการ Dead Stock ในคลังนี้', 'info'); return; }
    setSelectedIds(prev => { const next = new Set(prev); deadStockIds.forEach(id => next.add(id)); return next; });
    Alert.toast(`เลือก Dead Stock จำนวน ${deadStockIds.length} คัน เรียบร้อยแล้ว`, 'success');
  };

  // ── DASHBOARD VIEW ─────────────────────────────────────────────────────────
  if (viewMode === 'dashboard') {
    return (
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 bg-gray-50/30">
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm"><TbArrowBackUp size={32} /></div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">เรียกเก็บรถเข้าสำนักงานใหญ่</h1>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <button onClick={handleNew} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600"><FaPlus size={18} /></div>
                    <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">เริ่มรายการใหม่</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เปิดใบเรียกกลับรถจากทุกสาขา เข้าสู่สต็อกส่วนกลาง HQ</p>
                </button>

                <button 
                  onClick={() => {
                    Alert.confirm('ล้างข้อมูลทั้งหมด?', 'คุณต้องการลบประวัติการเรียกเก็บรถทั้งหมดใช่หรือไม่? (ย้อนคืนไม่ได้)').then(r => {
                      if (r.isConfirmed) {
                        clearHistory();
                        Alert.success('ล้างข้อมูลเรียบร้อย');
                        createAuditEntry({
                          action_type: 'DELETE',
                          module_name: 'stock-recall',
                          ref_no: 'ALL-RECORDS',
                          performed_by: userName,
                          reason: 'ล้างข้อมูลทดสอบทั้งหมด'
                        });
                      }
                    });
                  }}
                  className="text-left rounded-xl border border-red-500/10 bg-gradient-to-br from-red-50/30 to-white px-6 py-6 hover:border-red-500/40 hover:shadow-md transition-all group shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-red-100 text-red-600 rounded-lg group-hover:bg-red-500 group-hover:text-white transition-colors shadow-inner border border-red-200 group-hover:border-red-600"><FaTrash size={16} /></div>
                    <p className="font-semibold text-gray-800 text-base group-hover:text-red-700 transition-colors">ล้างประวัติทั้งหมด</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ลบข้อมูลรายการทั้งหมดเพื่อเริ่มต้นใหม่ (สำหรับทดสอบ)</p>
                </button>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <SummaryCard icon={TbArrowBackUp} label="รายการทั้งหมด" value={historyItems.length} unit="รายการ" color="orange" isActive={statusFilter === 'all'} onClick={() => setStatusFilter('all')} />
            <SummaryCard icon={TbCalendarSearch} label="เสร็จสิ้นแล้ว" value={historyItems.filter(i => i.status === 'completed').length} unit="รายการ" color="emerald" isActive={statusFilter === 'completed'} onClick={() => setStatusFilter('completed')} />
            <SummaryCard icon={FaXmark} label="ยกเลิกรายการ" value={historyItems.filter(i => i.status === 'cancelled').length} unit="รายการ" color="red" isActive={statusFilter === 'cancelled'} onClick={() => setStatusFilter('cancelled')} />
            <SummaryCard icon={TbUserCircle} label="เจ้าหน้าที่รับผิดชอบ" value="3" unit="คน" color="blue" isActive={statusFilter === 'staff'} onClick={() => setStatusFilter('staff')} />
          </section>

          <DashboardMainTable
            title="ประวัติการเรียกเก็บล่าสุด"
            subtitle={`Total: ${filteredHistoryItems.length} Transactions`}
            icon={TbArrowBackUp}
            headerActions={<SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่เรียกเก็บ..." />}
            data={paginatedHistory}
            rowClassName={(item: RecallHistoryItem) => 
              item.status === 'cancelled' 
                ? 'border-l-[6px] border-l-red-500 bg-red-50/10 opacity-70 transition-all grayscale-[0.3]' 
                : ''
            }
            columns={[
              { header: 'เลขที่ใบเรียกเก็บ', key: 'recall_no', render: (item: RecallHistoryItem) => <span className={`text-base font-bold tracking-tight ${item.status === 'cancelled' ? 'text-gray-400' : 'text-orange-600'}`}>{item.recall_no}</span> },
              { header: 'วันที่บันทึก', key: 'recall_date', render: (item: RecallHistoryItem) => <span className={`text-base font-semibold tabular-nums ${item.status === 'cancelled' ? 'text-gray-400' : 'text-gray-950'}`}>{item.recall_date}</span> },
              { header: 'สาขาต้นทาง', key: 'from_branch_name', render: (item: RecallHistoryItem) => <span className={`text-base font-semibold ${item.status === 'cancelled' ? 'text-gray-400' : 'text-gray-950'}`}>{item.from_branch_name}</span> },
              { header: 'ผู้บันทึก', render: (item: RecallHistoryItem) => (<div className="flex flex-col"><span className={`text-base font-semibold ${item.status === 'cancelled' ? 'text-gray-400' : 'text-gray-950'}`}>{item.created_by}</span><span className="text-sm font-semibold text-gray-400 uppercase">STAFF</span></div>) },
              { header: 'จำนวนรถ', align: 'center', render: (item: RecallHistoryItem) => <span className={`px-3 py-1 rounded-lg text-sm font-semibold border shadow-sm ${item.status === 'cancelled' ? 'bg-gray-100/50 text-gray-400 border-gray-100' : 'bg-gray-50 text-gray-950 border-gray-200'}`}>{item.total_vehicles} คัน</span> },
              { header: 'สถานะ', align: 'center', render: (item: RecallHistoryItem) => docStatusBadge(item.status) },
              {
                header: 'เครื่องมือ', align: 'center', width: '12%',
                render: (item: RecallHistoryItem) => (
                  <div className="flex justify-center gap-2 transition-all">
                    <button 
                      onClick={e => { 
                        e.stopPropagation(); 
                        setForm({ 
                          recall_no: item.recall_no, 
                          recall_date: item.recall_date, 
                          from_branch_id: String(item.from_branch_id || ''), 
                          created_by: item.created_by, 
                          remark: item.remark || '',
                          status: item.status || 'completed',
                          cancelled_by: item.cancelled_by,
                          cancelled_date: item.cancelled_date
                        }); 
                        setVehicles(item.vehicles || []); 
                        setIsNew(false);
                        setEditingId(item.id);
                        setViewMode('form'); 
                      }} 
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${
                        item.status === 'cancelled'
                          ? 'bg-slate-900 border-slate-900 text-white hover:bg-red-600 hover:border-red-600 shadow-md'
                          : 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                      }`}
                      title={item.status === 'cancelled' ? 'ดูรายละเอียด (ยกเลิกแล้ว)' : 'แก้ไข/ดูข้อมูล'}
                    >
                      {item.status === 'cancelled' ? (
                        <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                      ) : (
                        <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                      )}
                    </button>
                    
                    {item.status !== 'cancelled' && (
                      <button onClick={e => { e.stopPropagation(); setItemToVoid(item.recall_no); setModal('void', true); }} className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn" title="ปิดใบเรียกเก็บ (Void)">
                        <TbBan className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                      </button>
                    )}
                  </div>
                )
              }
            ]}
            pagination={{ currentPage: historyPage, totalItems: filteredHistoryItems.length, pageSize: historyPageSize, onPageChange: setHistoryPage, onPageSizeChange: size => { setHistoryPageSize(size); setHistoryPage(1); } }}
          />
          <ActionSpeedDial onAction={action => Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์')} />
        </div>
        <ScrollToTop containerRef={scrollRef} />
        
        {/* Render VoidModal for Dashboard Actions */}
        <VoidModal 
          open={modals.void} 
          onClose={() => { setModal('void', false); setItemToVoid(null); }} 
          onConfirm={handleVoid} 
          docNo={itemToVoid || ''} 
          docType="ใบเรียกเก็บรถ" 
          title="ปิดใบเรียกเก็บ" 
          requestedBy={userName}
          voidDate={today}
        />
      </div>
    );
  }

  // ── FORM VIEW ──────────────────────────────────────────────────────────────
  return (
    <div className="relative min-h-0 flex flex-col h-full bg-gray-50/30">
      <StickyFormHeader
        title="เรียกเก็บรถ" icon={TbArrowBackUp}
        breadcrumbs={[{ label: 'Recall' }, { label: 'Form', active: true }]}
        onBack={() => setViewMode('dashboard')} 
        onSave={isCancelled ? undefined : handleSave} 
        onExit={() => setViewMode('dashboard')}
        onVoid={(!isNew && !isCancelled) ? () => setModal('void', true) : undefined}
        voidLabel="ปิดใบเรียกเก็บ" isNew={isNew}
        recorderName={form.created_by || userName || '-'}
        recordDate={formatMetaDate(form.recall_date) || '-'}
        docNo={form.recall_no || '--'} docLabel="Recall No." saveLabel="บันทึก"
      />

      <div ref={scrollRef} className="flex-1 p-8 space-y-8 overflow-y-auto bg-gray-50/50">
        {/* ── Void Information Banner (Global for form) ── */}
        {isCancelled && (
          <VoidInformationBanner 
            reason={form.remark} 
            cancelledBy={form.cancelled_by || 'System'} 
            createdDate={form.cancelled_date} 
          />
        )}

        <RecallFormHeader
          form={form} setForm={setForm} branches={branches}
          selectedIdsSize={selectedIds.size}
          isReadOnly={isCancelled}
          onOpenBranchModal={() => setModal('branch', true)}
          onOpenStaffModal={() => setModal('staff', true)}
        />
        <RecallStockTable
          vehicles={vehicles} filteredVehicles={filteredVehicles} paginatedVehicles={paginatedVehicles}
          selectedIds={selectedIds} setSelectedIds={setSelectedIds} selectionSummary={selectionSummary}
          whFilter={whFilter} setWhFilter={setWhFilter}
          vehicleSearch={vehicleSearch} setVehicleSearch={setVehicleSearch}
          agingSort={agingSort} setAgingSort={setAgingSort}
          dateSort={dateSort} setDateSort={setDateSort}
          vehiclePage={vehiclePage} setVehiclePage={setVehiclePage}
          vehiclePageSize={vehiclePageSize} setVehiclePageSize={setVehiclePageSize}
          isReadOnly={isCancelled}
          onSelectDeadStock={handleSelectDeadStock}
          onConfirmSelection={handleSave}
        />
      </div>

      <LookupModal open={modals.branch} title="เลือกสาขา" data={branches.map(b => ({ ...b, label: `${b.branch_code} - ${b.branch_name}` }))} columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={(b: StockBranch) => { setForm(p => ({ ...p, from_branch_id: String(b.branch_id) })); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
      <LookupModal open={modals.staff} title="เลือกพนักงาน" data={mockStaff.map(s => ({ ...s, label: `${s.emp_code} - ${s.name}` }))} columns={[{ key: 'emp_code', label: 'รหัสพนักงาน' }, { key: 'name', label: 'ชื่อ-นามสกุล' }]} onSelect={(s: StaffItem) => { setForm(p => ({ ...p, created_by: `${s.emp_code} - ${s.name}` })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      <VoidModal 
        open={modals.void} 
        onClose={() => { setModal('void', false); setItemToVoid(null); }} 
        onConfirm={handleVoid} 
        docNo={itemToVoid || form.recall_no} 
        docType="ใบเรียกเก็บรถ" 
        title="ปิดใบเรียกเก็บ" 
        requestedBy={userName}
        voidDate={today}
      />
      <ScrollToTop containerRef={scrollRef} />
      <ActionSpeedDial onAction={action => Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์')} />
    </div>
  );
};

export default RecallHQPage;
