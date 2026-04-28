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
  const [modals, setModals] = useState({ chassis: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const handleNew = () => { setFormData({ ...emptyForm }); };

  const handleSubmit = () => {
    if (!formData.chassis_no_old || !formData.chassis_no_new) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขตัวถังเดิมและใหม่', confirmButtonColor: '#10b981' });
      return;
    }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', text: `เปลี่ยนเลขตัวถังจาก ${formData.chassis_no_old} → ${formData.chassis_no_new}`, timer: 2000, showConfirmButton: false });
    handleNew();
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

        {/* Dashboard-style Form - Flat Style */}
        <div className="flex-1 min-h-0 bg-gray-50/20 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
             <div className="bg-white rounded-[40px] p-12 border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2" />
                
                <div className="relative z-10">
                   <div className="flex items-center gap-4 mb-10 border-b border-gray-50 pb-6">
                      <div className="p-4 bg-blue-50 text-blue-600 rounded-3xl border border-blue-100 shadow-sm"><TbReplace size={32} /></div>
                      <div>
                         <h4 className="text-2xl font-bold text-gray-800 tracking-tight">เปลี่ยนหมายเลขลำตัวถังรถ</h4>
                         <p className="text-sm font-medium text-gray-400 mt-1 uppercase tracking-widest">ดำเนินการสลับหรือแก้ไขเลขตัวถังในระบบ</p>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 gap-10">
                      {/* Section: Main Chassis Swap */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-blue-50/20 p-8 rounded-[32px] border border-blue-50">
                         <div className="space-y-4">
                            <label className="text-[12px] font-semibold text-blue-900/40 uppercase tracking-widest ml-1">เลขตัวถังเดิม (Current)</label>
                            <div className="flex gap-2">
                               <input readOnly value={formData.chassis_no_old} placeholder="เลือกเลขตัวถัง..." className={`${classicInput} cursor-pointer caret-transparent font-mono border-blue-100 bg-white`} onClick={() => setModal('chassis', true)} />
                               <button onClick={() => setModal('chassis', true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                            </div>
                         </div>
                         <div className="space-y-4">
                            <label className="text-[12px] font-semibold text-emerald-900/40 uppercase tracking-widest ml-1">เลขตัวถังใหม่ (New)</label>
                            <input value={formData.chassis_no_new} onChange={e => setFormData(p => ({ ...p, chassis_no_new: e.target.value }))} className={`${classicInput} font-mono border-emerald-100`} placeholder="ระบุเลขที่ต้องการเปลี่ยน..." />
                         </div>
                      </div>

                      {/* Section: Secondary Metadata */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 px-4">
                         <div className="flex items-center gap-4">
                            <label className={sideLabel}>ประเภทการขาย</label>
                            <input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={classicInput} placeholder="ประเภทการขาย" />
                         </div>
                         <div className="flex items-center gap-4">
                            <label className={sideLabel}>เลขที่สัญญา</label>
                            <input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={`${classicInput} font-mono font-semibold text-emerald-600`} />
                         </div>
                         <div className="flex items-center gap-4">
                            <label className={sideLabel}>รหัสลูกค้า</label>
                            <input value={formData.customer_code} onChange={e => setFormData(p => ({ ...p, customer_code: e.target.value }))} className={classicInput} />
                         </div>
                         <div className="flex items-center gap-4">
                            <label className={sideLabel}>เลขใบกำกับภาษี</label>
                            <input value={formData.tax_invoice_no} onChange={e => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className={`${classicInput} font-mono font-semibold text-gray-500`} />
                         </div>
                      </div>

                      <div className="h-px bg-gray-100 mx-4" />

                      {/* Section: Audit Trail */}
                      <div className="px-4">
                         <label className="text-[13px] font-semibold text-gray-400 uppercase tracking-widest ml-1 mb-3 block italic">
                            <TbNotes className="inline mr-1" /> ระบุเหตุผลการแก้ไข (Audit Remark)
                         </label>
                         <textarea rows={3} className={`${classicInput} resize-none font-medium text-[13px] text-gray-500 bg-gray-50/50 leading-relaxed`} placeholder="กรุณาระบุรายละเอียดและสาเหตุในการเปลี่ยนเลขตัวถังครั้งนี้..." />
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>

        <LookupModal open={modals.chassis} title="เลือกเลขตัวถังต้นทาง" data={[]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model', label: 'รุ่นรถ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, chassis_no_old: v.chassis_no })); setModal('chassis', false); }} onClose={() => setModal('chassis', false)} />
      </div>
    </div>
  );
};

export default VehicleEditChassisPage;
