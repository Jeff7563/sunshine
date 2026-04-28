import { useState } from 'react';
import { FaBoxOpen } from 'react-icons/fa6';
import { TbReplace, TbUserCircle, TbCalendarSearch, TbPlus, TbDatabaseImport, TbNotes } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { PageHeader, LookupModal } from '../../components';
import type { VehicleEditChassisFormData } from '../types';

const emptyForm: VehicleEditChassisFormData = {
  chassis_no_old: '', chassis_no_new: '',
  sale_type: '', contract_no: '',
  customer_code: '', tax_invoice_no: '',
};

const VehicleEditChassisPage = () => {
  const [formData, setFormData] = useState<VehicleEditChassisFormData>({ ...emptyForm });
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null); // To track status
  const [modals, setModals] = useState({ chassis: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const handleNew = () => { 
    setFormData({ ...emptyForm }); 
    setSelectedVehicle(null);
  };

  const UpdateAllRelatedTables = (oldVin: string, newVin: string) => {
    // 🚩 Phase 4: Logic for propagating chassis changes
    console.log(`[SYSTEM] Updating all related tables: ${oldVin} -> ${newVin}`);
    // mock: StockBalanceTable, AccountTransactionTable, TransferHistoryTable
  };

  const handleSubmit = () => {
    if (!formData.chassis_no_old || !formData.chassis_no_new) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกข้อมูล', text: 'กรุณาระบุเลขตัวถังเดิมและใหม่', confirmButtonColor: '#4f46e5' });
      return;
    }

    // 🚩 Phase 4: Validation - Check status
    if (selectedVehicle?.status === 'S' || selectedVehicle?.status === 'V') {
      void Swal.fire({
        icon: 'error',
        title: 'ไม่สามารถแก้ไขได้',
        text: `รถหมายเลข ${formData.chassis_no_old} มีสถานะเป็น "${selectedVehicle.status === 'S' ? 'ขายแล้ว' : 'ยกเลิก (Void)'}" จึงไม่สามารถเปลี่ยนเลขตัวถังได้`,
        confirmButtonColor: '#e11d48'
      });
      return;
    }

    void Swal.fire({
      title: 'ยืนยันการเปลี่ยนเลขตัวถัง?',
      text: `ระบบจะทำการอัปเดตข้อมูลเลขตัวถังทุกตารางที่เกี่ยวข้อง (${formData.chassis_no_old} → ${formData.chassis_no_new})`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ยืนยันการแก้ไข',
      cancelButtonColor: '#e11d48',
      confirmButtonColor: '#4f46e5'
    }).then((result) => {
      if (result.isConfirmed) {
        UpdateAllRelatedTables(formData.chassis_no_old, formData.chassis_no_new);
        void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', timer: 2000, showConfirmButton: false });
        handleNew();
      }
    });
  };

  const sideLabel = "w-40 text-right text-[13px] font-semibold text-gray-400 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-2xl border border-gray-200 text-sm font-semibold text-gray-700 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all";
  const lookupBtn = "px-4 bg-gray-50 border border-gray-200 rounded-2xl hover:bg-white hover:text-indigo-600 hover:border-indigo-300 flex items-center justify-center transition-all active:scale-95 text-gray-400 group";

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0 bg-gray-50/20">
      <div className="flex flex-col h-full bg-white">
        {/* Modern Header - Flat Style */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
               <PageHeader icon={TbReplace} title="แก้ไขเลขตัวถัง (FChgChassis)" breadcrumbs={[{ label: 'เพิ่มเติม' }, { label: 'แก้ไขหมายเลขตัวถัง', active: true }]} />
            </div>
            <button type="button" onClick={handleNew} className="whitespace-nowrap px-4 py-2 border border-emerald-100 rounded-xl bg-emerald-50 text-[13px] font-semibold text-emerald-700 flex items-center gap-2 transition-all active:scale-95">
               <TbPlus size={18} /> เริ่มรายการใหม่
            </button>
          </div>

          <div className="hidden xl:flex items-center gap-8 shrink-0 mx-4 px-8 py-2.5 bg-gray-50 rounded-2xl border border-gray-100">
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-indigo-50 text-indigo-500 rounded-xl border border-indigo-100"><TbUserCircle size={20} /></div>
                   <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-1">ผู้บันทึกแก้ไข</span>
                      <span className="text-[13px] font-semibold text-gray-700">Admin_System</span>
                   </div>
                </div>
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-amber-50 text-amber-500 rounded-xl border border-amber-100"><TbCalendarSearch size={20} /></div>
                   <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-1">วันที่บันทึก</span>
                      <span className="text-[13px] font-semibold text-gray-700 font-mono">28/04/2026</span>
                   </div>
                </div>
             </div>
          </div>

          <div className="flex items-center gap-2">
             <button onClick={handleSubmit} className="px-10 py-3.5 bg-indigo-600 text-white rounded-[24px] hover:bg-indigo-700 text-[15px] font-bold flex items-center gap-3 transition-all active:scale-95 shadow-lg shadow-indigo-200/50 uppercase tracking-wide">
                <TbDatabaseImport size={20} /> ยืนยันการแก้ไข
             </button>
          </div>
        </div>

        {/* Balanced Dashboard Content */}
        <div className="flex-1 p-10 overflow-y-auto bg-gray-50/10">
          <div className="max-w-6xl mx-auto space-y-10">
             
             <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Section: Main Action (Chassis identity) */}
                <div className="lg:col-span-5 space-y-6">
                   <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-xl shadow-slate-100 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                      <div className="relative z-10 space-y-8">
                         <div className="flex items-center gap-5 pb-6 border-b border-gray-50">
                            <div className="p-4 bg-indigo-600 text-white rounded-3xl shadow-lg"><TbReplace size={32} /></div>
                            <div><h4 className="text-xl font-bold text-slate-800 tracking-tight">ดำเนินการหลัก</h4><p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">Chassis Swap Action</p></div>
                         </div>
                         <div className="space-y-6">
                            <div className="space-y-3">
                               <label className="text-[11px] font-bold text-indigo-900/40 uppercase tracking-widest ml-2">เลขตัวถังปัจจุบัน (Current)</label>
                               <div className="flex gap-2.5">
                                  <input readOnly value={formData.chassis_no_old} placeholder="เลือกจากระบบ..." className={`${classicInput} cursor-pointer border-indigo-50 hover:border-indigo-200 font-mono text-indigo-700 bg-indigo-50/20`} onClick={() => setModal('chassis', true)} />
                                  <button onClick={() => setModal('chassis', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                               </div>
                            </div>
                            <div className="flex justify-center"><TbReplace size={24} className="rotate-90 text-slate-200" /></div>
                            <div className="space-y-3">
                               <label className="text-[11px] font-bold text-emerald-900/40 uppercase tracking-widest ml-2">เลขตัวถังใหม่ (New ID)</label>
                               <input value={formData.chassis_no_new} onChange={e => setFormData(p => ({ ...p, chassis_no_new: e.target.value.toUpperCase() }))} placeholder="ระบุหมายเลขใหม่..." className={`${classicInput} border-emerald-50 focus:border-emerald-500 font-mono text-emerald-700`} />
                            </div>
                         </div>
                      </div>
                   </div>

                   {selectedVehicle && (
                      <div className="bg-slate-900 rounded-[32px] p-8 text-white shadow-2xl animate-in slide-in-from-left-4 duration-500">
                         <h5 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-4">ข้อมูลเบื้องต้น</h5>
                         <div className="grid grid-cols-2 gap-4 text-xs">
                            <div><p className="text-white/40 mb-1">ยี่ห้อ/รุ่น</p><p className="font-bold">{selectedVehicle.brand} {selectedVehicle.model_desc}</p></div>
                            <div><p className="text-white/40 mb-1">สี</p><p className="font-bold">{selectedVehicle.color}</p></div>
                            <div><p className="text-white/40 mb-1">สถานะ</p><span className={`px-2 py-0.5 rounded-full font-black uppercase ${selectedVehicle.status === 'S' ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'}`}>{selectedVehicle.status === 'S' ? 'Sold' : 'In Stock'}</span></div>
                         </div>
                      </div>
                   )}
                </div>

                {/* Right Section: Accounting & Logic */}
                <div className="lg:col-span-7">
                   <div className="bg-white rounded-[40px] p-12 border border-gray-100 shadow-xl shadow-slate-100 h-full relative overflow-hidden">
                      <div className="flex items-center gap-5 mb-12">
                         <div className="p-4 bg-slate-50 text-slate-400 rounded-3xl border border-slate-100"><TbNotes size={32} /></div>
                         <div><h4 className="text-xl font-bold text-slate-800 tracking-tight">ข้อมูลทางบัญชีและหมายเหตุ</h4><p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">Contract & Audit Trail</p></div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-2"><label className={sideLabel}>ประเภทการขาย</label><input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={classicInput} /></div>
                         <div className="space-y-2"><label className={sideLabel}>เลขที่สัญญา</label><input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={classicInput} /></div>
                         <div className="space-y-2"><label className={sideLabel}>รหัสลูกค้า</label><input value={formData.customer_code} onChange={e => setFormData(p => ({ ...p, customer_code: e.target.value }))} className={classicInput} /></div>
                         <div className="space-y-2"><label className={sideLabel}>เลขใบกำกับภาษี</label><input value={formData.tax_invoice_no} onChange={e => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className={classicInput} /></div>
                      </div>
                      <div className="mt-12 group/area">
                         <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3 block italic ml-1">บันทึกเหตุผลการแก้ไข (Audit Remark)</label>
                         <textarea rows={3} className={`${classicInput} resize-none h-32 bg-slate-50/30 group-hover/area:bg-white transition-all`} placeholder="กรุณาระบุรายละเอียด..." />
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        <LookupModal open={modals.chassis} title="เลือกเลขตัวถังเพื่อแก้ไข" data={[
          { id: 1, chassis_no: 'MLH-PCX-2401', brand: 'Honda', model_desc: 'PCX 160cc', color: 'White', status: 'N' },
          { id: 2, chassis_no: 'MLH-WAVE-2402', brand: 'Honda', model_desc: 'Wave 125i', color: 'Blue', status: 'S' },
          { id: 3, chassis_no: 'MLY-NMAX-2403', brand: 'Yamaha', model_desc: 'NMAX 155', color: 'Grey', status: 'N' },
          { id: 4, chassis_no: 'MLH-FORZA-2404', brand: 'Honda', model_desc: 'Forza 350', color: 'Black', status: 'V' },
        ]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่น' }, { key: 'status', label: 'สถานะ' }]} 
        onSelect={(v: any) => { 
          setFormData(p => ({ ...p, chassis_no_old: v.chassis_no })); 
          setSelectedVehicle(v);
          setModal('chassis', false); 
        }} onClose={() => setModal('chassis', false)} />
      </div>
    </div>
  );
};

export default VehicleEditChassisPage;
