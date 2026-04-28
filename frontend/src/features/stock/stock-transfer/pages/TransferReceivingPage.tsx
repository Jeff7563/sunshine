import { useState } from 'react';
import { FaFloppyDisk, FaArrowLeft, FaPlus, FaBoxOpen } from 'react-icons/fa6';
import { TbPackageImport, TbFileDescription, TbUserCircle, TbCalendarSearch, TbSearch, TbReportAnalytics } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, PageHeader } from '../../components';
import type { TransferReceivingFormData, TransferReceivingVehicle } from '../types';

const today = new Date().toISOString().split('T')[0] ?? '';

const emptyForm: TransferReceivingFormData = {
  transfer_date: '', transfer_no: '', receive_date: today,
  dispatch_branch_id: 0, receiving_branch_id: 0, to_warehouse_id: 0,
  sender_staff_id: '', receive_staff_id: '', approver_id: '',
};

const TransferReceivingPage = () => {
  const navigate = useNavigate();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  const [formData, setFormData] = useState<TransferReceivingFormData>({ ...emptyForm });
  const [vehicles, setVehicles] = useState<TransferReceivingVehicle[]>([]);
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [modals, setModals] = useState({ dispatchBranch: false, receiveBranch: false, warehouse: false, sender: false, receiver: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const activeBranches = branches.filter(b => b.is_active);
  const activeWarehouses = warehouses.filter(w => w.is_active);

  const handleNew = () => {
    setFormData({ ...emptyForm, transfer_no: `TRR-${today.replace(/-/g, '').slice(2)}-001` });
    setVehicles([]);
    setActiveTab('header');
  };

  const handleSubmit = () => {
    if (!formData.transfer_no) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกข้อมูลให้ครบ', confirmButtonColor: '#10b981' });
      return;
    }
    void Swal.fire({ icon: 'success', title: 'บันทึกรับโอนย้ายสำเร็จ', timer: 1500, showConfirmButton: false });
    navigate('/stock/transfer');
  };

  const sideLabel = "w-40 text-right text-sm font-semibold text-gray-900 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all shadow-sm";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-200 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-600 border border-red-200">{days} วัน</span>;
    if (days > 90) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-600 border border-amber-200">{days} วัน</span>;
    return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-100 text-green-600 border border-green-200">{days} วัน</span>;
  };

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button onClick={() => navigate('/stock/transfer')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
              <PageHeader icon={TbPackageImport} title="บันทึกรับเข้าสินค้าจากการโอนย้ายระหว่างสาขา" breadcrumbs={[{ label: 'Transfer' }, { label: 'Receiving', active: true }]} />
            </div>
            <button type="button" onClick={handleNew} className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
              <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
            </button>
            <button type="button" className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
              <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
            </button>
          </div>
          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
              <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors shadow-sm"><TbUserCircle size={18} /></div>
              <div className="flex flex-col">
                <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">ไม่ระบุ</span>
              </div>
            </div>
              <div className="w-px h-6 bg-gray-200" />
              <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors shadow-sm"><TbCalendarSearch size={18} /></div>
              <div className="flex flex-col">
                <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">-</span>
              </div>
            </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleSubmit} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึก</button>
              <button onClick={() => navigate('/stock/transfer')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-semibold text-rose-500 transition-all active:scale-95 shadow-sm">ออก</button>
            </div>
          </div>
          <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
            <button onClick={() => setActiveTab('header')} className={`flex items-center gap-3 px-10 py-4 text-sm font-semibold transition-all border-b-4 rounded-t-2xl ${activeTab === 'header' ? 'border-accent-500 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}><TbPackageImport size={16} /> ข้อมูลรับโอนย้าย</button>
            <button onClick={() => setActiveTab('vehicles')} className={`flex items-center gap-3 px-10 py-4 text-sm font-semibold transition-all border-b-4 rounded-t-2xl ${activeTab === 'vehicles' ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' : 'border-transparent text-gray-400 hover:text-gray-600'}`}><TbFileDescription size={16} /> รายการรถที่รับ {vehicles.length > 0 && <span className="bg-emerald-500 text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center ml-2">{vehicles.length}</span>}</button>
          </div>
          <div className="flex-1 min-h-0 bg-transparent p-8">
            {activeTab === 'header' ? (
              <div className="animate-in fade-in duration-300">
                <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
                  <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl border border-purple-100 shadow-sm transition-transform active:scale-95"><TbPackageImport size={28} /></div>
                    <div>
                      <h4 className="text-2xl font-semibold text-gray-800 tracking-tight">บันทึกรับเข้าสินค้าจากการโอนย้ายระหว่างสาขา</h4>
                      <p className="text-[13px] font-semibold text-gray-400 mt-1 uppercase tracking-widest font-mono opacity-60">Vehicle Transfer Receiving Entry</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6">
                    <div className="space-y-6">
                      <div className="flex items-center gap-4"><label className={sideLabel}>สาขาต้นทาง <span className="text-red-500">*</span></label><div className="flex-1 flex gap-1.5"><input readOnly value={activeBranches.find(b => b.id === formData.dispatch_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('dispatchBranch', true)} /><button onClick={() => setModal('dispatchBranch', true)} className={lookupBtn}><FaPlus size={14} className="text-gray-400" /></button></div></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>สาขาปลายทาง <span className="text-red-500">*</span></label><div className="flex-1 flex gap-1.5"><input readOnly value={activeBranches.find(b => b.id === formData.receiving_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('receiveBranch', true)} /><button onClick={() => setModal('receiveBranch', true)} className={lookupBtn}><FaPlus size={14} className="text-gray-400" /></button></div></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>โอนให้คลัง</label><div className="flex-1 flex gap-1.5"><input readOnly value={activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('warehouse', true)} /><button onClick={() => setModal('warehouse', true)} className={lookupBtn}><FaPlus size={14} className="text-gray-400" /></button></div></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>พนักงานรับโอน</label><div className="flex-1 flex gap-1.5"><input readOnly value={formData.receive_staff_id} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('receiver', true)} /><button onClick={() => setModal('receiver', true)} className={lookupBtn}><FaPlus size={14} className="text-gray-400" /></button></div></div>
                    </div>
                    <div className="space-y-6">
                      <div className="flex items-center gap-4"><label className={sideLabel}>วันที่โอนย้าย</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขที่ใบโอนย้าย</label><input value={formData.transfer_no} onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>วันที่รับโอนย้าย <span className="text-red-500">*</span></label><input type="date" value={formData.receive_date} onChange={e => setFormData(p => ({ ...p, receive_date: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>เจ้าหน้าที่ส่งโอน</label><div className="flex-1 flex gap-1.5"><input readOnly value={formData.sender_staff_id} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('sender', true)} /><button onClick={() => setModal('sender', true)} className={lookupBtn}><FaPlus size={14} className="text-gray-400" /></button></div></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>ผู้อนุมัติรับโอน</label><input value={formData.approver_id} onChange={e => setFormData(p => ({ ...p, approver_id: e.target.value }))} className={classicInput} /></div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="animate-in fade-in duration-300">
                <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
                  <div className="bg-[#0D7A74] px-8 py-4 flex items-center justify-between"><h3 className="text-white font-semibold text-[13px] tracking-[0.1em] uppercase">รายการรถที่รับโอนย้าย</h3></div>
                  <div className="overflow-x-auto min-h-[300px]">
                    <table className="w-full text-left border-collapse">
                      <thead><tr className="bg-gray-50/80 text-[11px] font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-100"><th className="px-6 py-5 w-12">#</th><th className="px-6 py-5">เลขตัวถัง</th><th className="px-6 py-5">เลขเครื่อง</th><th className="px-6 py-5">ยี่ห้อ</th><th className="px-6 py-5">รุ่น</th><th className="px-6 py-5">สี</th><th className="px-6 py-5 text-center">CC</th><th className="px-6 py-5 text-center">อายุ</th><th className="px-6 py-5 text-center">สถานะ</th></tr></thead>
                      <tbody>{vehicles.length === 0 ? (<tr><td colSpan={9} className="px-6 py-20 text-center text-gray-400 text-sm font-semibold">-- ยังไม่มีรายการรถ --</td></tr>) : vehicles.map((v, i) => (<tr key={v.id} className="hover:bg-slate-50/50 transition-all border-b border-gray-50"><td className="px-6 py-4 text-xs font-semibold text-gray-300">{i + 1}</td><td className="px-6 py-4 font-mono text-xs font-semibold text-gray-900">{v.chassis_no}</td><td className="px-6 py-4 font-mono text-xs text-gray-600">{v.engine_no}</td><td className="px-6 py-4 text-sm font-semibold text-gray-700">{v.brand}</td><td className="px-6 py-4 text-sm font-semibold text-gray-700">{v.model_desc}</td><td className="px-6 py-4 text-sm font-semibold text-gray-700">{v.color}</td><td className="px-6 py-4 text-center text-sm font-semibold">{v.engine_size}</td><td className="px-6 py-4 text-center">{agingBadge(v.aging_days)}</td><td className="px-6 py-4 text-center"><span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${v.transfer_status === 'PS' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-500 border border-gray-200'}`}>{v.transfer_status === 'PS' ? 'พร้อมขาย' : v.transfer_status}</span></td></tr>))}</tbody>
                    </table>
                  </div>
                  <div className="bg-gray-50/80 px-8 py-5 border-t border-gray-100"><span className="text-xs font-semibold text-gray-300 uppercase tracking-widest leading-none">รวม {vehicles.length} คัน</span></div>
                </div>
              </div>
            )}
          </div>
        </div>
        <LookupModal open={modals.dispatchBranch} title="เลือกสาขาต้นทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, dispatch_branch_id: b.id })); setModal('dispatchBranch', false); }} onClose={() => setModal('dispatchBranch', false)} />
        <LookupModal open={modals.receiveBranch} title="เลือกสาขาปลายทาง" data={activeBranches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData(p => ({ ...p, receiving_branch_id: b.id })); setModal('receiveBranch', false); }} onClose={() => setModal('receiveBranch', false)} />
        <LookupModal open={modals.warehouse} title="เลือกคลัง" data={activeWarehouses} columns={[{ key: 'warehouse_name', label: 'ชื่อคลัง' }]} onSelect={w => { setFormData(p => ({ ...p, to_warehouse_id: w.id })); setModal('warehouse', false); }} onClose={() => setModal('warehouse', false)} />
        <LookupModal open={modals.sender} title="เลือกเจ้าหน้าที่ส่ง" data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, sender_staff_id: s.emp_code })); setModal('sender', false); }} onClose={() => setModal('sender', false)} />
        <LookupModal open={modals.receiver} title="เลือกเจ้าหน้าที่รับ" data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData(p => ({ ...p, receive_staff_id: s.emp_code })); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      </div>
  );
};

export default TransferReceivingPage;

