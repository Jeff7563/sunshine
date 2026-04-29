import { useState } from 'react';
import { FaFloppyDisk, FaBoxOpen } from 'react-icons/fa6';
import { TbReplace, TbUserCircle, TbCalendarSearch, TbPlus, TbDatabaseImport, TbNotes, TbInfoCircle } from 'react-icons/tb';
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
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [modals, setModals] = useState({ chassis: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const handleNew = () => { 
    setFormData({ ...emptyForm }); 
    setSelectedVehicle(null);
  };

  const UpdateAllRelatedTables = (oldVin: string, newVin: string) => {
    console.log(`[SYSTEM] Updating all related tables: ${oldVin} -> ${newVin}`);
  };

  const handleSubmit = () => {
    if (!formData.chassis_no_old || !formData.chassis_no_new) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกข้อมูล', text: 'กรุณาระบุเลขตัวถังเดิมและใหม่', confirmButtonColor: '#4f46e5' });
      return;
    }

    if (selectedVehicle?.status === 'S' || selectedVehicle?.status === 'V') {
      void Swal.fire({ icon: 'error', title: 'ไม่สามารถแก้ไขได้', text: `รถหมายเลข ${formData.chassis_no_old} มีสถานะเป็น "${selectedVehicle.status === 'S' ? 'ขายแล้ว' : 'ยกเลิก (Void)'}" จึงไม่สามารถเปลี่ยนเลขตัวถังได้`, confirmButtonColor: '#e11d48' });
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

  const sideLabel = "w-36 text-right text-[13px] font-bold text-slate-700 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-[14px] font-bold text-slate-800 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all";
  const lookupBtn = "px-4 bg-gray-50 border border-gray-200 rounded-xl hover:bg-white hover:text-indigo-600 hover:border-indigo-300 flex items-center justify-center transition-all active:scale-95 text-slate-400";

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0 bg-white font-sans text-slate-900 antialiased">
      <div className="flex flex-col h-full overflow-y-auto pb-10">
        {/* Header with Recorder/Date Info */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-5 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4">
            <PageHeader icon={TbReplace} title="แก้ไขเลขตัวถัง (FChgChassis)" breadcrumbs={[{ label: 'เพิ่มเติม' }, { label: 'แก้ไขหมายเลขตัวถัง', active: true }]} />
            <div className="w-px h-8 bg-slate-100 mx-2" />
            <button type="button" onClick={handleNew} className="px-5 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl font-bold text-[13px] flex items-center gap-2 hover:bg-emerald-100 transition-all active:scale-95">
               <TbPlus size={20} /> รายการใหม่
            </button>
          </div>

          {/* Recorder Info (Original Position) */}
          <div className="hidden xl:flex items-center gap-8 shrink-0 mx-4 px-8 py-2.5 bg-slate-50 rounded-2xl border border-slate-100">
             <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-white text-indigo-500 rounded-xl"><TbUserCircle size={20} /></div>
                   <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">ผู้บันทึกแก้ไข</span>
                      <span className="text-[13px] font-bold text-slate-700">Admin_System</span>
                   </div>
                </div>
                <div className="w-px h-6 bg-slate-200" />
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-white text-amber-500 rounded-xl"><TbCalendarSearch size={20} /></div>
                   <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">วันที่บันทึก</span>
                      <span className="text-[13px] font-bold text-slate-700 font-mono">29/04/2026</span>
                   </div>
                </div>
             </div>
          </div>

          <button onClick={handleSubmit} className="px-12 py-4 bg-indigo-600 text-white rounded-[24px] hover:bg-indigo-700 text-[15px] font-bold flex items-center gap-3 transition-all active:scale-95 border border-indigo-700"><TbDatabaseImport size={20} /> ยืนยันการแก้ไข</button>
        </div>

        {/* Content */}
        <div className="p-12">
          <div className="max-w-7xl mx-auto space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-24 gap-y-12">
               
               {/* Left Section: Chassis Swap */}
               <div className="space-y-10">
                  <div className="flex items-center gap-3 pb-4 border-b-2 border-slate-50">
                     <TbReplace size={24} className="text-indigo-600" />
                     <h4 className="text-[17px] font-bold text-slate-900 uppercase tracking-tight">ดำเนินการหลัก</h4>
                  </div>
                  <div className="space-y-8">
                     <div className="space-y-3">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">เลขตัวถังปัจจุบัน (CURRENT)</label>
                        <div className="flex gap-2">
                           <input readOnly value={formData.chassis_no_old} placeholder="เลือกเลขตัวถังจากระบบ..." className={`${classicInput} font-mono bg-indigo-50/20 border-indigo-50 text-indigo-700 cursor-pointer`} onClick={() => setModal('chassis', true)} />
                           <button onClick={() => setModal('chassis', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
                        </div>
                     </div>
                     <div className="flex justify-center py-2"><TbReplace size={28} className="rotate-90 text-slate-200" /></div>
                     <div className="space-y-3">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">เลขตัวถังใหม่ (NEW ID)</label>
                        <input value={formData.chassis_no_new} onChange={e => setFormData(p => ({ ...p, chassis_no_new: e.target.value.toUpperCase() }))} placeholder="ระบุหมายเลขใหม่..." className={`${classicInput} border-emerald-100 focus:border-emerald-500 font-mono text-emerald-700`} />
                     </div>
                  </div>

                  {selectedVehicle && (
                    <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden group">
                       <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-transparent" />
                       <div className="relative z-10 space-y-6">
                          <p className="text-[11px] text-white/40 uppercase font-bold tracking-widest">ข้อมูลรถเบื้องต้น</p>
                          <div className="grid grid-cols-2 gap-8">
                             <div className="space-y-1"><p className="text-white/30 text-[11px] uppercase">ยี่ห้อ / รุ่น</p><p className="font-bold text-[15px]">{selectedVehicle.brand} {selectedVehicle.model_desc}</p></div>
                             <div className="space-y-1"><p className="text-white/30 text-[11px] uppercase">สีรถ</p><p className="font-bold text-[15px]">{selectedVehicle.color}</p></div>
                             <div className="space-y-1"><p className="text-white/30 text-[11px] uppercase">สถานะในระบบ</p><span className={`inline-block px-4 py-1 rounded-full text-[12px] font-bold uppercase ${selectedVehicle.status === 'S' ? 'bg-rose-500 text-white' : 'bg-emerald-400 text-slate-900'}`}>{selectedVehicle.status === 'S' ? 'Sold' : 'Active'}</span></div>
                          </div>
                       </div>
                    </div>
                  )}
               </div>

               {/* Right Section: Accounting */}
               <div className="space-y-10">
                  <div className="flex items-center gap-3 pb-4 border-b-2 border-slate-50">
                     <TbNotes size={24} className="text-slate-500" />
                     <h4 className="text-[17px] font-bold text-slate-900 uppercase tracking-tight">ข้อมูลทางบัญชี</h4>
                  </div>
                  <div className="space-y-6">
                     <div className="flex items-center gap-5"><label className={sideLabel}>ประเภทการขาย</label><input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={classicInput} /></div>
                     <div className="flex items-center gap-5"><label className={sideLabel}>เลขที่สัญญา</label><input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                     <div className="flex items-center gap-5"><label className={sideLabel}>รหัสลูกค้า</label><input value={formData.customer_code} onChange={e => setFormData(p => ({ ...p, customer_code: e.target.value }))} className={classicInput} /></div>
                     <div className="flex items-center gap-5"><label className={sideLabel}>เลขใบกำกับภาษี</label><input value={formData.tax_invoice_no} onChange={e => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className={classicInput} /></div>
                     
                     <div className="pt-8 border-t-2 border-slate-50 space-y-4">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-2 italic">หมายเหตุการแก้ไข (AUDIT REMARK)</label>
                        <textarea rows={4} className={`${classicInput} resize-none h-32 bg-slate-50/50 hover:bg-white transition-all`} placeholder="กรุณาระบุรายละเอียดและเหตุผลในการเปลี่ยนเลขตัวถัง..." />
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Lookup Modal */}
        <LookupModal open={modals.chassis} title="ค้นหาเลขตัวถังที่ต้องการแก้ไข" data={[{ id: 1, chassis_no: 'MLH-PCX-2401', brand: 'Honda', model_desc: 'PCX 160cc', color: 'White', status: 'N' }, { id: 2, chassis_no: 'MLH-WAVE-2402', brand: 'Honda', model_desc: 'Wave 125i', color: 'Blue', status: 'S' }, { id: 3, chassis_no: 'MLY-NMAX-2403', brand: 'Yamaha', model_desc: 'NMAX 155', color: 'Grey', status: 'N' }, { id: 4, chassis_no: 'MLH-FORZA-2404', brand: 'Honda', model_desc: 'Forza 350', color: 'Black', status: 'V' }]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่นรถ' }, { key: 'status', label: 'สถานะ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, chassis_no_old: v.chassis_no })); setSelectedVehicle(v); setModal('chassis', false); }} onClose={() => setModal('chassis', false)} />
      </div>
    </div>
  );
};

export default VehicleEditChassisPage;
