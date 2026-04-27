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
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [modals, setModals] = useState({ fromBranch: false, fromWarehouse: false, toBranch: false, toWarehouse: false, staff: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  // --- 💡 Handle selection logic ---
  const toggleSelectVehicle = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const addToSelected = () => {
    const toAdd = activeSourceVehicles.filter(v => selectedIds.includes(v.id));
    setVehicles(prev => [...prev, ...toAdd]);
    setActiveSourceVehicles(prev => prev.filter(v => !selectedIds.includes(v.id)));
    setSelectedIds([]);
  };

  const removeFromSelected = (id: number) => {
    const item = vehicles.find(v => v.id === id);
    if (!item) return;
    setVehicles(prev => prev.filter(v => v.id !== id));
    setActiveSourceVehicles(prev => [...prev, item]);
  };

  // --- 🪄 Mock Stock Data Injection ---
  useEffect(() => {
    if (formData.from_warehouse_id > 0) {
      const mocks: TransferBranchVehicle[] = [
        { id: 101, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'PCX 160cc', color: 'White', type_code: 'Standard', engine_size: '160', chassis_no: 'MLH-PCX64-000123', condition: 'รถใหม่', transfer_status: 'N' },
        { id: 102, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'Wave 125i', color: 'Blue/Black', type_code: 'Spoke', engine_size: '125', chassis_no: 'MLH-WVE65-000456', condition: 'รถใหม่', transfer_status: 'N' },
        { id: 103, from_warehouse_id: formData.from_warehouse_id, brand: 'Yamaha', model_desc: 'NMAX 155', color: 'Grey', type_code: 'Connected', engine_size: '155', chassis_no: 'MLY-NM67-000789', condition: 'มือสอง', transfer_status: 'N' },
        { id: 104, from_warehouse_id: formData.from_warehouse_id, brand: 'Honda', model_desc: 'Forza 350', color: 'Black/Red', type_code: 'Roadster', engine_size: '350', chassis_no: 'MLH-FZ66-000999', condition: 'รถใหม่', transfer_status: 'N' },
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

  const [savedItems] = useState<any[]>([]);
  const filteredItems = useMemo(() => savedItems.filter((i: any) =>
    (i.transfer_no || '').toLowerCase().includes(searchTerm.toLowerCase())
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
      <div className="animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col h-full bg-white">
          {/* Header */}
          <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
            <div className="flex-1 flex items-center gap-3">
              <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
                <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
                <PageHeader icon={TbArrowsTransferDown} title="บันทึกการโอนย้ายรถออกจากสาขา" breadcrumbs={[{ label: 'Transfer' }, { label: 'Between Branch', active: true }]} />
              </div>
              <button type="button" onClick={handleNew} className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-bold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
                <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-black text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
              </button>
              <button 
                type="button" 
                onClick={() => setViewMode('dashboard')}
                className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl bg-white hover:bg-indigo-50 text-[13px] font-bold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm"
              >
                <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-bold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
              </button>
            </div>
            <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbUserCircle size={18} /></div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                  <span className="text-[12px] font-black text-gray-700">{formData.transfer_staff_id || '-'}</span>
                </div>
              </div>
              <div className="w-px h-6 bg-gray-200" />
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbCalendarSearch size={18} /></div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่โอน</span>
                  <span className="text-[12px] font-black text-gray-700">{formData.transfer_date}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleSubmit} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึก</button>
              <button onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-500 transition-all active:scale-95 shadow-sm">ออก</button>
            </div>
          </div>

          {/* Tabs */}
          <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
            <button onClick={() => setActiveTab('header')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'header' ? 'border-accent-500 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
              <TbArrowsTransferDown size={16} /> ข้อมูลการโอนย้าย
            </button>
            <button onClick={() => setActiveTab('vehicles')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'vehicles' ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
              <TbFileDescription size={16} /> เลือกรถที่จะโอน
              {vehicles.length > 0 && <span className="bg-emerald-500 text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center ml-2">{vehicles.length}</span>}
            </button>
            <div className="flex-1" />
            <div className="flex items-center pr-4">
              <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-[10px] font-bold text-amber-600 uppercase tracking-widest shadow-sm">
                {editingId ? `Edit / ${formData.transfer_no}` : 'New Transaction'}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-h-0 bg-transparent p-8">
            {activeTab === 'header' ? (
              <div className="animate-in fade-in duration-300">
                <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
                  <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6">
                    <div className="p-3 bg-accent-50 text-accent-600 rounded-2xl border border-accent-100 shadow-sm transition-transform group-hover/container:scale-110">
                      <TbTruckDelivery size={28} />
                    </div>
                    <div>
                      <h4 className="text-2xl font-black text-gray-800 tracking-tight">บันทึกการโอนย้ายรถออกจากสาขา</h4>
                      <p className="text-xs font-bold text-gray-600 mt-1">กรอกรายละเอียดเอกสารโอนย้ายรถข้ามสาขาและข้อมูลผู้ขนส่งให้ครบถ้วน</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6">
                    <div className="space-y-6">
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขที่โอนย้าย <span className="text-red-500">*</span></label><div className="flex-1 bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-xl text-sm font-black text-gray-400">{formData.transfer_no}</div></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>วันที่โอนย้าย <span className="text-red-500">*</span></label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>โอนจากสาขา <span className="text-red-500">*</span></label>
                        <div className="flex-1 flex gap-1.5">
                          <input readOnly value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('fromBranch', true)} />
                          <button onClick={() => setModal('fromBranch', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>คลัง (สาขาโอน)</label>
                        <div className="flex-1 flex gap-1.5">
                          <input readOnly value={fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('fromWarehouse', true)} />
                          <button onClick={() => setModal('fromWarehouse', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>อ้างอิงใบเรียกเก็บ</label><input value={formData.recall_no} onChange={e => setFormData(p => ({ ...p, recall_no: e.target.value }))} className={classicInput} /></div>
                    </div>
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>โอนไปสาขา <span className="text-red-500">*</span></label>
                        <div className="flex-1 flex gap-1.5">
                          <input readOnly value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('toBranch', true)} />
                          <button onClick={() => setModal('toBranch', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>คลัง (สาขารับ)</label>
                        <div className="flex-1 flex gap-1.5">
                          <input readOnly value={toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('toWarehouse', true)} />
                          <button onClick={() => setModal('toWarehouse', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>พนักงานที่โอน</label>
                        <div className="flex-1 flex gap-1.5">
                          <input readOnly value={formData.transfer_staff_id} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('staff', true)} />
                          <button onClick={() => setModal('staff', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>ผู้อนุมัติ</label><input value={formData.approver_id} onChange={e => setFormData(p => ({ ...p, approver_id: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>ผู้ขนส่ง 1</label><input value={formData.carrier_id1} onChange={e => setFormData(p => ({ ...p, carrier_id1: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>ผู้ขนส่ง 2</label><input value={formData.carrier_id2} onChange={e => setFormData(p => ({ ...p, carrier_id2: e.target.value }))} className={classicInput} /></div>
                    </div>
                  </div>
                  <div className="mt-8 pt-6 border-t border-gray-50">
                    <div className="flex items-start gap-4"><label className={`${sideLabel} pt-2.5`}>หมายเหตุ</label><textarea value={formData.remark} onChange={e => setFormData(p => ({ ...p, remark: e.target.value }))} rows={3} className={`${classicInput} resize-none`} /></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 overflow-hidden flex flex-col h-full">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-11 gap-4 p-2 min-h-0">
                  
                  {/* Left Side: Available in Source Warehouse */}
                  <div className="md:col-span-5 flex flex-col min-h-0 bg-white rounded-3xl border border-gray-100 overflow-hidden group/left">
                    <div className="bg-[#0D7A74] px-6 py-4 flex items-center justify-between">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white"><TbBuildingWarehouse size={18} /></div>
                         <h3 className="text-white font-black text-[12px] tracking-widest uppercase">คงเหลือในคลังต้นทาง</h3>
                       </div>
                       <span className="text-[10px] bg-white/10 text-white px-3 py-1 rounded-full font-black">STOCK: {activeSourceVehicles.length}</span>
                    </div>
                    <div className="flex-1 overflow-auto">
                       <table className="w-full text-left border-collapse text-sm">
                         <thead className="sticky top-0 z-10 bg-gray-50/95 backdrop-blur-sm border-b border-gray-100">
                           <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                             <th className="px-5 py-4 w-12 text-center">#</th>
                             <th className="px-5 py-4">เลขตัวถัง</th>
                             <th className="px-5 py-4">ยี่ห้อ / รุ่น / แบบ</th>
                           </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                           {activeSourceVehicles.length === 0 ? (
                             <tr><td colSpan={3} className="px-6 py-20 text-center text-gray-300 font-bold">ไม่พบรถในคลังนี้</td></tr>
                           ) : activeSourceVehicles.map((v, i) => (
                             <tr 
                               key={v.id} 
                               onClick={() => toggleSelectVehicle(v.id)}
                               className={`group cursor-pointer hover:bg-emerald-50/50 transition-all ${selectedIds.includes(v.id) ? 'bg-emerald-50' : ''}`}
                             >
                               <td className="px-5 py-3.5 text-center">
                                 <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${selectedIds.includes(v.id) ? 'bg-emerald-500 border-emerald-500 scale-110 shadow-lg shadow-emerald-200' : 'border-gray-200 bg-white group-hover:border-emerald-300'}`}>
                                   {selectedIds.includes(v.id) && <div className="w-1.5 h-1.5 bg-white rounded-full animate-in zoom-in" />}
                                 </div>
                               </td>
                               <td className="px-5 py-3.5 font-mono font-black text-[13px] text-gray-800 tracking-tight">{v.chassis_no}</td>
                               <td className="px-5 py-3.5">
                                 <div className="flex flex-col gap-0.5">
                                   <span className="font-bold text-gray-700 text-[12px]">{v.brand} {v.model_desc}</span>
                                   <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">{v.type_code || '-'}</span>
                                 </div>
                               </td>
                             </tr>
                           ))}
                         </tbody>
                       </table>
                    </div>
                    <div className="bg-gray-50/80 px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">รวมคงเหลือ</span>
                       <span className="text-sm font-black text-gray-800 leading-none">{activeSourceVehicles.length} คัน</span>
                    </div>
                  </div>

                  {/* Middle Buttons */}
                  <div className="md:col-span-1 flex md:flex-col items-center justify-center gap-4">
                     <button 
                       onClick={addToSelected}
                       disabled={selectedIds.length === 0}
                       className="w-12 h-12 rounded-2xl bg-white border-2 border-gray-100 flex items-center justify-center text-gray-400 hover:border-emerald-500 hover:text-emerald-500 hover:bg-emerald-50 disabled:opacity-30 disabled:hover:border-gray-100 disabled:hover:bg-white transition-all active:scale-90 shadow-sm"
                     >
                       <TbArrowsTransferDown className="rotate-[270deg] md:rotate-0" size={24} />
                     </button>
                  </div>

                  {/* Right Side: Selected for Transfer */}
                  <div className="md:col-span-5 flex flex-col min-h-0 bg-white rounded-3xl border border-gray-100 overflow-hidden group/right">
                    <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white"><TbArrowsTransferDown size={18} /></div>
                         <h3 className="text-white font-black text-[12px] tracking-widest uppercase">รายการรถที่เลือกโอน</h3>
                       </div>
                       <span className="text-[10px] bg-white/10 text-white px-3 py-1 rounded-full font-black">SELECTED: {vehicles.length}</span>
                    </div>
                    <div className="flex-1 overflow-auto">
                       <table className="w-full text-left border-collapse text-sm">
                         <thead className="sticky top-0 z-10 bg-gray-50/95 backdrop-blur-sm border-b border-gray-100">
                           <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                             <th className="px-5 py-4 w-12 text-center">No.</th>
                             <th className="px-5 py-4">เลขตัวถัง</th>
                             <th className="px-5 py-4">รุ่น / สี</th>
                             <th className="px-5 py-4 w-12"></th>
                           </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-50">
                           {vehicles.length === 0 ? (
                             <tr><td colSpan={4} className="px-6 py-20 text-center text-gray-300 font-bold">ยังไม่ได้เลือกรถเพื่อโอนย้าย</td></tr>
                           ) : vehicles.map((v, i) => (
                             <tr key={v.id} className="hover:bg-indigo-50/50 transition-all">
                               <td className="px-5 py-3.5 text-center text-xs font-black text-indigo-300">{(i + 1).toString().padStart(2, '0')}</td>
                               <td className="px-5 py-3.5 font-mono font-black text-[13px] text-gray-800 tracking-tight">{v.chassis_no}</td>
                               <td className="px-5 py-3.5">
                                 <div className="flex flex-col gap-0.5">
                                   <span className="font-bold text-gray-700 text-[12px]">{v.model_desc}</span>
                                   <div className="flex items-center gap-2">
                                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{v.color}</span>
                                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${v.condition === 'รถใหม่' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{v.condition}</span>
                                   </div>
                                 </div>
                               </td>
                               <td className="px-5 py-3.5">
                                 <button 
                                   onClick={() => removeFromSelected(v.id)}
                                   className="p-2 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all active:scale-90"
                                 >
                                   <FaArrowLeft className="rotate-90 md:rotate-180" size={14} />
                                 </button>
                               </td>
                             </tr>
                           ))}
                         </tbody>
                       </table>
                    </div>
                    <div className="bg-gray-50/80 px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                       <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">รวมที่เลือก</span>
                       <span className="text-sm font-black text-indigo-600 leading-none">{vehicles.length} คัน</span>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        </div>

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
            <button onClick={handleNew} className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600"><FaPlus size={18} /></div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">สร้างใบโอนย้ายใหม่</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">เปิดเอกสารบันทึกการโอนย้ายรถข้ามไปสาขาอื่น</p>
            </button>
            <button onClick={() => navigate('/stock/transfer/warehouse')} className="text-left rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white px-5 py-5 hover:border-blue-300 hover:shadow-md transition-all active:scale-[0.98] group">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-blue-100 text-blue-700 rounded-lg group-hover:bg-blue-500 group-hover:text-white transition-colors shadow-inner border border-blue-200 group-hover:border-blue-600"><TbBuildingWarehouse size={18} /></div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-blue-700 transition-colors">สร้างใบโอนคลังใหม่</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">โอนย้ายรถระหว่างคลังภายในสาขาเดียวกัน</p>
            </button>
            <button onClick={() => navigate('/stock/transfer/receiving')} className="text-left rounded-xl border border-purple-100 bg-gradient-to-br from-purple-50 to-white px-5 py-5 hover:border-purple-300 hover:shadow-md transition-all active:scale-[0.98] group">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-lg group-hover:bg-purple-500 group-hover:text-white transition-colors shadow-inner border border-purple-200 group-hover:border-purple-600"><TbPackageImport size={18} /></div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-purple-700 transition-colors">บันทึกรับโอนย้ายเริ่มใหม่</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">บันทึกรับรถที่โอนย้ายมาจากสาขาอื่นเข้าคลัง</p>
            </button>
            <button onClick={() => navigate('/stock/transfer/approval')} className="text-left rounded-xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white px-5 py-5 hover:border-amber-300 hover:shadow-md transition-all active:scale-[0.98] group">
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
              <tr><th className="px-6 py-4">เลขที่โอน</th><th className="px-6 py-4">วันที่</th><th className="px-6 py-4">จากสาขา</th><th className="px-6 py-4">ไปสาขา</th><th className="px-6 py-4 text-center">จำนวนรถ</th><th className="px-6 py-4 text-center">สถานะ</th></tr>
            </thead>
            <tbody>
              {filteredItems.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-bold">ยังไม่มีข้อมูลการโอนย้าย</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default StockTransferPage;
