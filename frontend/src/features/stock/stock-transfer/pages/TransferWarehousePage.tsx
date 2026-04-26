import { useState } from 'react';
import { FaFloppyDisk, FaArrowLeft } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbUserCircle, TbCalendarSearch, TbArrowsTransferDown, TbPackageImport, TbShieldCheck, TbSearch, TbReportAnalytics } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, PageHeader } from '../../components';
import type { TransferWarehouseFormData, TransferWarehouseVehicle } from '../types';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferWarehouseFormData = {
  transfer_date: today, transfer_no: '',
  from_branch_id: 0, from_warehouse_id: 0, to_warehouse_id: 0,
  transfer_staff_id: '', remark: '',
};

const TransferWarehousePage = () => {
  const navigate = useNavigate();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [formData, setFormData] = useState<TransferWarehouseFormData>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferWarehouseVehicle[]>([]);
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [modals, setModals] = useState({ branch: false, fromWarehouse: false, toWarehouse: false, staff: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const activeBranches = branches.filter(b => b.is_active);
  const branchWarehouses = warehouses.filter(w => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));

  const handleNew = () => {
    setFormData({ ...emptyForm, transfer_no: `TRW-${today.replace(/-/g, '').slice(2)}-001` });
    setVehicles([]);
    setActiveTab('header');
    setViewMode('form');
  };

  const handleSubmit = () => {
    if (!formData.transfer_no || !formData.from_branch_id) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกข้อมูลให้ครบ', confirmButtonColor: '#10b981' });
      return;
    }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', timer: 1500, showConfirmButton: false });
    setViewMode('dashboard');
  };

  const sideLabel = "w-40 text-right text-[13px] font-bold text-gray-600 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-black text-gray-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all shadow-sm";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  if (viewMode === 'form') {
    return (
      <div className="animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col h-full bg-white">
          {/* Header */}
          <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
              <PageHeader icon={TbBuildingWarehouse} title="บันทึกการโอนย้ายสินค้าระหว่างคลัง" breadcrumbs={[{ label: 'Transfer' }, { label: 'Warehouse', active: true }]} />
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
              <div className="hidden lg:flex flex-col items-end mr-4">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Transfer No.</span>
                <span className="text-sm font-black text-gray-700">{formData.transfer_no || '--'}</span>
              </div>
              <div className="w-px h-6 bg-gray-200 mx-2" />
              <button onClick={handleSubmit} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึก</button>
              <button onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-500 transition-all active:scale-95">ออก</button>
            </div>
          </div>
          <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
            <button onClick={() => setActiveTab('header')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'header' ? 'border-accent-500 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}><TbBuildingWarehouse size={16} /> ข้อมูลการโอนย้าย</button>
            <button onClick={() => setActiveTab('vehicles')} className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'vehicles' ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}><TbFileDescription size={16} /> เลือกรถที่จะโอน {vehicles.length > 0 && <span className="bg-emerald-500 text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center ml-2">{vehicles.length}</span>}</button>
          </div>
          <div className="flex-1 min-h-0 bg-transparent p-8">
            {activeTab === 'header' ? (
              <div className="animate-in fade-in duration-300">
                <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
                  <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100"><TbBuildingWarehouse size={28} /></div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800">บันทึกการโอนย้ายสินค้าระหว่างคลัง</h4>
                      <p className="text-xs text-gray-400 mt-1">โอนย้ายรถระหว่างคลังภายในสาขาเดียวกัน</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6">
                    <div className="space-y-6">
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขที่โอนย้าย <span className="text-red-500">*</span></label><div className="flex-1 bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-xl text-sm font-black text-gray-400">{formData.transfer_no}</div></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>วันที่โอนย้าย</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>สาขา/ที่โอน <span className="text-red-500">*</span></label>
                        <div className="flex-1 flex gap-1.5"><input readOnly value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} placeholder="เลือกสาขา..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('branch', true)} /><button onClick={() => setModal('branch', true)} className={lookupBtn}>🔍</button></div>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>จ่ายจากคลัง</label>
                        <div className="flex-1 flex gap-1.5"><input readOnly value={branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} placeholder="เลือกคลังต้นทาง..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('fromWarehouse', true)} /><button onClick={() => setModal('fromWarehouse', true)} className={lookupBtn}>🔍</button></div>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>ไปยังคลัง <span className="text-red-500">*</span></label>
                        <div className="flex-1 flex gap-1.5"><input readOnly value={branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} placeholder="เลือกคลังปลายทาง..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('toWarehouse', true)} /><button onClick={() => setModal('toWarehouse', true)} className={lookupBtn}>🔍</button></div>
                      </div>
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>ผู้ดำเนินการ</label>
                        <div className="flex-1 flex gap-1.5"><input readOnly value={formData.transfer_staff_id} placeholder="เลือกพนักงาน..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('staff', true)} /><button onClick={() => setModal('staff', true)} className={lookupBtn}>🔍</button></div>
                      </div>
                      <div className="flex items-start gap-4"><label className={`${sideLabel} pt-2.5`}>หมายเหตุ</label><textarea value={formData.remark} onChange={e => setFormData(p => ({ ...p, remark: e.target.value }))} rows={3} className={`${classicInput} resize-none`} placeholder="หมายเหตุ..." /></div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="animate-in fade-in duration-300">
                <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
                  <div className="bg-[#0D7A74] px-8 py-4 flex items-center justify-between"><h3 className="text-white font-black text-[13px] tracking-[0.1em] uppercase">เลือกรถที่จะโอนย้ายคลัง</h3></div>
                  <div className="overflow-x-auto min-h-[300px]">
                    <table className="w-full text-left border-collapse">
                      <thead><tr className="bg-gray-50/80 text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100"><th className="px-6 py-5 w-12">#</th><th className="px-6 py-5">เลขตัวถัง</th><th className="px-6 py-5">ยี่ห้อ</th><th className="px-6 py-5">รุ่น</th><th className="px-6 py-5">สี</th><th className="px-6 py-5">แบบ</th><th className="px-6 py-5 text-center">CC</th><th className="px-6 py-5 text-center">ประเภท</th></tr></thead>
                      <tbody>{vehicles.length === 0 ? (<tr><td colSpan={8} className="px-6 py-20 text-center text-gray-400 text-sm font-bold">-- ยังไม่มีรถที่เลือก --</td></tr>) : vehicles.map((v, i) => (<tr key={v.id} className="hover:bg-slate-50/50 transition-all border-b border-gray-50"><td className="px-6 py-4 text-xs font-black text-gray-300">{i + 1}</td><td className="px-6 py-4 font-mono text-xs font-black text-gray-900">{v.chassis_no}</td><td className="px-6 py-4 text-sm font-bold text-gray-700">{v.brand}</td><td className="px-6 py-4 text-sm font-bold text-gray-700">{v.model_desc}</td><td className="px-6 py-4 text-sm font-bold text-gray-700">{v.color}</td><td className="px-6 py-4 text-sm font-bold text-gray-700">{v.type_code}</td><td className="px-6 py-4 text-center text-sm font-bold">{v.engine_size}</td><td className="px-6 py-4 text-center text-xs font-bold text-gray-500">{v.condition}</td></tr>))}</tbody>
                    </table>
                  </div>
                  <div className="bg-gray-50/80 px-8 py-5 border-t border-gray-100"><span className="text-xs font-black text-gray-300 uppercase tracking-widest">รวม {vehicles.length} คัน</span></div>
                </div>
              </div>
            )}
          </div>
        </div>
        <LookupModal open={modals.branch} title="เลือกสาขา" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, from_branch_id: b.id })); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
        <LookupModal open={modals.fromWarehouse} title="เลือกคลังต้นทาง" data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, from_warehouse_id: w.id })); setModal('fromWarehouse', false); }} onClose={() => setModal('fromWarehouse', false)} />
        <LookupModal open={modals.toWarehouse} title="เลือกคลังปลายทาง" data={branchWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, to_warehouse_id: w.id })); setModal('toWarehouse', false); }} onClose={() => setModal('toWarehouse', false)} />
        <LookupModal open={modals.staff} title="เลือกพนักงาน" data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, transfer_staff_id: s.emp_code })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      </div>
    );
  }

  // ========== Dashboard ==========
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 text-blue-600 shadow-sm"><TbBuildingWarehouse size={28} /></div>
              <div>
                <h2 className="text-2xl font-black text-gray-800 tracking-tight">บันทึกการโอนย้ายสินค้าระหว่างคลัง</h2>
                <p className="mt-1 text-sm font-medium text-gray-500">โอนย้ายรถระหว่างคลังภายในสาขาเดียวกัน</p>
              </div>
            </div>
            <button onClick={handleNew} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[13px] font-bold hover:bg-emerald-700 transition-all active:scale-95 border border-emerald-500 flex items-center gap-2">+ สร้างใบโอนคลังใหม่</button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mr-2">เมนูด่วน</span>
            <button onClick={() => navigate('/stock/transfer')} className="flex items-center gap-2 px-4 py-2 bg-accent-50 border border-accent-100 text-accent-700 rounded-xl text-xs font-bold hover:bg-accent-100 transition-all active:scale-95"><TbArrowsTransferDown size={14} /> โอนย้ายข้ามสาขา</button>
            <button onClick={() => navigate('/stock/transfer/receiving')} className="flex items-center gap-2 px-4 py-2 bg-purple-50 border border-purple-100 text-purple-700 rounded-xl text-xs font-bold hover:bg-purple-100 transition-all active:scale-95"><TbPackageImport size={14} /> รับโอนย้าย</button>
            <button onClick={() => navigate('/stock/transfer/approval')} className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-100 text-amber-700 rounded-xl text-xs font-bold hover:bg-amber-100 transition-all active:scale-95"><TbShieldCheck size={14} /> อนุมัติโอนย้าย</button>
            <button onClick={() => navigate('/stock/report')} className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all active:scale-95"><TbReportAnalytics size={14} /> รายงาน</button>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all active:scale-95"><TbSearch size={14} /> สอบถาม</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TransferWarehousePage;
