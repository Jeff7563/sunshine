import { useState, useMemo, useEffect } from 'react';
import { FaFloppyDisk, FaArrowLeft, FaPlus, FaBoxOpen } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription, TbUserCircle, TbCalendarSearch, TbTruckDelivery, TbBuildingWarehouse, TbPackageImport, TbShieldCheck } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, PageHeader, SearchBar } from '../../components';
import type { TransferBranchFormData, TransferBranchVehicle } from '../types';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferBranchFormData = {
  transfer_date: today, transfer_no: '', recall_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_branch_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', approver_id: '', approved_date: '',
  carrier_id1: '', carrier_id2: '', remark: '',
};

const StockTransferPage = () => {
  const navigate = useNavigate();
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

  const filteredSourceVehicles = useMemo(() => {
    return activeSourceVehicles.filter(v =>
      v.chassis_no.toLowerCase().includes(stockSearchTerm.toLowerCase()) ||
      v.brand.toLowerCase().includes(stockSearchTerm.toLowerCase()) ||
      v.model_desc.toLowerCase().includes(stockSearchTerm.toLowerCase())
    );
  }, [activeSourceVehicles, stockSearchTerm]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [modals, setModals] = useState({ fromBranch: false, fromWarehouse: false, toBranch: false, toWarehouse: false, staff: false, recall: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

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
      void Swal.fire({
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

  const handleNew = () => {
    setFormData({ ...emptyForm, transfer_no: `TRB-${today.replace(/-/g, '').slice(2)}-001` });
    setVehicles([]);
    setEditingId(null);
    setActiveTab('header');
    setViewMode('form');
  };

  const handleSubmit = () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.to_branch_id) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกข้อมูลให้ครบ', confirmButtonColor: '#10b981' });
      return;
    }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', timer: 1500, showConfirmButton: false });
    setViewMode('dashboard');
  };

  const sideLabel = "w-40 text-right text-sm font-bold text-gray-900 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all shadow-sm";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-200 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  if (viewMode === 'form') {
    return (
      <div className="animate-in slide-in-from-bottom-4 duration-500 h-full flex flex-col bg-white">
        {/* Header Section */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
          <div className="flex-1 flex items-center gap-3">
            <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
            <PageHeader icon={TbArrowsTransferDown} title="บันทึกการโอนย้ายรถออกจากสาขา" breadcrumbs={[{ label: 'Transfer' }, { label: 'Between Branch', active: true }]} />
            <button type="button" onClick={handleNew} className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-bold text-blue-700 flex items-center gap-2 transition-all active:scale-95 ml-4 shadow-sm">
              <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-black text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
            </button>
            <button type="button" onClick={() => setModal('recall', true)} className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl bg-white hover:bg-indigo-50 text-[13px] font-bold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 border-dashed shadow-sm">
              <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-bold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleSubmit} className="px-10 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 shadow-md border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึกใบโอนย้าย</button>
            <button onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white text-[13px] font-black transition-all active:scale-95 border border-rose-100">ออก</button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
          <button onClick={() => setActiveTab('header')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl whitespace-nowrap ${activeTab === 'header' ? 'border-indigo-500 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
            <TbArrowsTransferDown size={16} /> ข้อมูลการโอนย้าย
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl whitespace-nowrap ${activeTab === 'vehicles' ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
            <TbFileDescription size={16} /> เลือกรถที่จะโอน
            {vehicles.length > 0 && <span className="bg-emerald-500 text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center ml-2">{vehicles.length}</span>}
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 min-h-0 overflow-auto bg-gray-50/30 p-6">
          {activeTab === 'header' ? (
            <div className="animate-in fade-in duration-500 max-w-full space-y-4">
              {/* 🏆 Metadata Header Section (ผู้บันทึก / วันที่บันทึก) */}
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-10">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">ผู้บันทึก:</span>
                    <span className="text-sm font-black text-gray-800 bg-gray-50 px-4 py-1.5 rounded-xl border border-gray-100 tracking-tight">Admin / System</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">วันที่บันทึก:</span>
                    <span className="text-sm font-black text-gray-800 bg-gray-50 px-4 py-1.5 rounded-xl border border-gray-100 tracking-tight">{today}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-6 py-1.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 italic font-bold text-xs uppercase tracking-tighter shadow-inner">
                  Pending Verification
                </div>
              </div>

              <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/20">
                <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-50">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shadow-sm"><TbTruckDelivery size={32} /></div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 tracking-tight">รายละเอียดใบโอนย้ายรถ</h2>
                    <p className="text-xs font-bold text-gray-500 mt-1 uppercase tracking-widest leading-none">Vehicle Transfer Entry Header</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-12 gap-y-10">
                  {/* SECTION 1: DOCUMENT INFO */}
                  <div className="space-y-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-bold text-gray-700 ml-1">เลขที่โอนย้าย <span className="text-rose-500">*</span></label>
                      <div className="bg-gray-50 border border-gray-200 px-4 py-3 rounded-2xl text-[14px] font-bold text-gray-400 shadow-inner tracking-tight">{formData.transfer_no}</div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-bold text-gray-700 ml-1">วันที่โอนย้าย <span className="text-rose-500">*</span></label>
                      <input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-bold text-gray-700 ml-1">อ้างอิงใบเรียกเก็บ (Recall)</label>
                      <div className="flex gap-1.5">
                        <input value={formData.recall_no} onChange={e => setFormData(p => ({ ...p, recall_no: e.target.value }))} className={`${classicInput} font-mono`} placeholder="ถ้ามี..." />
                        <button onClick={() => setModal('recall', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: SOURCE LOGISTICS */}
                  <div className="space-y-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-bold text-gray-700 ml-1">โอนจากสาขา <span className="text-rose-500">*</span></label>
                      <div className="flex gap-1.5">
                        <input readOnly value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('fromBranch', true)} placeholder="คลิกเพื่อเลือกสาขา..." />
                        <button onClick={() => setModal('fromBranch', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-bold text-gray-700 ml-1">คลังที่ส่งออก (สาขาโอน)</label>
                      <div className="flex gap-1.5">
                        <input readOnly value={fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('fromWarehouse', true)} placeholder="คลิกเพื่อเลือกคลัง..." />
                        <button onClick={() => setModal('fromWarehouse', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 pt-2">
                       <label className="text-[13px] font-bold text-gray-700 ml-1">พนักงานโอน/ผู้นำส่ง</label>
                       <input value={formData.transfer_staff_id} onChange={e => setFormData(p => ({ ...p, transfer_staff_id: e.target.value }))} className={classicInput} placeholder="ชื่อพนักงานที่โอน..." />
                    </div>
                  </div>

                  {/* SECTION 3: DESTINATION & STAFF */}
                  <div className="space-y-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-bold text-gray-700 ml-1">โอนไปสาขา <span className="text-rose-500">*</span></label>
                      <div className="flex gap-1.5">
                        <input readOnly value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('toBranch', true)} placeholder="คลิกเพื่อเลือกสาขาปลายทาง..." />
                        <button onClick={() => setModal('toBranch', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-[13px] font-bold text-gray-700 ml-1">คลังที่รับรถ (สาขารับ)</label>
                      <div className="flex gap-1.5">
                        <input readOnly value={toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('toWarehouse', true)} placeholder="คลิกเพื่อเลือกคลังปลายทาง..." />
                        <button onClick={() => setModal('toWarehouse', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-[11px] font-black text-indigo-900 uppercase tracking-widest opacity-60">รหัสคนขับรถ (Carrier)</label>
                        <input value={formData.carrier_id1} onChange={e => setFormData(p => ({ ...p, carrier_id1: e.target.value }))} className={`${classicInput} bg-indigo-50/20 border-indigo-100 focus:border-indigo-400`} placeholder="รหัสคนขับ..." />
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[11px] font-black text-emerald-900 uppercase tracking-widest opacity-60">ผู้อนุมัติโอน</label>
                        <input value={formData.approver_id} onChange={e => setFormData(p => ({ ...p, approver_id: e.target.value }))} className={`${classicInput} bg-emerald-50/20 border-emerald-100 focus:border-emerald-400`} placeholder="ระบุผู้อนุมัติ..." />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col gap-3">
                  <label className="text-[13px] font-bold text-gray-700 ml-1 uppercase tracking-widest">04 หมายเหตุเพิ่มเติม (Remarks)</label>
                  <textarea value={formData.remark} onChange={e => setFormData(p => ({ ...p, remark: e.target.value }))} placeholder="ระบุหมายเหตุการโอนย้าย หรือรายละเอียดอื่นๆ (ถ้ามี)..." rows={2} className="w-full px-5 py-4 rounded-3xl border border-gray-200 text-sm font-bold text-gray-900 focus:border-indigo-500 transition-all resize-none bg-gray-50/50 outline-none shadow-inner" />
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in duration-500 h-full flex flex-col gap-4 overflow-hidden">

              {/* TOP: Source Inventory */}
              <div className="flex-1 flex flex-col min-h-0 bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm group/top shrink-0">
                <div className="bg-[#0D7A74] px-6 py-4 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3 text-white">
                    <TbBuildingWarehouse size={20} />
                    <h4 className="font-bold text-[13px] tracking-widest uppercase">รถคงเหลือในคลังต้นทาง (STOCK: {activeSourceVehicles.length})</h4>
                  </div>
                  <span className="text-[10px] font-bold bg-white/10 text-white px-4 py-1.5 rounded-lg border border-white/20 uppercase tracking-widest leading-none">SOURCE VIEW</span>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left text-sm border-collapse min-w-[1300px]">
                    <thead className="sticky top-0 z-20 bg-gray-50/98 backdrop-blur-sm border-b border-gray-100">
                      <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <th className="px-6 py-4 w-16 text-center">
                          <button onClick={() => toggleSelectAll('source')} className={`w-5 h-5 mx-auto rounded border-2 flex items-center justify-center transition-all ${selectedIds.length > 0 && selectedIds.length === activeSourceVehicles.length ? 'bg-teal-600 border-teal-600' : 'border-gray-300 hover:border-teal-500 bg-white'}`}>
                            {selectedIds.length > 0 && selectedIds.length === activeSourceVehicles.length && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            {selectedIds.length > 0 && selectedIds.length < activeSourceVehicles.length && <div className="w-2.5 h-0.5 bg-teal-500" />}
                          </button>
                        </th>
                        <th className="px-5 py-4">ย้ายจากคลัง</th>
                        <th className="px-5 py-4">ยี่ห้อ</th>
                        <th className="px-5 py-4">รุ่น / รายละเอียด</th>
                        <th className="px-5 py-4">สีรถ</th>
                        <th className="px-5 py-4">แบบ (TH)</th>
                        <th className="px-5 py-4 text-center">ขนาดเครื่อง</th>
                        <th className="px-5 py-4">เลขตัวถัง (VIN)</th>
                        <th className="px-5 py-4 text-center">ประเภทสินค้า</th>
                        <th className="px-5 py-4 text-center">สถานะโอน</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {activeSourceVehicles.length === 0 ? (
                        <tr><td colSpan={10} className="px-6 py-20 text-center text-gray-300 font-bold italic">ไม่พบข้อมูลรถในคลังต้นทาง</td></tr>
                      ) : activeSourceVehicles.map((v) => (
                        <tr key={v.id} onClick={() => toggleSelectVehicle(v.id, 'source')} className={`group cursor-pointer hover:bg-emerald-50/50 transition-all ${selectedIds.includes(v.id) ? 'bg-emerald-50' : ''}`}>
                          <td className="px-6 py-3 text-center">
                            <div className={`w-5 h-5 mx-auto rounded border-2 flex items-center justify-center transition-all ${selectedIds.includes(v.id) ? 'bg-emerald-500 border-emerald-500 scale-110 shadow-sm' : 'border-gray-200 bg-white group-hover:border-emerald-300'}`}>
                              {selectedIds.includes(v.id) && <div className="w-1.5 h-1.5 bg-white rounded-full animate-in zoom-in" />}
                            </div>
                          </td>
                          <td className="px-5 py-3 text-[11px] font-bold text-gray-500">
                            {warehouses.find(w => w.id === v.from_warehouse_id)?.warehouse_name ?? `ID: ${v.from_warehouse_id}`}
                          </td>
                          <td className="px-5 py-3 font-black text-gray-700 uppercase tracking-tighter">{v.brand}</td>
                          <td className="px-5 py-3 font-bold text-gray-600">{v.model_desc}</td>
                          <td className="px-5 py-3 text-gray-500 font-bold">{v.color}</td>
                          <td className="px-5 py-3 text-[10px] font-black text-gray-400">{v.type_code || '-'}</td>
                          <td className="px-5 py-3 text-center font-black text-gray-400">{v.engine_size}</td>
                          <td className="px-5 py-3 font-mono font-black text-gray-800 text-[13px] tracking-tight">{v.chassis_no}</td>
                          <td className="px-5 py-3 text-center">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black ${v.condition === 'รถใหม่' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{v.condition}</span>
                          </td>
                          <td className="px-5 py-3 text-center text-[9px] font-black text-gray-400 tracking-tighter">Y=โอนย้ายรอรับเข้า</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* MIDDLE: Balanced Iconic Controls */}
              <div className="flex items-center justify-center gap-6 py-4 shrink-0">
                <button
                  onClick={addToSelected}
                  disabled={selectedIds.length === 0}
                  title="ย้ายลงรายการโอน"
                  className="flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-30 transition-all active:scale-90 shadow-lg shadow-emerald-500/20"
                >
                  <FaArrowLeft className="-rotate-90" size={20} />
                </button>

                <button
                  onClick={moveBackSelected}
                  disabled={selectedIdsRight.length === 0}
                  title="ดึงคืนคลังต้นทาง"
                  className="flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-500 text-white hover:bg-rose-600 disabled:opacity-30 transition-all active:scale-90 shadow-lg shadow-rose-500/20"
                >
                  <FaArrowLeft className="rotate-90" size={20} />
                </button>
              </div>

              {/* BOTTOM: Selected for Transfer */}
              <div className="flex-1 flex flex-col min-h-0 bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm group/bottom shrink-0 mb-4">
                <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3 text-white">
                    <TbArrowsTransferDown size={20} />
                    <h4 className="font-black text-[13px] tracking-widest uppercase">รายการที่เลือกโอน (TOTAL: {vehicles.length} คัน)</h4>
                  </div>
                  <span className="text-[10px] font-black bg-white/10 text-white px-4 py-1.5 rounded-lg border border-white/20 uppercase tracking-widest leading-none">SELECTED VIEW</span>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left text-sm border-collapse min-w-[1300px]">
                    <thead className="sticky top-0 z-20 bg-gray-50/98 backdrop-blur-sm border-b border-gray-100">
                      <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        <th className="px-6 py-4 w-16 text-center">
                          <button onClick={() => toggleSelectAll('selected')} className={`w-5 h-5 mx-auto rounded border-2 flex items-center justify-center transition-all ${selectedIdsRight.length > 0 && selectedIdsRight.length === vehicles.length ? 'bg-indigo-500 border-indigo-500' : 'border-gray-300 hover:border-indigo-500 bg-white'}`}>
                            {selectedIdsRight.length > 0 && selectedIdsRight.length === vehicles.length && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            {selectedIdsRight.length > 0 && selectedIdsRight.length < vehicles.length && <div className="w-2.5 h-0.5 bg-indigo-500" />}
                          </button>
                        </th>
                        <th className="px-5 py-4">ย้ายจากคลัง</th>
                        <th className="px-5 py-4">ยี่ห้อ</th>
                        <th className="px-5 py-4">รุ่น / รายละเอียด</th>
                        <th className="px-5 py-4">สีรถ</th>
                        <th className="px-5 py-4">แบบ (TH)</th>
                        <th className="px-5 py-4 text-center">ขนาดเครื่อง</th>
                        <th className="px-5 py-4">เลขตัวถัง (VIN)</th>
                        <th className="px-5 py-4 text-center">ประเภทสินค้า</th>
                        <th className="px-5 py-4 w-16 text-center"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {vehicles.length === 0 ? (
                        <tr><td colSpan={10} className="px-6 py-20 text-center text-gray-300 font-bold italic underline decoration-gray-100 uppercase tracking-tighter">ยังไม่มีพารายการที่ได้รับการเลือกเพื่อทำการโอนย้าย</td></tr>
                      ) : vehicles.map((v) => (
                        <tr key={v.id} onClick={() => toggleSelectVehicle(v.id, 'selected')} className={`group cursor-pointer hover:bg-indigo-50/50 transition-all ${selectedIdsRight.includes(v.id) ? 'bg-indigo-50' : ''}`}>
                          <td className="px-6 py-3 text-center">
                            <div className={`w-5 h-5 mx-auto rounded border-2 flex items-center justify-center transition-all ${selectedIdsRight.includes(v.id) ? 'bg-indigo-600 border-indigo-600 scale-110 shadow-sm' : 'border-gray-200 bg-white group-hover:border-indigo-300'}`}>
                              {selectedIdsRight.includes(v.id) && <div className="w-1.5 h-1.5 bg-white rounded-full animate-in zoom-in" />}
                            </div>
                          </td>
                          <td className="px-5 py-3 text-[11px] font-bold text-indigo-500">{warehouses.find(w => w.id === v.from_warehouse_id)?.warehouse_name ?? `ID: ${v.from_warehouse_id}`}</td>
                          <td className="px-5 py-3 font-black text-gray-900 uppercase tracking-tighter">{v.brand}</td>
                          <td className="px-5 py-3 font-bold text-gray-700">{v.model_desc}</td>
                          <td className="px-5 py-3 font-bold text-gray-600">{v.color}</td>
                          <td className="px-5 py-3 text-[10px] font-black text-indigo-400">{v.type_code || '-'}</td>
                          <td className="px-5 py-3 text-center font-black text-gray-400">{v.engine_size}</td>
                          <td className="px-5 py-3 font-mono font-black text-indigo-700 text-[13px] tracking-tight">{v.chassis_no}</td>
                          <td className="px-5 py-3 text-center">
                            <span className="px-2 py-0.5 rounded text-[9px] font-black bg-indigo-50 text-indigo-500 uppercase">{v.condition}</span>
                          </td>
                          <td className="px-6 py-3 text-center">
                            <button onClick={(e) => { e.stopPropagation(); removeSingle(v.id); }} className="p-2 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all active:scale-[0.85]"><FaArrowLeft size={14} className="rotate-90" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-gray-50/80 px-8 py-3 border-t border-gray-100 flex items-center justify-between shrink-0 font-black">
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest leading-none">SELECTED ITEMS SUMMARY</span>
                  <span className="text-sm text-indigo-600 uppercase tracking-tighter leading-none">TOTAL UNITS: {vehicles.length} UNITS</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modals */}
        <LookupModal open={modals.recall} title="สอบถามใบเรียกเก็บ/โอนย้าย (Recall Inquiry)" data={[
          { id: 1, recall_no: 'RECALL-240401', recall_date: '2024-04-01', from_warehouse: 'คลังหน้าร้าน', status: 'Pending' },
          { id: 2, recall_no: 'RECALL-240415', recall_date: '2024-04-15', from_warehouse: 'คลังใหญ่', status: 'Approved' },
          { id: 3, recall_no: 'RECALL-240420', recall_date: '2024-04-20', from_warehouse: 'คลังพักรถ', status: 'Pending' },
        ]} columns={[
          { key: 'recall_no', label: 'เลขที่ใบเรียกเก็บ' },
          { key: 'recall_date', label: 'วันที่' },
          { key: 'from_warehouse', label: 'คลังต้นทาง' },
          { key: 'status', label: 'สถานะ' },
        ]} onSelect={r => {
          setFormData(p => ({ ...p, recall_no: r.recall_no, from_warehouse_id: 1 }));
          setModal('recall', false);
          const recallVehicles: TransferBranchVehicle[] = [
            { id: 901, from_warehouse_id: 1, brand: 'Honda', model_desc: 'PCX 160cc (Recall)', color: 'White', type_code: 'Standard', engine_size: '156.9', chassis_no: 'RECALL-PCX-001', condition: 'รถใหม่', transfer_status: 'N' },
            { id: 902, from_warehouse_id: 1, brand: 'Yamaha', model_desc: 'NMAX 155 (Recall)', color: 'Grey', type_code: 'Connected', engine_size: '155.0', chassis_no: 'RECALL-NMAX-002', condition: 'มือสอง', transfer_status: 'N' },
          ];
          setVehicles(prev => [...prev, ...recallVehicles]);
          setActiveTab('vehicles');
        }} onClose={() => setModal('recall', false)} />
        <LookupModal open={modals.fromBranch} title="เลือกสาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, from_branch_id: b.id, from_warehouse_id: 0 })); setModal('fromBranch', false); }} onClose={() => setModal('fromBranch', false)} />
        <LookupModal open={modals.fromWarehouse} title="เลือกคลังต้นทาง" data={fromWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, from_warehouse_id: w.id })); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
        <LookupModal open={modals.toBranch} title="เลือกสาขาปลายทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, to_branch_id: b.id, to_warehouse_id: 0 })); setModal('toBranch', false); }} onClose={() => setModal('toBranch', false)} />
        <LookupModal open={modals.toWarehouse} title="เลือกคลังปลายทาง" data={toWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, to_warehouse_id: w.id })); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
        <LookupModal open={modals.staff} title="เลือกพนักงาน" data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, transfer_staff_id: s.emp_code })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      </div>
    );
  }

  // ========== Dashboard ==========
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm"><TbArrowsTransferDown size={28} /></div>
            <div>
              <h2 className="text-2xl font-black text-gray-800 tracking-tight">บันทึกการโอนย้ายรถออกจากสาขา</h2>
              <p className="mt-1 text-sm font-medium text-gray-500">บันทึกเอกสารโอนย้ายรถข้ามสาขา</p>
            </div>
          </div>
          <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <button onClick={handleNew} className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600"><FaPlus size={18} /></div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">สร้างใบโอนย้ายใหม่</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">เปิดเอกสารบันทึกการโอนย้ายรถข้ามไปสาขาอื่น</p>
            </button>
            <button onClick={() => navigate('/stock/transfer/warehouse')} className="text-left rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white px-5 py-5 hover:border-blue-300 hover:shadow-md transition-all active:scale-[0.98] group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-blue-100 text-blue-700 rounded-lg group-hover:bg-blue-500 group-hover:text-white transition-colors shadow-inner border border-blue-200 group-hover:border-blue-600"><TbBuildingWarehouse size={18} /></div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-blue-700 transition-colors">สร้างใบโอนคลังใหม่</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">โอนย้ายรถระหว่างคลังภายในสาขาเดียวกัน</p>
            </button>
            <button onClick={() => navigate('/stock/transfer/receiving')} className="text-left rounded-xl border border-purple-100 bg-gradient-to-br from-purple-50 to-white px-5 py-5 hover:border-purple-300 hover:shadow-md transition-all active:scale-[0.98] group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-lg group-hover:bg-purple-500 group-hover:text-white transition-colors shadow-inner border border-purple-200 group-hover:border-purple-600"><TbPackageImport size={18} /></div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-purple-700 transition-colors">บันทึกรับโอนย้ายเริ่มใหม่</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">บันทึกรับรถที่โอนย้ายมาจากสาขาอื่นเข้าคลัง</p>
            </button>
            <button onClick={() => navigate('/stock/transfer/approval')} className="text-left rounded-xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white px-5 py-5 hover:border-amber-300 hover:shadow-md transition-all active:scale-[0.98] group shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-amber-100 text-amber-700 rounded-lg group-hover:bg-amber-500 group-hover:text-white transition-colors shadow-inner border border-amber-200 group-hover:border-amber-600"><TbShieldCheck size={18} /></div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-amber-700 transition-colors">เปิดเอกสารอนุมัติ</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ตรวจสอบและอนุมัติเอกสารโอนย้ายทั้งหมด</p>
            </button>
          </div>
        </div>
      </section>

      {/* Data Table */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h3 className="text-lg font-black text-gray-800">รายการโอนย้ายทั้งหมด</h3>
          <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่โอน..." />
        </div>
        <div className="rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-[11px] font-black text-gray-400 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">เลขที่โอน</th>
                <th className="px-6 py-4">วันที่</th>
                <th className="px-6 py-4">จากสาขา</th>
                <th className="px-6 py-4">ไปสาขา</th>
                <th className="px-6 py-4 text-center">จำนวนรถ</th>
                <th className="px-6 py-4 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-bold italic tracking-tighter uppercase">ไม่พบข้อมูลการโอนย้ายในระบบ</td></tr>
              ) : filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/80 transition-colors group cursor-pointer border-b border-gray-50 last:border-0" onClick={() => { setFormData(item); setVehicles(item.vehicles || []); setViewMode('form'); }}>
                  <td className="px-6 py-4 font-black text-accent-700">{item.transfer_no}</td>
                  <td className="px-6 py-4 font-bold text-gray-500">{item.transfer_date}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-[12px] font-black text-gray-700">{item.from_branch_name}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{item.from_warehouse_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-[12px] font-black text-gray-700">{item.to_branch_name}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{item.to_warehouse_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-black text-gray-400">{item.vehicles?.length || 0} คัน</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${item.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default StockTransferPage;
