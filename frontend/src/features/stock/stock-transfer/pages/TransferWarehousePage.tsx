import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaFloppyDisk, FaArrowLeft, FaBoxOpen, FaPlus } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbUserCircle, TbCalendarSearch, TbCheck } from 'react-icons/tb';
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

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectedIdsRight, setSelectedIdsRight] = useState<number[]>([]);

  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const activeBranches = branches.filter(b => b.is_active);
  const branchWarehouses = warehouses.filter(w => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));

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
      if (selectedIds.length === activeSourceVehicles.length && activeSourceVehicles.length > 0) setSelectedIds([]);
      else setSelectedIds(activeSourceVehicles.map(v => v.id));
    } else {
      if (selectedIdsRight.length === vehicles.length && vehicles.length > 0) setSelectedIdsRight([]);
      else setSelectedIdsRight(vehicles.map(v => v.id));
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
    if (isQuickAction) { reset(); return; }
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

  const sideLabel = "w-[130px] shrink-0 text-right text-[13px] font-bold text-gray-500 leading-tight uppercase tracking-wide";
  const classicInput = "w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm";
  const lookupBtn = "px-4 bg-gray-950 text-orange-500 border border-gray-800 rounded-xl hover:bg-orange-500 hover:text-white flex items-center justify-center transition-all  shadow-lg shadow-gray-900/10";

  return (
    <div className="relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
          <div className="flex-1 flex items-center gap-3">
            <button onClick={() => navigate('/stock/transfer')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
            <PageHeader icon={TbBuildingWarehouse} title="บันทึกการโอนย้ายสินค้าระหว่างคลัง" breadcrumbs={[{ label: 'Stock' }, { label: 'Transfer' }, { label: 'Warehouse', active: true }]} />
            <button type="button" onClick={() => handleNew(false)} className="px-5 py-2.5 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all  shadow-sm ml-6">
              <div className="w-5 h-5 rounded-md bg-orange-200 flex items-center justify-center font-bold text-[10px] text-orange-700 shadow-sm">+</div> เริ่มรายการใหม่
            </button>
            <InquiryButton
              title="สอบถามการโอนย้ายคลัง"
              columns={[{ key: 'transfer_no', label: 'เลขที่โอน' }, { key: 'transfer_date', label: 'วันที่' }, { key: 'from_warehouse_name', label: 'คลังต้นทาง' }]}
              data={[]}
              onSelect={() => {}}
              customTrigger={(onClick) => (
                <button type="button" onClick={onClick} className="px-5 py-2.5 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all  shadow-sm">
                  <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 shadow-sm">?</div> สอบถาม
                </button>
              )}
            />
          </div>
          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-8 py-2 bg-gray-900 rounded-2xl border border-gray-800 shadow-lg">
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-gray-800 rounded-lg border border-gray-700 text-orange-500 group-hover/meta:bg-orange-500 group-hover/meta:text-white transition-all"><TbUserCircle size={18} /></div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                <span className="text-[12px] font-bold text-white uppercase tracking-tight">{formData.created_by || userName || '-'}</span>
              </div>
            </div>
            <div className="w-px h-6 bg-gray-800"></div>
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-gray-800 rounded-lg border border-gray-700 text-orange-500 group-hover/meta:bg-orange-500 group-hover/meta:text-white transition-all"><TbCalendarSearch size={18} /></div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                <span className="text-[12px] font-bold text-white tabular-nums">{formatMetaDate(formData.created_date) || '-'}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={handleSubmit} className="px-10 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 text-sm font-bold flex items-center gap-3 transition-all  shadow-xl shadow-orange-200/50 border border-orange-400">
              <FaFloppyDisk className="w-4 h-4" /> บันทึกการโอน
            </button>
            <button onClick={() => navigate('/stock/transfer')} className="px-6 py-3 bg-white border border-gray-200 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-50 text-sm font-bold transition-all ">ออก</button>
          </div>
        </div>

        <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0 shadow-sm relative">
          <button onClick={() => setActiveTab('header')} className={`px-8 py-5 text-sm transition-all border-b-[3px] relative -mb-[px] ${activeTab === 'header' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3"><TbBuildingWarehouse size={20} className={activeTab === 'header' ? 'text-orange-500' : 'text-gray-300'} /> ข้อมูลการโอนย้าย </div>
          </button>
          <button onClick={() => setActiveTab('vehicles')} className={`px-8 py-5 text-sm transition-all border-b-[3px] relative -mb-[px] ${activeTab === 'vehicles' ? 'text-gray-950 border-orange-500 font-bold' : 'text-gray-400 font-bold hover:text-gray-600 border-transparent'}`}>
            <div className="flex items-center gap-3"><TbFileDescription size={20} className={activeTab === 'vehicles' ? 'text-orange-500' : 'text-gray-300'} /> เลือกรถที่จะโอน {vehicles.length > 0 && (<span className="bg-orange-500 text-white rounded-full text-[10px] w-5 h-5 flex items-center justify-center font-bold">{vehicles.length}</span>)} </div>
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-auto bg-slate-50/30">
          {activeTab === 'header' ? (
            <div className="p-8">
              <div className="bg-white rounded-[2.5rem] p-12 border border-gray-100 relative overflow-hidden group/container shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
                <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/20 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-gray-950 text-orange-500 flex items-center justify-center border border-gray-800 shadow-xl group-hover/container:scale-105 transition-transform "><TbBuildingWarehouse size={36} /></div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-950 tracking-tight">บันทึกการโอนย้ายสินค้าระหว่างคลังสินค้า</h2>
                    <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80 font-mono leading-none">Internal Warehouse Stock Movement</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-20 gap-y-8 relative z-10">
                  <div className="space-y-7">
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่โอนย้าย <span className="text-orange-500 font-black">*</span></label><div className="flex-1 bg-gray-50 border-2 border-gray-100 px-5 py-3 rounded-xl text-[15px] font-bold text-gray-400 tracking-tight shadow-inner font-mono">{formData.transfer_no || 'SYSTEM GENERATED'}</div></div>
                    <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่โอนย้าย</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={`${classicInput} group-hover/field:border-orange-500`} /></div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>สาขาที่โอน <span className="text-orange-500 font-black">*</span></label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('branch', true)} placeholder="คลิกเพื่อเลือกสาขา..." />
                        <button onClick={() => setModal('branch', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-7">
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>จากคลังต้นทาง</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('fromWarehouse', true)} placeholder="เลือกคลังส่งออก..." />
                        <button onClick={() => setModal('fromWarehouse', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>ไปยังคลังปลายทาง <span className="text-orange-500 font-black">*</span></label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 bg-orange-50/20 border-orange-100 placeholder:text-gray-300 font-bold`} onClick={() => setModal('toWarehouse', true)} placeholder="เลือกคลังรับเข้า..." />
                        <button onClick={() => setModal('toWarehouse', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group/field">
                      <label className={sideLabel}>พนักงานที่โอน</label>
                      <div className="flex-1 flex gap-2">
                        <input readOnly value={formData.transfer_staff_id} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('staff', true)} placeholder="เจ้าหน้าที่ผู้โอน..." />
                        <button onClick={() => setModal('staff', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-12 pt-8 border-t border-gray-50 relative z-10">
                  <div className="flex items-start gap-4 group/field">
                    <label className={`${sideLabel} pt-4`}>หมายเหตุการโอน</label>
                    <textarea value={formData.remark} onChange={e => setFormData(p => ({ ...p, remark: e.target.value }))} rows={3} className={`${classicInput} resize-none group-hover/field:border-orange-500 font-bold`} placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้ายสินค้าระหว่างคลัง..." />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 flex flex-col gap-6 max-w-[1600px] mx-auto h-full min-h-[800px]">
              <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shrink-0 shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
                <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500">
                  <div className="flex items-center gap-5 text-white">
                    <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbBuildingWarehouse size={24} /></div>
                    <div>
                        <h3 className="text-[16px] font-bold tracking-tight uppercase">รถในคลังคงเหลือที่สามารถโอนได้ <span className="text-gray-500 font-medium ml-2 opacity-60">Available Stock</span></h3>
                        <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Warehouse: {branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4"><span className="text-[10px] font-bold bg-orange-500/10 text-orange-500 px-5 py-2.5 rounded-full border border-orange-500/20 uppercase tracking-[0.2em] leading-none">V4 Inventory selection</span></div>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left border-collapse min-w-[1200px]">
                    <thead className="sticky top-0 z-20 bg-gray-950 backdrop-blur-md border-b-2 border-orange-500">
                      <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                        <th className="px-10 py-5 w-20 text-center text-white">
                          <button onClick={() => toggleSelectAll('source')} className={`w-5 h-5 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${selectedIds.length > 0 && selectedIds.length === activeSourceVehicles.length ? 'bg-orange-500 border-orange-400 shadow-lg' : 'border-gray-200 hover:border-orange-500 bg-white'}`}>
                            {selectedIds.length > 0 && selectedIds.length === activeSourceVehicles.length && <TbCheck size={12} className="text-white" />}
                            {selectedIds.length > 0 && selectedIds.length < activeSourceVehicles.length && <div className="w-2.5 h-0.5 bg-orange-500" />}
                          </button>
                        </th>
                        <th className="px-5 py-5 text-white">เลขตัวถัง (VIN)</th>
                        <th className="px-5 py-5 text-white">รุ่น / ยี่ห้อ</th>
                        <th className="px-5 py-5 text-white">สเปก / สี</th>
                        <th className="px-5 py-5 text-center text-white">CC</th>
                        <th className="px-10 py-5 text-center text-white">สภาพรถ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {sourceVehicles.length === 0 ? (
                        <tr><td colSpan={6} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60 uppercase tracking-widest">-- ไม่พบข้อมูลรถในคลังที่ระบุ --</td></tr>
                      ) : sourceVehicles.map((v) => (
                        <tr key={v.id} onClick={() => toggleSelectVehicle(v.id, 'source')} className={`group cursor-pointer transition-all border-b border-gray-50 last:border-0 ${selectedIds.includes(v.id) ? 'bg-orange-50/50' : 'hover:bg-orange-50/20'}`}>
                          <td className="px-10 py-5 text-center">
                            <div className={`w-6 h-6 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${selectedIds.includes(v.id) ? 'bg-orange-500 border-orange-400 scale-110 shadow-lg shadow-orange-200/50' : 'border-gray-200 bg-white group-hover:border-orange-300'}`}>
                              {selectedIds.includes(v.id) && <TbCheck size={14} className="text-white" />}
                            </div>
                          </td>
                          <td className="px-6 py-5 font-mono text-[15px] font-bold text-gray-950 tracking-tight">{v.chassis_no}</td>
                          <td className="px-5 py-5">
                            <div className="font-bold text-orange-600 uppercase tracking-tight leading-none mb-1">{v.brand}</div>
                            <div className="text-[12px] font-bold text-gray-500">{v.model_desc}</div>
                          </td>
                          <td className="px-5 py-5">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] mb-0.5">{v.type_code}</div>
                            <div className="text-[14px] font-bold text-gray-800">{v.color}</div>
                          </td>
                          <td className="px-5 py-5 text-center text-sm font-bold text-gray-400 tabular-nums">{v.engine_size} CC</td>
                          <td className="px-10 py-5 text-center">
                            <div className="flex flex-col items-center gap-1">
                               <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border ${v.condition === 'รถใหม่' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-200'}`}>{v.condition}</span>
                               <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-tighter w-fit">พร้อมขาย 1 คัน</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-center gap-10 py-4 shrink-0">
                <button onClick={addToSelected} disabled={selectedIds.length === 0} className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-20 transition-all  shadow-xl shadow-orange-200/50 border-4 border-white"><FaArrowLeft className="-rotate-90 group-hover/btn:-translate-y-1 transition-transform" size={24} /></button>
                <button onClick={moveBackSelected} disabled={selectedIdsRight.length === 0} className="group/btn flex items-center justify-center w-16 h-16 rounded-[2rem] bg-gray-950 text-white hover:bg-black disabled:opacity-20 transition-all  shadow-xl shadow-gray-900/10 border-4 border-white"><FaArrowLeft className="rotate-90 group-hover/btn:translate-y-1 transition-transform" size={24} /></button>
              </div>

              <div className="flex-1 flex flex-col min-h-0 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shrink-0 shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
                <div className="bg-orange-500 px-10 py-6 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-4 text-white">
                    <div className="p-2.5 bg-orange-600/50 border border-white/20 rounded-xl text-white shadow-inner"><TbFileDescription size={24} /></div>
                    <div>
                        <h3 className="text-[16px] font-bold tracking-tight uppercase">รายการรถที่เลือกเพื่อเตรียมโอน <span className="text-orange-100 font-medium ml-2 opacity-60">Selection Pool</span></h3>
                        <p className="text-[10px] font-bold text-white mt-0.5 uppercase tracking-[0.2em] leading-none">Destination: {branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4"><span className="text-[10px] font-bold bg-white/20 text-white px-5 py-2.5 rounded-full border border-white/30 uppercase tracking-[0.2em] leading-none">Queue: {vehicles.length} Units</span></div>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left border-collapse min-w-[1200px]">
                    <thead className="sticky top-0 z-20 bg-gray-950 backdrop-blur-md border-b-2 border-orange-500">
                      <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                        <th className="px-10 py-5 w-20 text-center text-white">
                          <button onClick={() => toggleSelectAll('selected')} className={`w-5 h-5 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${selectedIdsRight.length > 0 && selectedIdsRight.length === vehicles.length ? 'bg-orange-600 border-orange-400' : 'border-orange-200 hover:border-orange-500 bg-white'}`}>
                            {selectedIdsRight.length > 0 && selectedIdsRight.length === vehicles.length && <TbCheck size={12} className="text-white" />}
                            {selectedIdsRight.length > 0 && selectedIdsRight.length < vehicles.length && <div className="w-2.5 h-0.5 bg-orange-600" />}
                          </button>
                        </th>
                        <th className="px-5 py-5 text-white">เลขตัวถัง (VIN)</th>
                        <th className="px-5 py-5 text-white">รุ่น / ยี่ห้อ</th>
                        <th className="px-5 py-5 text-white">สเปก / สี</th>
                        <th className="px-5 py-5 text-center text-white">CC</th>
                        <th className="px-5 py-5 text-center text-white">สภาพรถ</th>
                        <th className="px-10 py-5 w-24 text-center text-white">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-orange-50">
                      {vehicles.length === 0 ? (
                        <tr><td colSpan={7} className="px-10 py-32 text-center text-gray-300 font-bold italic opacity-60 uppercase tracking-widest">-- ยังไม่มีรถที่ถูกเลือก --</td></tr>
                      ) : vehicles.map((v) => (
                        <tr key={v.id} onClick={() => toggleSelectVehicle(v.id, 'selected')} className={`group cursor-pointer transition-all border-b border-orange-50/50 last:border-0 ${selectedIdsRight.includes(v.id) ? 'bg-orange-50' : 'hover:bg-orange-50/20'}`}>
                          <td className="px-10 py-5 text-center">
                            <div className={`w-6 h-6 mx-auto rounded-lg border-2 flex items-center justify-center transition-all ${selectedIdsRight.includes(v.id) ? 'bg-orange-500 border-orange-400 scale-110 shadow-lg shadow-orange-200/50' : 'border-orange-100 bg-white group-hover:border-orange-300'}`}>
                              {selectedIdsRight.includes(v.id) && <TbCheck size={14} className="text-white" />}
                            </div>
                          </td>
                          <td className="px-6 py-5 font-mono text-[15px] font-bold text-orange-600 tracking-tight">{v.chassis_no}</td>
                          <td className="px-5 py-5">
                            <div className="font-bold text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand}</div>
                            <div className="text-[12px] font-bold text-gray-500">{v.model_desc}</div>
                          </td>
                          <td className="px-5 py-5">
                            <div className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.15em] mb-0.5">{v.type_code}</div>
                            <div className="text-[14px] font-bold text-gray-800">{v.color}</div>
                          </td>
                          <td className="px-5 py-5 text-center text-sm font-bold text-gray-400 tabular-nums">{v.engine_size} CC</td>
                          <td className="px-5 py-5 text-center">
                            <div className="flex flex-col items-center gap-1">
                               <span className="px-3 py-1 rounded-lg text-[10px] font-bold bg-orange-500 text-white shadow-sm uppercase tracking-widest">{v.condition}</span>
                               <span className="px-2 py-0.5 rounded-md text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-tighter w-fit">พร้อมขาย 1 คัน</span>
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
              </div>
            </div>
          )}
        </div>
      </div>
      <LookupModal open={modals.branch} title="เลือกสาขาที่โอน" lazy data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, from_branch_id: b.id })); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
      <LookupModal open={modals.fromWarehouse} title="เลือกคลังต้นทาง" lazy data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, from_warehouse_id: w.id })); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
      <LookupModal open={modals.toWarehouse} title="เลือกคลังปลายทาง" lazy data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, to_warehouse_id: w.id })); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
      <LookupModal open={modals.staff} title="เข้าพนักงานผู้โอน" lazy data={[{ id: 1, emp_code: 'ES001', name: 'นายสมชาย' }]} columns={[{ key: 'emp_code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, transfer_staff_id: s.emp_code })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      <ScrollToTop />
    </div>
  );
};

export default TransferWarehousePage;
