import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaFloppyDisk, FaArrowLeft, FaBoxOpen, FaPlus } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { InquiryButton, LookupModal, PageHeader, ScrollToTop } from '../../components';
import type { TransferWarehouseFormData, TransferWarehouseVehicle } from '../types';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferWarehouseFormData = {
  transfer_date: today, transfer_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', remark: '',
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

const TransferWarehousePage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [formData, setFormData] = useState<TransferWarehouseFormData>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferWarehouseVehicle[]>([]);
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [modals, setModals] = useState({ branch: false, fromWarehouse: false, toWarehouse: false, staff: false });

  // Selection State
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedIdsRight, setSelectedIdsRight] = useState<number[]>([]);

  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const activeBranches = branches.filter(b => b.is_active);
  const branchWarehouses = warehouses.filter(w => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));

  // Mock available vehicles for selection
  const sourceVehicles: TransferWarehouseVehicle[] = [
    { id: 101, brand: 'Honda', model_desc: 'PCX160 ABS', color: 'White-Blue', type_code: 'Standard', engine_size: '156.9', chassis_no: 'MLH-KF12-000101', condition: 'รถใหม่' },
    { id: 102, brand: 'Honda', model_desc: 'Wave 110i', color: 'Red-Black', type_code: 'Cast-Wheel', engine_size: '109.1', chassis_no: 'MLH-JA56-000202', condition: 'รถใหม่' },
    { id: 103, brand: 'Honda', model_desc: 'Giorno+', color: 'Yellow', type_code: 'ABS', engine_size: '124.8', chassis_no: 'MLH-GK01-000303', condition: 'มือสอง' },
    { id: 104, brand: 'Honda', model_desc: 'Click 160', color: 'Black', type_code: 'Standard', engine_size: '156.9', chassis_no: 'MLH-KF20-000404', condition: 'รถใหม่' },
    { id: 105, brand: 'Yamaha', model_desc: 'Grand Filano', color: 'Green', type_code: 'Hybrid', engine_size: '125.0', chassis_no: 'YMH-B9E-000505', condition: 'มือสอง' },
  ].filter(v => !vehicles.some(selected => selected.id === v.id));

  const activeSourceVehicles = sourceVehicles;

  const toggleSelectAll = (side: 'source' | 'selected') => {
    if (side === 'source') {
      if (selectedIds.length === activeSourceVehicles.length && activeSourceVehicles.length > 0) {
        setSelectedIds([]);
      } else {
        setSelectedIds(activeSourceVehicles.map(v => v.id));
      }
    } else {
      if (selectedIdsRight.length === vehicles.length && vehicles.length > 0) {
        setSelectedIdsRight([]);
      } else {
        setSelectedIdsRight(vehicles.map(v => v.id));
      }
    }
  };

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      setFormData({ ...emptyForm, transfer_no: `TRW-${today.replace(/-/g, '').slice(2)}-001` });
      setVehicles([]);
      setSelectedIds([]);
      setSelectedIdsRight([]);
      setActiveTab('header');
    };

    if (isQuickAction) {
      reset();
      return;
    }

    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then((result) => {
      if (result.isConfirmed) reset();
    });
  };

  const toggleSelectVehicle = (id: number, side: 'source' | 'selected') => {
    if (side === 'source') {
      setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    } else {
      setSelectedIdsRight(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    }
  };

  const addToSelected = () => {
    const toAdd = sourceVehicles.filter(v => selectedIds.includes(v.id));
    setVehicles(prev => [...prev, ...toAdd]);
    setSelectedIds([]);
  };

  const moveBackSelected = () => {
    setVehicles(prev => prev.filter(v => !selectedIdsRight.includes(v.id)));
    setSelectedIdsRight([]);
  };

  const removeSingle = (id: number) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    setSelectedIdsRight(prev => prev.filter(i => i !== id));
  };

  const handleSubmit = () => {
    if (!formData.transfer_no || !formData.from_branch_id || !formData.from_warehouse_id || !formData.to_warehouse_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุคลังต้นทางและปลายทางให้เรียบร้อย');
      return;
    }
    if (vehicles.length === 0) {
      Alert.warning('ยังไม่ได้เลือกรถ', 'กรุณาเลือกรถอย่างน้อย 1 คันเพื่อทำการโอน');
      return;
    }
    Alert.toast('บันทึกโอนคลังสำเร็จ', 'success');
    navigate('/stock/transfer');
  };

  const sideLabel = "w-[130px] shrink-0 text-right text-[13.5px] font-bold text-slate-600 leading-tight";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all group-hover/field:border-indigo-300";
  const lookupBtn = "px-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-indigo-400 text-slate-400 hover:text-indigo-600 transition-all active:scale-95";

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        {/* Header */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button onClick={() => navigate('/stock/transfer')} className="p-2.5 bg-slate-50 hover:bg-slate-200 text-slate-500 rounded-xl transition-all active:scale-90 border border-slate-100"><FaArrowLeft size={16} /></button>
              <PageHeader icon={TbBuildingWarehouse} title="บันทึกการโอนย้ายสินค้าระหว่างคลัง" breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer' }, { label: 'Warehouse', active: true }]} />
            </div>

            <button type="button" onClick={() => handleNew(false)} className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
              <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
            </button>
            <InquiryButton
              title="สอบถามการโอนย้ายคลัง"
              columns={[
                { key: 'transfer_no', label: 'เลขที่โอน' },
                { key: 'transfer_date', label: 'วันที่' },
                { key: 'from_warehouse_name', label: 'คลังต้นทาง' },
              ]}
              data={[]}
              onSelect={() => {}}
              customTrigger={(onClick) => (
                <button type="button" onClick={onClick} className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
                  <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
                </button>
              )}
            />
          </div>

          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-indigo-500 transition-colors">
                <TbUserCircle size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">{formData.created_by || userName || '-'}</span>
              </div>
            </div>
            <div className="w-px h-6 bg-gray-200/50"></div>
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors">
                <TbCalendarSearch size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">{formatMetaDate(formData.created_date) || '-'}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex flex-col items-end mr-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Job No.</span>
              <span className="text-[15px] font-bold text-slate-800 tracking-tight leading-none mt-1">{formData.transfer_no || '--'}</span>
            </div>
            <div className="w-px h-6 bg-slate-200 mx-2" />
            <button onClick={handleSubmit} className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-indigo-500"><FaFloppyDisk className="w-4 h-4" /> บันทึกข้อมูล</button>
            <button onClick={() => navigate('/stock/transfer')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-bold text-rose-500 transition-all active:scale-95">ออก</button>
          </div>
        </div>

        <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
          <button onClick={() => setActiveTab('header')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'header' ? 'border-indigo-500 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}><TbBuildingWarehouse size={18} /> ข้อมูลการโอนย้าย</button>
          <button onClick={() => setActiveTab('vehicles')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'vehicles' ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' : 'border-transparent text-slate-400 hover:text-slate-600'}`}><TbFileDescription size={18} /> เลือกรถที่จะโอน {vehicles.length > 0 && <span className="bg-emerald-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center ml-2 animate-in zoom-in">{vehicles.length}</span>}</button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto bg-slate-50/30">
          {activeTab === 'header' ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 p-8">
              <div className="bg-white rounded-[40px] p-12 border border-slate-100 relative overflow-hidden group/container">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50/50 rounded-full blur-[100px] opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                <div className="flex items-center gap-4 mb-12 border-b border-slate-50 pb-8 relative z-10">
                  <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100 transition-transform group-hover/container:scale-105 duration-500"><TbBuildingWarehouse size={32} /></div>
                  <div>
                    <h4 className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกการโอนย้ายสินค้าระหว่างคลัง</h4>
                    <p className="text-[12px] font-bold text-slate-400 mt-1 uppercase tracking-[0.2em] opacity-80">Internal Warehouse Stock Movement</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-20 gap-y-8 relative z-10">
                  <div className="space-y-7">
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่โอนย้าย <span className="text-red-500">*</span></label><div className="flex-1 bg-slate-50 border border-slate-100 px-5 py-3 rounded-xl text-sm font-bold text-slate-300 italic shadow-inner">{formData.transfer_no || 'SYSTEM GENERATED'}</div></div>
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่โอนย้าย</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>

                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>สาขาที่โอน <span className="text-red-500">*</span></label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('branch', true)} />
                        <button onClick={() => setModal('branch', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>

                  </div>

                  <div className="space-y-7">
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>จากคลังต้นทาง</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('fromWarehouse', true)} />
                        <button onClick={() => setModal('fromWarehouse', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>ไปยังคลังปลายทาง <span className="text-red-500">*</span></label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent bg-indigo-50/20 border-indigo-100`} onClick={() => setModal('toWarehouse', true)} />
                        <button onClick={() => setModal('toWarehouse', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>พนักงานที่โอน</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={formData.transfer_staff_id} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('staff', true)} />
                        <button onClick={() => setModal('staff', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Full-width Remark field */}
                <div className="mt-8 pt-8 border-t border-slate-50 relative z-10">
                  <div className="flex items-start gap-4 group/field">
                    <label className={`${sideLabel} pt-3`}>หมายเหตุโอน</label>
                    <textarea
                      value={formData.remark}
                      onChange={e => setFormData(p => ({ ...p, remark: e.target.value }))}
                      rows={2}
                      className={`${classicInput} resize-none group-hover/field:border-indigo-300 font-medium`}
                      placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้ายสินค้าระหว่างคลัง..."
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 p-8 flex flex-col gap-6 max-w-[1600px] mx-auto h-full min-h-[800px]">
              {/* Dual-Table Interface */}
              <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shrink-0">
                <div className="bg-indigo-950 px-8 py-5 flex items-center justify-between border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/5 rounded-lg border border-white/10 text-indigo-400"><TbFileDescription size={20} /></div>
                    <h3 className="text-white font-bold text-[14px] tracking-widest uppercase">รถในคลังคงเหลือที่สามารถโอนได้ <span className="text-slate-500 font-medium ml-2 opacity-60">(Available Stock)</span></h3>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Source: {branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name || 'NOT SELECTED'}</span>
                    <div className="px-4 py-1.5 bg-indigo-500/10 rounded-full border border-indigo-400/20 backdrop-blur-md">
                      <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-[0.2em] whitespace-nowrap">Inventory Selection</span>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left border-collapse min-w-[1200px]">
                    <thead className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-md border-b border-slate-100">
                      <tr className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        <th className="px-6 py-4 w-16 text-center">
                          <button onClick={() => toggleSelectAll('source')} className={`w-5 h-5 mx-auto rounded border-2 flex items-center justify-center transition-all ${selectedIds.length > 0 && selectedIds.length === activeSourceVehicles.length ? 'bg-indigo-500 border-indigo-500' : 'border-gray-200 hover:border-indigo-500 bg-white'}`}>
                            {selectedIds.length > 0 && selectedIds.length === activeSourceVehicles.length && <div className="w-1.5 h-1.5 bg-white rounded-full animate-in zoom-in " />}
                            {selectedIds.length > 0 && selectedIds.length < activeSourceVehicles.length && <div className="w-2.5 h-0.5 bg-indigo-500 " />}
                          </button>
                        </th>
                        <th className="px-6 py-5">เลขตัวถัง (VIN)</th>
                        <th className="px-6 py-5">ยี่ห้อ</th>
                        <th className="px-6 py-5">รุ่น</th>
                        <th className="px-6 py-5">แบบ (TH)</th>
                        <th className="px-6 py-5">สีรถ</th>
                        <th className="px-6 py-5 text-center">เครื่องยนต์</th>
                        <th className="px-6 py-5 text-center">ประเภทสินค้า</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {sourceVehicles.length === 0 ? (
                        <tr><td colSpan={8} className="px-8 py-20 text-center text-slate-300 font-bold italic tracking-tight uppercase">-- ไม่พบข้อมูลรถในคลังที่ระบุ --</td></tr>
                      ) : sourceVehicles.map((v) => (
                        <tr key={v.id} onClick={() => toggleSelectVehicle(v.id, 'source')} className={`group cursor-pointer hover:bg-indigo-50/30 transition-all ${selectedIds.includes(v.id) ? 'bg-indigo-50' : ''}`}>
                          <td className="px-8 py-4 text-center">
                            <div className={`w-5 h-5 mx-auto rounded border-2 flex items-center justify-center transition-all ${selectedIds.includes(v.id) ? 'bg-indigo-500 border-indigo-500 scale-110' : 'border-slate-200 bg-white group-hover:border-indigo-400'}`}>
                              {selectedIds.includes(v.id) && <div className="w-1.5 h-1.5 bg-white rounded-full animate-in zoom-in" />}
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-[13px] font-bold text-slate-800 tracking-tight">{v.chassis_no}</td>
                          <td className="px-6 py-4 text-sm font-bold text-indigo-700">{v.brand}</td>
                          <td className="px-6 py-4 text-sm font-bold text-indigo-700">{v.model_desc}</td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-500">{v.type_code}</td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-500">{v.color}</td>
                          <td className="px-6 py-4 text-center text-sm font-bold text-slate-400">{v.engine_size} CC</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] ${v.condition === 'รถใหม่' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>{v.condition}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons Between Tables */}
              <div className="flex items-center justify-center gap-10 py-2 shrink-0">
                <button onClick={addToSelected} disabled={selectedIds.length === 0} className="flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-30 disabled:scale-100 transition-all active:scale-90 group">
                  <FaPlus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                </button>
                <button onClick={moveBackSelected} disabled={selectedIdsRight.length === 0} className="flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-500 text-white hover:bg-rose-600 disabled:opacity-30 disabled:scale-100 transition-all active:scale-90">
                  <FaArrowLeft className="rotate-90 w-5 h-5" />
                </button>
              </div>

              {/* Selected Vehicles Table */}
              <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shrink-0">
                <div className="bg-indigo-600 border-b border-white/10 px-8 py-5 flex items-center justify-between pointer-events-none shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/10 rounded-lg border border-white/20 text-white"><TbFileDescription size={20} /></div>
                    <h3 className="text-white font-bold text-[14px] tracking-widest uppercase">รายการรถที่เลือกเพื่อเตรียมโอน <span className="text-indigo-200 font-medium ml-2 opacity-60">(Total: {vehicles.length} Units)</span></h3>
                  </div>
                  <div className="px-4 py-1.5 bg-white/10 rounded-full border border-white/20 backdrop-blur-md">
                    <span className="text-[10px] text-white font-bold uppercase tracking-[0.2em] whitespace-nowrap">Ready to Transfer</span>
                  </div>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left border-collapse min-w-[1200px]">
                    <thead className="sticky top-0 z-20 bg-indigo-50/95 backdrop-blur-md border-b border-indigo-100">
                      <tr className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest">
                        <th className="px-6 py-4 w-16 text-center">
                          <button onClick={() => toggleSelectAll('selected')} className={`w-5 h-5 mx-auto rounded border-2 flex items-center justify-center transition-all ${selectedIdsRight.length > 0 && selectedIdsRight.length === vehicles.length ? 'bg-indigo-500 border-indigo-500' : 'border-gray-200 hover:border-indigo-500 bg-white'}`}>
                            {selectedIdsRight.length > 0 && selectedIdsRight.length === vehicles.length && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                            {selectedIdsRight.length > 0 && selectedIdsRight.length < vehicles.length && <div className="w-2.5 h-0.5 bg-indigo-500" />}
                          </button>
                        </th>
                        <th className="px-6 py-5">เลขตัวถัง (VIN)</th>
                        <th className="px-6 py-5">ยี่ห้อ</th>
                        <th className="px-6 py-5">รุ่น</th>
                        <th className="px-6 py-5">แบบ (TH)</th>
                        <th className="px-6 py-5">สีรถ</th>
                        <th className="px-6 py-5 text-center">เครื่องยนต์</th>
                        <th className="px-6 py-5 text-center">ประเภทสินค้า</th>
                        <th className="px-6 py-5 w-20 text-center">คืนค่า</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-indigo-50">
                      {vehicles.length === 0 ? (
                        <tr><td colSpan={9} className="px-8 py-20 text-center text-indigo-300 font-bold italic tracking-tight uppercase">-- ยังไม่มีรถที่ถูกเลือก --</td></tr>
                      ) : vehicles.map((v) => (
                        <tr key={v.id} onClick={() => toggleSelectVehicle(v.id, 'selected')} className={`group cursor-pointer hover:bg-emerald-50/30 transition-all ${selectedIdsRight.includes(v.id) ? 'bg-emerald-50' : ''}`}>
                          <td className="px-8 py-4 text-center">
                            <div className={`w-5 h-5 mx-auto rounded border-2 flex items-center justify-center transition-all ${selectedIdsRight.includes(v.id) ? 'bg-emerald-500 border-emerald-500 scale-110' : 'border-indigo-100 bg-white group-hover:border-emerald-400'}`}>
                              {selectedIdsRight.includes(v.id) && <div className="w-1.5 h-1.5 bg-white rounded-full animate-in zoom-in" />}
                            </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-[13px] font-bold text-indigo-900 tracking-tight">{v.chassis_no}</td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-800">{v.brand}</td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-[14px] font-bold text-slate-700">{v.model_desc}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-500">{v.type_code}</td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-500">{v.color}</td>
                          <td className="px-6 py-4 text-center text-sm font-bold text-slate-400">{v.engine_size} CC</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.1em] ${v.condition === 'รถใหม่' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>{v.condition}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button onClick={(e) => { e.stopPropagation(); removeSingle(v.id); }} className="p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"><FaArrowLeft className="rotate-90 w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.branch} title="เลือกสาขาที่โอน" lazy data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, from_branch_id: b.id })); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
      <LookupModal open={modals.fromWarehouse} title="เลือกคลังต้นทาง" lazy data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, from_warehouse_id: w.id })); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
      <LookupModal open={modals.toWarehouse} title="เลือกคลังปลายทาง" lazy data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, to_warehouse_id: w.id })); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
      <LookupModal open={modals.staff} title="เข้าพนักงานผู้โอน" lazy data={[{ id: 1, emp_code: 'ES001', name: 'นายสมชาย' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, transfer_staff_id: s.emp_code })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      <ScrollToTop />
    </div>
  );
};

export default TransferWarehousePage;
