import { useState } from 'react';
import { FaFloppyDisk, FaArrowLeft } from 'react-icons/fa6';
import { TbReplace, TbUserCircle, TbCalendarSearch, TbSearch } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { PageHeader, LookupModal } from '../../components';
import type { VehicleEditChassisFormData } from '../types';

const emptyForm: VehicleEditChassisFormData = {
  chassis_no_old: '', chassis_no_new: '',
  sale_type: '', contract_no: '',
  customer_code: '', tax_invoice_no: '',
};

const VehicleEditChassisPage = () => {
  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [formData, setFormData] = useState<VehicleEditChassisFormData>({ ...emptyForm });
  const [modals, setModals] = useState({ chassis: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const handleNew = () => { setFormData({ ...emptyForm }); setViewMode('form'); };

  const handleSubmit = () => {
    if (!formData.chassis_no_old || !formData.chassis_no_new) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขตัวถังเดิมและใหม่', confirmButtonColor: '#10b981' });
      return;
    }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', text: `เปลี่ยนเลขตัวถังจาก ${formData.chassis_no_old} → ${formData.chassis_no_new}`, timer: 2000, showConfirmButton: false });
    setViewMode('dashboard');
  };

  const sideLabel = "w-40 text-right text-[13px] font-bold text-gray-600 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-black text-gray-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all shadow-sm";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  const renderContent = () => {
    switch (viewMode) {
      case 'form':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col h-full bg-white">
              {/* Header */}
              <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
                <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
                  <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
                  <PageHeader icon={TbReplace} title="แก้ไขเลขตัวถัง" breadcrumbs={[{ label: 'Vehicle' }, { label: 'Edit Chassis', active: true }]} />
                </div>
                <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbUserCircle size={18} /></div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">เลขเดิม</span>
                      <span className="text-[12px] font-black text-gray-700 font-mono">{formData.chassis_no_old || '-'}</span>
                    </div>
                  </div>
                  <div className="w-px h-6 bg-gray-200" />
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbCalendarSearch size={18} /></div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">เลขใหม่</span>
                      <span className="text-[12px] font-black text-emerald-600 font-mono">{formData.chassis_no_new || '-'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleSubmit} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึก</button>
                  <button onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-500 transition-all active:scale-95">ออก</button>
                </div>
              </div>

              {/* Form */}
              <div className="flex-1 min-h-0 bg-transparent p-8">
                <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30 max-w-3xl mx-auto">
                  <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6">
                    <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100"><TbReplace size={28} /></div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800">เปลี่ยนหมายเลข ลำตัวถัง</h4>
                      <p className="text-xs text-gray-400 mt-1">เลขตัวถังรถที่ขายหรือโอนย้ายกันแล้ว</p>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <label className={sideLabel}>เลขตัวถังเดิม <span className="text-red-500">*</span></label>
                      <div className="flex-1 flex gap-1.5">
                        <input readOnly value={formData.chassis_no_old} placeholder="เลือกจาก Lookup..." className={`${classicInput} cursor-pointer caret-transparent font-mono`} onClick={() => setModal('chassis', true)} />
                        <button onClick={() => setModal('chassis', true)} className={lookupBtn}>🔍</button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <label className={sideLabel}>เลขตัวถังใหม่ <span className="text-red-500">*</span></label>
                      <input value={formData.chassis_no_new} onChange={e => setFormData(p => ({ ...p, chassis_no_new: e.target.value }))} className={`${classicInput} font-mono border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500/10`} placeholder="ระบุเลขตัวถังใหม่..." />
                    </div>

                    <div className="h-px bg-gray-100 my-2" />

                    <div className="flex items-center gap-4">
                      <label className={sideLabel}>ประเภทการขาย</label>
                      <input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={classicInput} placeholder="ระบุประเภท..." />
                    </div>
                    <div className="flex items-center gap-4">
                      <label className={sideLabel}>เลขที่สัญญา</label>
                      <input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={`${classicInput} font-mono`} placeholder="เลขสัญญา" />
                    </div>
                    <div className="flex items-center gap-4">
                      <label className={sideLabel}>รหัสลูกค้า</label>
                      <input value={formData.customer_code} onChange={e => setFormData(p => ({ ...p, customer_code: e.target.value }))} className={classicInput} placeholder="รหัสลูกค้า" />
                    </div>
                    <div className="flex items-center gap-4">
                      <label className={sideLabel}>เลขใบกำกับภาษี</label>
                      <input value={formData.tax_invoice_no} onChange={e => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className={`${classicInput} font-mono`} placeholder="เลขใบกำกับภาษี" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-600 shadow-sm"><TbReplace size={28} /></div>
                    <div>
                      <h2 className="text-2xl font-black text-gray-800 tracking-tight">แก้ไขเลขตัวถัง</h2>
                      <p className="mt-1 text-sm font-medium text-gray-500">เปลี่ยนเลขตัวถังของรถที่ขายหรือโอนย้ายแล้ว</p>
                    </div>
                  </div>
                  <button onClick={handleNew} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[13px] font-bold hover:bg-emerald-700 transition-all active:scale-95 border border-emerald-500 flex items-center gap-2">+ เปิดหน้าแก้ไข</button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mr-2">เมนูด่วน</span>
                  <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all active:scale-95"><TbSearch size={14} /> สอบถามประวัติ</button>
                </div>
              </div>
            </section>
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-0">
      {renderContent()}
      <LookupModal open={modals.chassis} title="เลือกเลขตัวถังเดิม" data={[]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง' }, { key: 'brand', label: 'ยี่ห้อ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, chassis_no_old: v.chassis_no })); setModal('chassis', false); }} onClose={() => setModal('chassis', false)} />
    </div>
  );
};

export default VehicleEditChassisPage;
