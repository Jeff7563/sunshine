import { useState, useMemo, useEffect } from 'react';
import { FaFloppyDisk, FaArrowLeft, FaPlus, FaBoxOpen, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription, TbTruckDelivery, TbBuildingWarehouse, TbPackageImport, TbShieldCheck, TbUserCircle, TbCalendarSearch, TbCheck } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { Alert } from '@/utils/sweetalert';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, PageHeader, SearchBar, ScrollToTop, Pagination } from '../../components';
import type { TransferBranchFormData, TransferBranchVehicle } from '../types';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferBranchFormData = {
  transfer_date: today, transfer_no: '', recall_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', receiver_staff_id: '', approver_id: '', approved_date: '',
  carrier_id1: '', carrier_id2: '', remark: '',
  created_by: '', created_date: '',
};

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

const StockTransferPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState<TransferBranchFormData>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferBranchVehicle[]>([]);
  const [activeSourceVehicles, setActiveSourceVehicles] = useState<TransferBranchVehicle[]>([]);
  const [stockSearchTerm, setStockSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedIdsRight, setSelectedIdsRight] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [modals, setModals] = useState({
    fromBranch: false, fromWarehouse: false,
    toBranch: false, toWarehouse: false,
    staff: false, receiver: false,
    approver: false, recall: false,
    carrier: false
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [savedItems] = useState<any[]>([
    { id: 1, transfer_no: 'TRB-240427-001', transfer_date: '2024-04-27', from_branch_name: 'สาขาเมืองเชียงใหม่', from_warehouse_name: 'คลังหน้าร้าน', to_branch_name: 'สาขาเมืองกรุงเทพฯ', to_warehouse_name: 'คลังสำนักงานใหญ่', status: 'completed', vehicles: [{ id: 101, chassis_no: 'MLH-PCX64-000123', brand: 'Honda', model_desc: 'PCX 160cc' }] },
    { id: 2, transfer_no: 'TRB-240426-045', transfer_date: '2024-04-26', from_branch_name: 'สาขาเมืองขอนแก่น', from_warehouse_name: 'คลังหลังร้าน', to_branch_name: 'สาขาเมืองเชียงใหม่', to_warehouse_name: 'คลังพักรถ', status: 'completed', vehicles: [] },
    { id: 3, transfer_no: 'TRB-240425-012', transfer_date: '2024-04-25', from_branch_name: 'สาขาเมืองกรุงเทพฯ', from_warehouse_name: 'คลังใหญ่', to_branch_name: 'สาขาเมืองขอนแก่น', to_warehouse_name: 'คลังคัดแยก', status: 'cancelled', vehicles: [] },
    { id: 4, transfer_no: 'TRB-240424-089', transfer_date: '2024-04-24', from_branch_name: 'สาขาเมืองเชียงใหม่', from_warehouse_name: 'คลังหน้าร้าน', to_branch_name: 'สาขาแม่โจ้', to_warehouse_name: 'คลังย่อย', status: 'completed', vehicles: [] },
    { id: 5, transfer_no: 'TRB-240423-033', transfer_date: '2024-04-23', from_branch_name: 'สาขาแม่สาย', from_warehouse_name: 'คลังชายแดน', to_branch_name: 'สาขาเชียงราย', to_warehouse_name: 'คลังกลาง', status: 'completed', vehicles: [] },
  ]);

  const filteredItems = useMemo(() => savedItems.filter((i: any) =>
    (i.transfer_no || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (i.from_branch_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (i.to_branch_name || '').toLowerCase().includes(searchTerm.toLowerCase())
  ), [savedItems, searchTerm]);

  const paginatedItems = useMemo(() => {
    return filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredItems, currentPage, pageSize]);

  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  // 🛡️ Auto-set Approved Date when entering form mode
  useEffect(() => {
    if (viewMode === 'form' && !formData.approved_date) {
      setFormData(prev => ({ ...prev, approved_date: today }));
    }
  }, [viewMode, formData.approved_date]);

  const filteredSourceVehicles = useMemo(() => {
    return activeSourceVehicles.filter(v =>
      v.chassis_no.toLowerCase().includes(stockSearchTerm.toLowerCase()) ||
      v.brand.toLowerCase().includes(stockSearchTerm.toLowerCase()) ||
      v.model_desc.toLowerCase().includes(stockSearchTerm.toLowerCase())
    );
  }, [activeSourceVehicles, stockSearchTerm]);

  // --- 💡 Handle selection logic ---
  const toggleSelectVehicle = (id: number, side: 'source' | 'selected') => {
    if (side === 'source') {
      setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    } else {
      setSelectedIdsRight(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    }
  };

  const toggleSelectAll = (side: 'source' | 'selected') => {
    if (side === 'source') {
      if (selectedIds.length === activeSourceVehicles.length) setSelectedIds([]);
      else setSelectedIds(activeSourceVehicles.map(v => v.id));
    } else {
      if (selectedIdsRight.length === vehicles.length) setSelectedIdsRight([]);
      else setSelectedIdsRight(vehicles.map(v => v.id));
    }
  };

  const addToSelected = () => {
    const toAdd = activeSourceVehicles.filter(v => selectedIds.includes(v.id));

    // 🚩 Recall Alert Logic
    const recallVehicles = toAdd.filter(v => (v as any).is_recall);
    if (recallVehicles.length > 0) {
      Alert.fire({
        icon: 'warning',
        title: 'ตรวจพบรถที่ติดรายการ RECALL',
        html: `รถเลขตัวถัง: <br/>${recallVehicles.map(v => `<b class="text-rose-600 font-mono text-sm">${v.chassis_no}</b>`).join('<br/>')}<br/><br/>ติดรายการเรียกเก็บ (Recall) ไม่สามารถโอนย้ายปกติได้`,
        confirmButtonColor: '#e11d48',
      });
      return;
    }

    setVehicles(prev => [...prev, ...toAdd]);
    setActiveSourceVehicles(prev => prev.filter(v => !selectedIds.includes(v.id)));
    setSelectedIds([]);
  };

  const moveBackSelected = () => {
    const toRemove = vehicles.filter(v => selectedIdsRight.includes(v.id));
    setActiveSourceVehicles(prev => [...prev, ...toRemove]);
    setVehicles(prev => prev.filter(v => !selectedIdsRight.includes(v.id)));
    setSelectedIdsRight([]);
  };

  const removeSingle = (id: number) => {
    const item = vehicles.find(v => v.id === id);
    if (!item) return;
    setVehicles(prev => prev.filter(v => v.id !== id));
    setActiveSourceVehicles(prev => [...prev, item]);
    setSelectedIdsRight(prev => prev.filter(i => i !== id));
  };

  // --- 🪄 Mock Stock Data Injection ---
  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      const mocks: (TransferBranchVehicle & { is_recall?: boolean })[] = [
        { id: 101, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'PCX 160cc', color: 'White-Gold', type_code: 'Standard', engine_size: '156.9', chassis_no: 'MLH-PCX64-000123', condition: 'รถใหม่', transfer_status: 'N', is_recall: true },
        { id: 102, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'Wave 125i', color: 'Blue/Black', type_code: 'Cast wheel', engine_size: '123.9', chassis_no: 'MLH-WVE65-000456', condition: 'รถใหม่', transfer_status: 'N' },
        { id: 103, from_warehouse_id: formData.from_warehouse_id, brand: 'Yamaha', model_desc: 'NMAX 155', color: 'Power Grey', type_code: 'Connected', engine_size: '155.0', chassis_no: 'MLY-NM67-000789', condition: 'มือสอง', transfer_status: 'N' },
        { id: 104, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'Forza 350', color: 'Grey-Black', type_code: 'Roadster', engine_size: '330.0', chassis_no: 'MLH-FZ66-000999', condition: 'รถใหม่', transfer_status: 'N', is_recall: true },
        { id: 105, from_warehouse_id: formData.from_warehouse_id, brand: 'Yamaha', model_desc: 'Grand Filano', color: 'Pinkish Gold', type_code: 'Hybrid ABS', engine_size: '125.0', chassis_no: 'MLY-GF68-001212', condition: 'รถใหม่', transfer_status: 'N' },
        { id: 106, from_warehouse_id: formData.from_warehouse_id, brand: 'Vespa', model_desc: 'Sprint S 150', color: 'Green Tenace', type_code: 'i-Get ABS', engine_size: '154.8', chassis_no: 'VSP-SP23-005566', condition: 'รถใหม่', transfer_status: 'N' },
        { id: 107, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'Scoopy-i', color: 'Red-White', type_code: 'Prestige', engine_size: '108.2', chassis_no: 'MLH-SC32-003344', condition: 'มือสอง', transfer_status: 'N' },
        { id: 108, from_warehouse_id: formData.from_warehouse_id, brand: 'Kawasaki', model_desc: 'Ninja 400', color: 'Lime Green', type_code: 'SE', engine_size: '399.0', chassis_no: 'KWS-NJ40-009988', condition: 'รถใหม่', transfer_status: 'N' },
        { id: 109, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'ADV 160', color: 'Mat Charcoal Grey', type_code: 'SUV Bike', engine_size: '157.0', chassis_no: 'MLH-AV16-007722', condition: 'รถใหม่', transfer_status: 'N' },
        { id: 110, from_warehouse_id: formData.from_warehouse_id, brand: 'Yamaha', model_desc: 'XSR 155', color: 'Silver Bullet', type_code: 'Heritage', engine_size: '155.1', chassis_no: 'MLY-XR15-001199', condition: 'มือสอง', transfer_status: 'N' },
      ];
      setActiveSourceVehicles(mocks);
      setVehicles([]); // Reset selected if warehouse changes
      setSelectedIds([]);
    } else {
      setActiveSourceVehicles([]);
    }
  }, [formData.from_warehouse_id]);

  const activeBranches = branches.filter(b => b.is_active);
  const fromWarehouses = warehouses.filter(w => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
  const toWarehouses = warehouses.filter(w => w.is_active && (formData.to_branch_id === 0 || w.branch_id === formData.to_branch_id));

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      setFormData({ ...emptyForm, transfer_no: `TRB-${today.replace(/-/g, '').slice(2)}-001` });
      setVehicles([]);
      setActiveTab('header');
      setViewMode('form');
    };

    if (isQuickAction) {
      reset();
      return;
    }

    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then((result) => {
      if (result.isConfirmed) reset();
    });
  };

  const handleSubmit = () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.to_branch_id) {
      Alert.warning('กรุณากรอกข้อมูลให้ครบ', 'กรุณาระบุเลขที่โอน สาขาต้นทาง และสาขาปลายทาง');
      return;
    }

    if (vehicles.length === 0) {
      Alert.warning('ไม่มีรายการรถ', 'กรุณาเลือกรถที่ต้องการโอนย้ายอย่างน้อย 1 คัน');
      return;
    }

    // 🚩 Phase 3: CheckRecallBeforeSave Logic
    const hasRecallVehicle = vehicles.some(v => (v as any).is_recall);

    if (hasRecallVehicle && !formData.recall_no) {
      Alert.fire({
        icon: 'error',
        title: 'ไม่สามารถโอนย้ายได้',
        text: 'ตรวจพบรถที่รอโอนบางคันติดสถานะเรียกเก็บ (Recall) กรุณาระบุ "เลขที่อ้างอิง Recall" ก่อนทำการบันทึก',
        confirmButtonColor: '#e11d48',
      });
      setActiveTab('header');
      return;
    }

    Alert.toast('บันทึกสำเร็จ', 'success');
    setViewMode('dashboard');
  };

  const sideLabel = "w-[130px] shrink-0 text-right text-[13px] font-bold text-gray-500 leading-tight uppercase tracking-wide";
  const classicInput = "w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm";
  const lookupBtn = "px-4 bg-gray-950 text-orange-500 border border-gray-800 rounded-xl hover:bg-orange-500 hover:text-white flex items-center justify-center transition-all  shadow-lg shadow-gray-900/10";

  if (viewMode === 'form') {
    return (
      <div className="h-full flex flex-col bg-gray-50/20">
        {/* Header Section */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
          <div className="flex-1 flex items-center gap-3">
            <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
            <PageHeader icon={TbArrowsTransferDown} title="บันทึกการโอนย้ายรถออกจากสาขา" breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer', active: true }]} />
            <button type="button" onClick={() => handleNew(false)} className="px-5 py-2.5 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all  shadow-sm ml-6">
              <div className="w-5 h-5 rounded-md bg-orange-200 flex items-center justify-center font-bold text-[10px] text-orange-700 shadow-sm">+</div> เริ่มรายการใหม่
            </button>
            <button type="button" onClick={() => setModal('recall', true)} className="px-5 py-2.5 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all  shadow-sm">
              <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 shadow-sm">?</div> สอบถาม
            </button>
          </div>
          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-8 py-2 bg-gray-900 rounded-2xl border border-gray-800 shadow-lg">
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-gray-800 rounded-lg border border-gray-700 text-orange-500 group-hover/meta:bg-orange-500 group-hover/meta:text-white transition-all">
                <TbUserCircle size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                <span className="text-[12px] font-bold text-white uppercase tracking-tight">{formData.created_by || userName || '-'}</span>
              </div>
            </div>
            <div className="w-px h-6 bg-gray-800"></div>
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-gray-800 rounded-lg border border-gray-700 text-orange-500 group-hover/meta:bg-orange-500 group-hover/meta:text-white transition-all">
                <TbCalendarSearch size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                <span className="text-[12px] font-bold text-white tabular-nums">{formatMetaDate(formData.created_date) || '-'}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={handleSubmit} className="px-10 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 text-sm font-bold flex items-center gap-3 transition-all  shadow-xl shadow-orange-200/50 border border-orange-400">
              <FaFloppyDisk className="w-4 h-4" /> บันทึกใบโอนย้าย
            </button>
            <button onClick={() => setViewMode('dashboard')} className="px-6 py-3 bg-white border border-gray-200 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-50 text-sm font-bold transition-all">ออก</button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm relative z-40">
          <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm transition-all border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbArrowsTransferDown size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} />
              ข้อมูลการโอนย้าย
            </div>
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm transition-all border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3">
              <TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} />
              เลือกรถที่จะโอน
              {vehicles.length > 0 && (
                <span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold">
                  {vehicles.length}
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 min-h-0 overflow-auto bg-gray-50/30 p-6">
          {activeTab === 'header' ? (
            <div className="max-w-full space-y-10">
              <div className="bg-white rounded-[2.5rem] p-12 border border-gray-100 shadow-sm relative overflow-hidden group/container transition-all hover:shadow-xl hover:shadow-gray-200/30">
                <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/20 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-gray-950 text-orange-500 flex items-center justify-center border border-gray-800 shadow-xl group-hover/container:scale-105 transition-transform ">
                    <TbTruckDelivery size={36} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดใบโอนย้ายรถยนต์</h2>
                    <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80 font-mono leading-none">Vehicle Transfer Entry Header</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-8 mt-6">
                  {/* Left Side: Document Metadata & Staff */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>เลขที่โอนย้าย <span className="text-orange-500 font-black">*</span></label>
                      <div className="flex-1 bg-gray-50 border-2 border-gray-100 px-5 py-3 rounded-xl text-[15px] font-bold text-gray-400 tracking-tight shadow-inner font-mono">{formData.transfer_no}</div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>วันที่โอนย้าย <span className="text-orange-500 font-black">*</span></label>
                      <input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={`${classicInput} group-hover/field:border-orange-500`} />
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>พนักงานโอน</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={formData.transfer_staff_id} onClick={() => setModal('staff', true)} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} placeholder="คลิกเพื่อเลือก..." />
                        <button onClick={() => setModal('staff', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>พนักงานรับโอน</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={formData.receiver_staff_id} onClick={() => setModal('receiver', true)} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} placeholder="พนักงานปลายทาง..." />
                        <button onClick={() => setModal('receiver', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>ใบอ้างอิง Recall</label>
                      <div className="flex-1 flex gap-2">
                        <input value={formData.recall_no} onChange={e => setFormData(p => ({ ...p, recall_no: e.target.value }))} className={`${classicInput} font-mono group-hover/field:border-orange-500 placeholder:text-gray-300`} placeholder="ถ้ามี..." />
                        <button onClick={() => setModal('recall', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Logistics & Routing */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>โอนจากสาขา <span className="text-orange-500 font-black">*</span></label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('fromBranch', true)} placeholder="ต้นทาง..." />
                        <button onClick={() => setModal('fromBranch', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>คลังที่ส่งออก</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('fromWarehouse', true)} placeholder="เลือกคลัง..." />
                        <button onClick={() => setModal('fromWarehouse', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>โอนไปสาขา <span className="text-orange-500 font-black">*</span></label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('toBranch', true)} placeholder="ปลายทาง..." />
                        <button onClick={() => setModal('toBranch', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>คลังที่รับรถ</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('toWarehouse', true)} placeholder="เลือกคลัง..." />
                        <button onClick={() => setModal('toWarehouse', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>ผู้ขนส่งสินค้า</label>
                      <div className="flex-1 flex gap-3">
                        <input value={formData.carrier_id1} onChange={e => setFormData(p => ({ ...p, carrier_id1: e.target.value }))} className={`${classicInput} group-hover/field:border-orange-500`} placeholder="ผู้ขนส่งสินค้า 1" />
                        <input value={formData.carrier_id2} onChange={e => setFormData(p => ({ ...p, carrier_id2: e.target.value }))} className={`${classicInput} group-hover/field:border-orange-500`} placeholder="ผู้ขนส่งสินค้า 2" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Approval & Remark Section */}
                <div className="mt-10 pt-8 border-t border-gray-100 grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="bg-orange-50/50 p-8 rounded-[2.5rem] border border-orange-100 relative overflow-hidden group/approval">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/approval:opacity-10 transition-opacity">
                      <TbShieldCheck size={80} className="text-orange-600" />
                    </div>
                    <div className="flex items-center gap-3 mb-6 relative z-10">
                      <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl shadow-inner border border-orange-200">
                        <TbShieldCheck size={20} />
                      </div>
                      <h5 className="text-[13px] font-bold text-orange-900 uppercase tracking-widest">การอนุมัติโอนย้าย (Approval Status)</h5>
                    </div>
                    <div className="grid grid-cols-2 gap-6 relative z-10">
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-orange-400 uppercase ml-1 tracking-wider">ผู้อนุมัติโอนย้าย</label>
                        <div className="flex gap-1.5">
                          <input readOnly value={formData.approver_id} className={`${classicInput} border-orange-200 focus:border-orange-500 bg-white`} onClick={() => setModal('approver', true)} placeholder="คลิกเพื่อเลือก..." />
                          <button onClick={() => setModal('approver', true)} className={`${lookupBtn} border-orange-200 bg-white hover:bg-orange-50 text-orange-400`}><FaBoxOpen size={14} /></button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-bold text-orange-400 uppercase ml-1 tracking-wider">วันที่อนุมัติ (AUTO)</label>
                        <input type="text" value={formData.approved_date} readOnly className={`${classicInput} bg-white/60 border-orange-100 text-orange-600 cursor-not-allowed font-mono tracking-tighter`} />
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 mb-4 ml-1">
                      <TbFileDescription className="text-gray-400" size={18} />
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">หมายเหตุการโอนย้าย (Remark)</label>
                    </div>
                    <textarea
                      value={formData.remark}
                      onChange={e => setFormData(p => ({ ...p, remark: e.target.value }))}
                      className={`${classicInput} flex-1 min-h-[140px] py-4 bg-gray-50/30 border-dashed hover:border-gray-300 focus:bg-white transition-all`}
                      placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้าย..."
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col gap-4">
              <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group/top shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
                <div className="bg-gray-950 px-10 py-6 flex items-center justify-between shrink-0 border-b-2 border-orange-500">
                  <div className="flex items-center gap-4 text-white">
                    <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbBuildingWarehouse size={24} /></div>
                    <div>
                      <h4 className="font-bold text-[16px] tracking-tight uppercase">รถคงเหลือในคลังต้นทาง <span className="text-gray-500 font-medium ml-2 opacity-60">Source Stock</span></h4>
                      <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Total: {activeSourceVehicles.length} Units</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="relative group/search">
                      <input type="text" placeholder="ค้นหาเลขตัวถัง..." value={stockSearchTerm} onChange={e => setStockSearchTerm(e.target.value)} className="bg-gray-900 border border-gray-800 rounded-full px-6 py-2.5 text-[13px] font-bold text-white placeholder:text-gray-600 outline-none focus:border-orange-500 w-64 transition-all" />
                      <FaMagnifyingGlass className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within/search:text-orange-500" />
                    </div>
                    <span className="text-[10px] font-bold bg-orange-500/10 text-orange-500 px-5 py-2.5 rounded-full border border-orange-500/20 uppercase tracking-[0.2em] leading-none">V4 LIVE POOL</span>
                  </div>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left text-sm border-collapse min-w-[1300px]">
                    <thead className="sticky top-0 z-20 bg-gray-950 backdrop-blur-md border-b-2 border-orange-500">
                      <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                        <th className="px-8 py-5 w-20 text-center text-white">
                          <button onClick={() => toggleSelectAll('source')} className={`w-5 h-5 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${selectedIds.length > 0 && selectedIds.length === activeSourceVehicles.length ? 'bg-orange-500 border-orange-400 shadow-[0_0_8px_rgba(249,115,22,0.4)]' : 'border-gray-200 hover:border-orange-500 bg-white'}`}>
                            {selectedIds.length > 0 && selectedIds.length === activeSourceVehicles.length && <TbCheck size={12} className="text-white" />}
                            {selectedIds.length > 0 && selectedIds.length < activeSourceVehicles.length && <div className="w-2.5 h-0.5 bg-orange-500" />}
                          </button>
                        </th>
                        <th className="px-5 py-5 text-white">คลังต้นทาง</th>
                        <th className="px-5 py-5 text-white">รุ่น / ยี่ห้อ</th>
                        <th className="px-5 py-5 text-white">สเปก / สี</th>
                        <th className="px-5 py-5 text-center text-white">CC</th>
                        <th className="px-6 py-5 text-white">เลขตัวถัง (VIN)</th>
                        <th className="px-5 py-5 text-center text-white">สภาพรถ</th>
                        <th className="px-8 py-5 text-center text-white">สถานะโอน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {filteredSourceVehicles.length === 0 ? (
                        <tr><td colSpan={8} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60">ไม่พบข้อมูลรถในคลังต้นทาง</td></tr>
                      ) : filteredSourceVehicles.map((v) => (
                        <tr key={v.id} onClick={() => toggleSelectVehicle(v.id, 'source')} className={`group cursor-pointer transition-all border-b border-gray-50 last:border-0 ${selectedIds.includes(v.id) ? 'bg-orange-50/50' : 'hover:bg-orange-50/20'}`}>
                          <td className="px-8 py-5 text-center">
                            <div className={`w-6 h-6 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${selectedIds.includes(v.id) ? 'bg-orange-500 border-orange-400 shadow-lg shadow-orange-200/50' : 'border-gray-200 bg-white group-hover:border-orange-300'}`}>
                              {selectedIds.includes(v.id) && <TbCheck size={14} className="text-white" />}
                            </div>
                          </td>
                          <td className="px-5 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                            {warehouses.find(w => w.id === v.from_warehouse_id)?.warehouse_name ?? `ID: ${v.from_warehouse_id}`}
                          </td>
                          <td className="px-5 py-5">
                            <div className="font-bold text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand}</div>
                            <div className="text-[12px] font-bold text-gray-500">{v.model_desc}</div>
                          </td>
                          <td className="px-5 py-5">
                            <div className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.15em] mb-0.5">{v.type_code || '-'}</div>
                            <div className="text-[14px] font-bold text-gray-600">{v.color}</div>
                          </td>
                          <td className="px-5 py-5 text-center font-bold text-gray-400 tabular-nums">{v.engine_size} CC</td>
                          <td className="px-6 py-5 font-mono font-bold text-gray-950 text-[15px] tracking-tight">{v.chassis_no}</td>
                          <td className="px-5 py-5 text-center">
                            <div className="flex flex-col items-center gap-1">
                               <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${v.condition === 'รถใหม่' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-gray-50 text-gray-400 border border-gray-200'}`}>{v.condition}</span>
                               <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-tighter">พร้อมขาย 1 คัน</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 text-center">
                            <div className="flex items-center justify-center gap-2">
                               <div className="w-1.5 h-1.5 rounded-full bg-gray-200" />
                               <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest italic leading-none">Live Pool</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-center gap-8 py-6 shrink-0">
                <button onClick={addToSelected} disabled={selectedIds.length === 0} className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-20 transition-all  shadow-xl shadow-orange-200/50 border-4 border-white">
                   <FaArrowLeft className="-rotate-90 group-hover/btn:-translate-y-1 transition-transform" size={24} />
                </button>
                <button onClick={moveBackSelected} disabled={selectedIdsRight.length === 0} className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-gray-950 text-white hover:bg-black disabled:opacity-20 transition-all  shadow-xl shadow-gray-900/10 border-4 border-white">
                   <FaArrowLeft className="rotate-90 group-hover/btn:translate-y-1 transition-transform" size={24} />
                </button>
              </div>

              <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden group/bottom shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30 mb-8">
                <div className="bg-orange-500 px-10 py-6 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-4 text-white">
                    <div className="p-2.5 bg-orange-600/50 border border-white/20 rounded-xl text-white shadow-inner"><TbArrowsTransferDown size={24} /></div>
                    <div>
                      <h4 className="font-bold text-[16px] tracking-tight uppercase">รายการที่เลือกเตรียมโอนย้าย <span className="text-orange-100 font-medium ml-2 opacity-60">Selection List</span></h4>
                      <p className="text-[10px] font-bold text-white mt-0.5 uppercase tracking-[0.2em] leading-none">Queue: {vehicles.length} Units</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold bg-white/20 text-white px-5 py-2.5 rounded-full border border-white/30 uppercase tracking-[0.2em] leading-none">TRANSFER QUEUE</span>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left text-sm border-collapse min-w-[1300px]">
                    <thead className="sticky top-0 z-20 bg-gray-950 backdrop-blur-md border-b-2 border-orange-500">
                      <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                        <th className="px-8 py-5 w-20 text-center text-white">
                          <button onClick={() => toggleSelectAll('selected')} className={`w-5 h-5 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${selectedIdsRight.length > 0 && selectedIdsRight.length === vehicles.length ? 'bg-orange-600 border-orange-400' : 'border-orange-200 hover:border-orange-500 bg-white'}`}>
                            {selectedIdsRight.length > 0 && selectedIdsRight.length === vehicles.length && <TbCheck size={12} className="text-white" />}
                            {selectedIdsRight.length > 0 && selectedIdsRight.length < vehicles.length && <div className="w-2.5 h-0.5 bg-orange-600" />}
                          </button>
                        </th>
                        <th className="px-5 py-5 text-white">คลังเป้าหมาย</th>
                        <th className="px-5 py-5 text-white">รุ่น / ยี่ห้อ</th>
                        <th className="px-5 py-5 text-white">สเปก / สี</th>
                        <th className="px-5 py-5 text-center text-white">CC</th>
                        <th className="px-6 py-5 text-white">เลขตัวถัง (VIN)</th>
                        <th className="px-5 py-5 text-center text-white">สภาพรถ</th>
                        <th className="px-10 py-5 text-center w-24 text-white">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-orange-50">
                      {vehicles.length === 0 ? (
                        <tr><td colSpan={8} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60">ยังไม่มีรายการรถที่เลือกเพื่อเตรียมโอนย้าย</td></tr>
                      ) : vehicles.map((v) => (
                        <tr key={v.id} onClick={() => toggleSelectVehicle(v.id, 'selected')} className={`group cursor-pointer transition-all border-b border-orange-50/50 last:border-0 ${selectedIdsRight.includes(v.id) ? 'bg-orange-50' : 'hover:bg-orange-50/20'}`}>
                          <td className="px-8 py-5 text-center">
                            <div className={`w-6 h-6 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${selectedIdsRight.includes(v.id) ? 'bg-orange-500 border-orange-400 shadow-lg shadow-orange-200/50' : 'border-orange-100 bg-white group-hover:border-orange-300'}`}>
                              {selectedIdsRight.includes(v.id) && <TbCheck size={14} className="text-white" />}
                            </div>
                          </td>
                          <td className="px-5 py-5 text-[11px] font-bold text-orange-600/70 uppercase tracking-widest">
                            {warehouses.find(w => w.id === v.from_warehouse_id)?.warehouse_name ?? `ID: ${v.from_warehouse_id}`}
                          </td>
                          <td className="px-5 py-5">
                            <div className="font-bold text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand}</div>
                            <div className="text-[12px] font-bold text-gray-500">{v.model_desc}</div>
                          </td>
                          <td className="px-5 py-5">
                            <div className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.15em] mb-0.5">{v.type_code || '-'}</div>
                            <div className="text-[14px] font-bold text-gray-600">{v.color}</div>
                          </td>
                          <td className="px-5 py-5 text-center font-bold text-gray-400 tabular-nums">{v.engine_size} CC</td>
                          <td className="px-6 py-5 font-mono font-bold text-gray-950 text-[15px] tracking-tight">{v.chassis_no}</td>
                          <td className="px-5 py-5 text-center">
                            <div className="flex flex-col items-center gap-1">
                               <span className="px-3 py-1 rounded-lg text-[10px] font-bold bg-orange-500 text-white shadow-sm uppercase tracking-widest">{v.condition}</span>
                               <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-tighter">พร้อมขาย 1 คัน</span>
                            </div>
                          </td>
                          <td className="px-10 py-5 text-center">
                            <button onClick={(e) => { e.stopPropagation(); removeSingle(v.id); }} className="p-2.5 text-gray-300 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all  border border-transparent hover:border-orange-100"><FaArrowLeft size={16} className="rotate-90" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-orange-50 px-10 py-6 border-t border-orange-100 flex items-center justify-between shrink-0">
                  <span className="text-[11px] font-bold text-orange-400 uppercase tracking-[0.2em] leading-none">Total selected summary</span>
                  <span className="text-[20px] font-bold text-orange-600 tracking-tighter uppercase leading-none">{vehicles.length} <span className="text-[12px] tracking-widest ml-1">Units</span></span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modals */}
        <LookupModal
          open={modals.recall}
          title="สอบถามใบเรียกเก็บ/โอนย้าย (Recall Inquiry)"
          data={[
            { id: 1, recall_no: 'RECALL-240401', recall_date: '2024-04-01', from_warehouse: 'คลังหน้าร้าน', status: 'Pending' },
            { id: 2, recall_no: 'RECALL-240415', recall_date: '2024-04-15', from_warehouse: 'คลังใหญ่', status: 'Approved' },
            { id: 3, recall_no: 'RECALL-240420', recall_date: '2024-04-20', from_warehouse: 'คลังพักรถ', status: 'Pending' },
          ]}
          columns={[
            { key: 'recall_no', label: 'เลขที่ใบเรียกเก็บ' },
            { key: 'recall_date', label: 'วันที่' },
            { key: 'from_warehouse', label: 'คลังต้นทาง' },
            { key: 'status', label: 'สถานะ' },
          ]}
          onSelect={r => {
            setFormData(p => ({ ...p, recall_no: r.recall_no, from_warehouse_id: 1 }));
            setModal('recall', false);
            const recallVehicles: TransferBranchVehicle[] = [
              { id: 901, from_warehouse_id: 1, brand: 'Honda', model_desc: 'PCX 160cc (Recall)', color: 'White', type_code: 'Standard', engine_size: '156.9', chassis_no: 'RECALL-PCX-001', condition: 'รถใหม่', transfer_status: 'N' },
              { id: 902, from_warehouse_id: 1, brand: 'Yamaha', model_desc: 'NMAX 155 (Recall)', color: 'Grey', type_code: 'Connected', engine_size: '155.0', chassis_no: 'RECALL-NMAX-002', condition: 'มือสอง', transfer_status: 'N' },
            ];
            setVehicles(prev => [...prev, ...recallVehicles]);
            setActiveTab('vehicles');
          }}
          onClose={() => setModal('recall', false)}
        />
        <LookupModal open={modals.fromBranch} title="เลือกสาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, from_branch_id: b.id, from_warehouse_id: 0 })); setModal('fromBranch', false); }} onClose={() => setModal('fromBranch', false)} />
        <LookupModal open={modals.fromWarehouse} title="เลือกคลังต้นทาง" data={fromWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, from_warehouse_id: w.id })); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
        <LookupModal open={modals.toBranch} title="เลือกสาขาปลายทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, to_branch_id: b.id, to_warehouse_id: 0 })); setModal('toBranch', false); }} onClose={() => setModal('toBranch', false)} />
        <LookupModal open={modals.toWarehouse} title="เลือกคลังปลายทาง" data={toWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, to_warehouse_id: w.id })); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
        <LookupModal open={modals.staff} title="เลือกพนักงานส่งโอน" data={[{ id: 1, emp_code: 'ES001', name: 'นายสมชาย ใจดี' }, { id: 2, emp_code: 'ES002', name: 'นางสาวแก้ว ตาหวาน' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, transfer_staff_id: s.emp_code })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
        <LookupModal open={modals.receiver} title="เลือกพนักงานรับโอน (ปลายทาง)" data={[{ id: 1, emp_code: 'ER001', name: 'นายมานะ ขยันงาน' }, { id: 2, emp_code: 'ER002', name: 'นางสาวมณี รักเรียน' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, receiver_staff_id: s.emp_code })); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
        <LookupModal open={modals.approver} title="เลือกผู้อนุมัติการโอน" data={[{ id: 1, emp_code: 'APP001', name: 'ผู้จัดการ ประหยัด' }, { id: 2, emp_code: 'APP002', name: 'หัวหน้า สมพร' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, approver_id: s.emp_code })); setModal('approver', false); }} onClose={() => setModal('approver', false)} />
      </div>
    );
  }

  // ========== Dashboard ==========
  return (
    <div className="space-y-6 p-8">
      {/* 🧾 Dashboard Header Container - McLaren Style */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
              <TbArrowsTransferDown size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">การจัดการโอนย้ายรถออกจากสาขา</h1>
              <p className="mt-0.5 text-sm font-medium text-gray-400">Inventory Management / Stock Transfer Dashboard</p>
            </div>
          </div>

          <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {/* Card 1: สร้างใบโอนใหม่ */}
            <button
              onClick={() => handleNew(true)}
              className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                  <FaPlus size={18} />
                </div>
                <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">สร้างใบโอนใหม่</p>
              </div>
              <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เปิดเอกสารบันทึกการโอนย้ายรถข้ามไปสาขาอื่น</p>
            </button>

            {/* Card 2: โอนย้ายคลัง */}
            <button
              onClick={() => navigate('/stock/transfer/warehouse')}
              className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                  <TbBuildingWarehouse size={20} />
                </div>
                <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">โอนย้ายคลัง</p>
              </div>
              <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">โอนย้ายรถระหว่างคลังภายในสาขาเดียวกัน</p>
            </button>

            {/* Card 3: รับรถโอนย้าย */}
            <button
              onClick={() => navigate('/stock/transfer/receiving')}
              className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                  <TbPackageImport size={20} />
                </div>
                <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">รับรถโอนย้าย</p>
              </div>
              <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">บันทึกรับรถที่โอนย้ายมาจากสาขาอื่นเข้าคลัง</p>
            </button>

            {/* Card 4: อนุมัติโอนย้าย */}
            <button
              onClick={() => navigate('/stock/transfer/approval')}
              className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                  <TbShieldCheck size={20} />
                </div>
                <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">อนุมัติโอนย้าย</p>
              </div>
              <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ตรวจสอบและอนุมัติเอกสารโอนย้ายทั้งหมด</p>
            </button>
          </div>
        </div>
      </section>

      {/* Summary Row - Standard V4 Badge Style */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: 'โอนย้ายทั้งหมด', value: filteredItems.length, unit: 'รายการ', color: 'orange', bg: 'bg-orange-50' },
          { label: 'โอนสำเร็จแล้ว', value: filteredItems.filter(i => i.status === 'completed').length, unit: 'รายการ', color: 'emerald', bg: 'bg-emerald-50' },
          { label: 'รอดำเนินการ', value: filteredItems.filter(i => i.status !== 'completed').length, unit: 'รายการ', color: 'amber', bg: 'bg-amber-50' },
          { label: 'จำนวนรถรวม', value: filteredItems.reduce((acc, i) => acc + (i.vehicles?.length || 0), 0), unit: 'คัน', color: 'gray', bg: 'bg-gray-50' },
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

      {/* Main Table Container */}
      <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="bg-gray-950 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
              <TbFileDescription size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">รายการประวัติการโอนย้าย (Transfer Logs)</h3>
              <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">ประวัติการโอนย้ายรถและเอกสารอ้างอิงทั้งหมดในระบบ</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่โอน, สาขา..." />
             <div className="px-5 py-2.5 bg-orange-500/10 rounded-full border border-orange-500/20 text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em]">Sync Live</div>
          </div>
        </div>
        <div className="p-8 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                  <th className="px-6 py-4">เลขที่ใบโอนย้าย</th>
                  <th className="px-4 py-4 text-center">วันที่บันทึก</th>
                  <th className="px-4 py-4">คลังสินค้าต้นทาง</th>
                  <th className="px-4 py-4">คลังสินค้าปลายทาง</th>
                  <th className="px-4 py-4 text-center">จำนวนรถ</th>
                  <th className="px-6 py-4 text-center">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredItems.length === 0 ? (
                  <tr><td colSpan={6} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">ไม่พบข้อมูลประวัติการโอนย้ายในระบบ</td></tr>
                ) : paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/30 transition-all group cursor-pointer border-b border-gray-50 last:border-0" onClick={() => { setFormData(item); setVehicles(item.vehicles || []); setViewMode('form'); }}>
                    <td className="px-6 py-6 font-bold text-orange-600 font-mono tracking-tight text-[15px]">{item.transfer_no}</td>
                    <td className="px-4 py-6 text-center font-bold text-gray-500 tabular-nums">{item.transfer_date}</td>
                    <td className="px-4 py-6">
                      <div className="flex flex-col">
                        <span className="text-[14px] font-bold text-gray-800">{item.from_branch_name}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.from_warehouse_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-6">
                      <div className="flex flex-col">
                        <span className="text-[14px] font-bold text-gray-800">{item.to_branch_name}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.to_warehouse_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-6 text-center">
                       <span className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[12px] font-bold border border-gray-200 shadow-sm">{item.vehicles?.length || 0} คัน</span>
                    </td>
                    <td className="px-6 py-6 text-center">
                      <span className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest border shadow-sm ${item.status === 'completed' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>
                        {item.status === 'completed' ? 'โอนสำเร็จ' : 'ยกเลิก'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredItems.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
          />
        </div>
      </section>
      <ScrollToTop />
    </div>
  );
};

export default StockTransferPage;
