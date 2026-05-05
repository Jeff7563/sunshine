import { useState, useRef } from 'react';
import { FaFloppyDisk } from 'react-icons/fa6';
import { TbReplace, TbPlus, TbLayoutColumns, TbFolder, TbFileText, TbSettings, TbNotes, TbCar } from 'react-icons/tb';
import { useState } from 'react';
import { FaBoxOpen } from 'react-icons/fa6';
import { TbReplace, TbPlus, TbDatabaseImport, TbNotes } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { PageHeader, LookupModal, ScrollToTop } from '../../components';
import type { VehicleEditChassisFormData } from '../types';

const emptyForm: VehicleEditChassisFormData = {
   chassis_no_old: '', chassis_no_new: '',
   sale_type: '', contract_no: '',
   customer_code: '', tax_invoice_no: '',
};

const VehicleEditChassisPage = () => {
   const scrollRef = useRef<HTMLDivElement>(null);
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
         Alert.warning('กรุณากรอกข้อมูล', 'กรุณาระบุเลขตัวถังเดิมและใหม่');
         return;
      }

      if (selectedVehicle?.status === 'S' || selectedVehicle?.status === 'V') {
         Alert.error('ไม่สามารถแก้ไขได้', `รถหมายเลข ${formData.chassis_no_old} มีสถานะเป็น "${selectedVehicle.status === 'S' ? 'ขายแล้ว' : 'ยกเลิก (Void)'}" จึงไม่สามารถเปลี่ยนเลขตัวถังได้`);
         return;
      }

      Alert.confirm('ยืนยันการเปลี่ยนเลขตัวถัง?', `ระบบจะทำการอัปเดตข้อมูลเลขตัวถังทุกตารางที่เกี่ยวข้อง (${formData.chassis_no_old} → ${formData.chassis_no_new})`).then((result) => {
         if (result.isConfirmed) {
            UpdateAllRelatedTables(formData.chassis_no_old, formData.chassis_no_new);
            Alert.success('บันทึกสำเร็จ');
            handleNew();
         }
      });
   };

   const SidebarSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
      <div className="space-y-4">
         <div className="flex items-center gap-2.5 px-1">
            <div className="w-1 h-5 bg-orange-500 rounded-full" />
            <h4 className="text-base font-semibold text-slate-800 tracking-tight">{title}</h4>
         </div>
         <div className="space-y-3">
            {children}
         </div>
      </div>
   );

   const SidebarButton = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
      <button
         onClick={onClick}
         className={`w-full flex items-center gap-4 px-6 py-4 rounded-3xl transition-all duration-300 relative overflow-hidden
            ${active
               ? 'bg-slate-950 text-white shadow-xl shadow-slate-200'
               : 'bg-white text-slate-500 border border-slate-100 hover:border-orange-200 hover:bg-orange-50/30'}`}
      >
         {active && (
            <div className="w-1.5 h-5 bg-orange-500 rounded-full shrink-0" />
         )}
         <span className={`text-base font-semibold tracking-tight ${!active ? 'pl-5.5' : ''}`}>{label}</span>
      </button>
   );

   return (
      <div className="relative min-h-screen bg-[#fcfdfe] text-slate-900 antialiased overflow-hidden flex flex-col h-full">
         <div ref={scrollRef} className="flex flex-col h-full overflow-y-auto pb-20">
            {/* Page Header V4 */}
            <div className="bg-white border-b border-slate-100 px-6 lg:px-8 py-5">
               <PageHeader
                  icon={TbReplace}
                  title="แก้ไขหมายเลขตัวถัง"
                  onBack={() => window.history.back()}
                  extra={
                     <div className="flex items-center gap-3">
                        <button onClick={handleNew} className="px-6 py-2.5 border-2 border-orange-200 bg-orange-50/50 rounded-xl text-sm font-bold text-orange-600 hover:bg-orange-50 transition-all flex items-center gap-2">
                           <TbPlus size={18} /> เริ่มรายการใหม่
                        </button>
                        <button onClick={handleSubmit} className="px-8 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 text-sm font-bold shadow-lg shadow-orange-200/50 transition-all flex items-center gap-2">
                           <FaFloppyDisk size={18} /> ยืนยันการแก้ไข
                        </button>
                     </div>
                  }
               />
            </div>

            {/* Compact Content Area */}
            <div className="p-6 lg:p-8 max-w-[1580px] mx-auto w-full">
               <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

                  {/* Left Column: Form Content (9 Cols) */}
                  <div className="xl:col-span-9 space-y-6">

                     {/* Section 1: Main Chassis Operation */}
                     <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                           <TbReplace className="text-orange-500" size={20} />
                           <span className="text-base font-semibold text-slate-800 tracking-tight">ดำเนินการแก้ไขเลขตัวถัง</span>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">เลขตัวถังปัจจุบัน (Old Chassis)</label>
                              <div className="flex group shadow-sm rounded-xl overflow-hidden border border-slate-200 focus-within:border-orange-500 transition-all">
                                 <input readOnly value={formData.chassis_no_old} className="w-full px-5 py-3 text-base font-semibold text-slate-800 outline-none bg-white cursor-pointer" onClick={() => setModal('chassis', true)} placeholder="คลิกเพื่อเลือกข้อมูลจากระบบ..." />
                                 <button onClick={() => setModal('chassis', true)} className="w-14 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-orange-600"><TbFolder size={22} /></button>
                              </div>
                           </div>
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1 text-emerald-600">เลขตัวถังใหม่ (New Chassis)</label>
                              <input value={formData.chassis_no_new} onChange={e => setFormData(p => ({ ...p, chassis_no_new: e.target.value.toUpperCase() }))} className="w-full px-5 py-3 rounded-xl border-2 border-emerald-100 text-base font-bold text-emerald-700 outline-none focus:border-emerald-500 bg-emerald-50/10 transition-all shadow-sm" placeholder="ระบุหมายเลขใหม่ที่ต้องการ..." />
                           </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Section 2: Accounting Info */}
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                           <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                              <TbFileText className="text-blue-500" size={20} />
                              <span className="text-base font-semibold text-slate-800 tracking-tight">ข้อมูลทางบัญชี</span>
                           </div>
                           <div className="p-8 space-y-5">
                              <div className="grid grid-cols-2 gap-5">
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">ประเภทการขาย</label>
                                    <input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">รหัสลูกค้า</label>
                                    <input value={formData.customer_code} onChange={e => setFormData(p => ({ ...p, customer_code: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                              </div>
                              <div className="space-y-2">
                                 <label className="text-base font-semibold text-slate-500 ml-1">เลขที่สัญญา</label>
                                 <input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                              </div>
                              <div className="space-y-2">
                                 <label className="text-base font-semibold text-slate-500 ml-1">เลขใบกำกับภาษี</label>
                                 <input value={formData.tax_invoice_no} onChange={e => setFormData(p => ({ ...p, tax_invoice_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                              </div>
                           </div>
                        </div>

                        {/* Section 3: Audit Remark */}
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                           <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                              <TbNotes className="text-slate-500" size={20} />
                              <span className="text-base font-semibold text-slate-800 tracking-tight">หมายเหตุการแก้ไข</span>
                           </div>
                           <div className="p-8">
                              <div className="space-y-2">
                                 <label className="text-base font-semibold text-slate-500 ml-1">Audit Remark</label>
                                 <textarea rows={6} className="w-full px-5 py-4 rounded-2xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-slate-50/30 focus:bg-white focus:border-orange-500 transition-all resize-none shadow-inner" placeholder="ระบุเหตุผลในการเปลี่ยนเลขตัวถัง..." />
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Right Column: Sidebar (3 Cols) */}
                  <div className="xl:col-span-3 space-y-8 border-l border-slate-100 pl-8">
                     
                     <SidebarSection title="ข้อมูลรถปัจจุบัน">
                        {selectedVehicle ? (
                           <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                              <div className="relative z-10 space-y-6">
                                 <div className="flex items-center gap-3 opacity-60">
                                    <TbCar size={18} />
                                    <span className="text-[11px] font-bold uppercase tracking-widest">Selected Vehicle</span>
                                 </div>
                                 <div className="space-y-5">
                                    <div>
                                       <p className="text-white/30 text-[11px] uppercase font-bold tracking-wider mb-1">ยี่ห้อ / รุ่นรถ</p>
                                       <p className="font-bold text-lg leading-tight">{selectedVehicle.brand} {selectedVehicle.model_desc}</p>
                                    </div>
                                    <div>
                                       <p className="text-white/30 text-[11px] uppercase font-bold tracking-wider mb-1">สีรถ</p>
                                       <p className="font-bold text-lg">{selectedVehicle.color}</p>
                                    </div>
                                    <div className="pt-2">
                                       <p className="text-white/30 text-[11px] uppercase font-bold tracking-wider mb-2">สถานะระบบ</p>
                                       <span className={`inline-flex px-4 py-1.5 rounded-full text-[12px] font-black uppercase shadow-lg shadow-black/20 ${selectedVehicle.status === 'S' ? 'bg-rose-500 text-white' : 'bg-emerald-400 text-slate-950'}`}>
                                          {selectedVehicle.status === 'S' ? 'Sold Out' : 'Active Stock'}
                                       </span>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        ) : (
                           <div className="bg-white rounded-[2.5rem] p-10 border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center space-y-4">
                              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                                 <TbCar size={32} />
                              </div>
                              <p className="text-sm font-semibold text-slate-400">กรุณาเลือกเลขตัวถัง<br/>เพื่อดูข้อมูลรถ</p>
                           </div>
                        )}
                     </SidebarSection>

                     <SidebarSection title="ความปลอดภัย">
                        <div className="bg-orange-50/50 rounded-3xl p-6 border border-orange-100 space-y-4">
                           <div className="flex items-start gap-3">
                              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center shrink-0 text-orange-600 font-bold text-sm">!</div>
                              <p className="text-sm font-medium text-orange-800 leading-relaxed">
                                 การเปลี่ยนเลขตัวถังจะมีผลต่อ<b>ทุกตาราง</b>ในระบบที่เกี่ยวข้อง กรุณาตรวจสอบความถูกต้องก่อนยืนยัน
                              </p>
                           </div>
                        </div>
                     </SidebarSection>
                  </div>
               </div>
            </div>

            {/* Lookup Modal */}
            <LookupModal open={modals.chassis} title="ค้นหาเลขตัวถังที่ต้องการแก้ไข" data={[{ id: 1, chassis_no: 'MLH-PCX-2401', brand: 'Honda', model_desc: 'PCX 160cc', color: 'White', status: 'N' }, { id: 2, chassis_no: 'MLH-WAVE-2402', brand: 'Honda', model_desc: 'Wave 125i', color: 'Blue', status: 'S' }, { id: 3, chassis_no: 'MLY-NMAX-2403', brand: 'Yamaha', model_desc: 'NMAX 155', color: 'Grey', status: 'N' }, { id: 4, chassis_no: 'MLH-FORZA-2404', brand: 'Honda', model_desc: 'Forza 350', color: 'Black', status: 'V' }]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่นรถ' }, { key: 'status', label: 'สถานะ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, chassis_no_old: v.chassis_no })); setSelectedVehicle(v); setModal('chassis', false); }} onClose={() => setModal('chassis', false)} />
         </div>
         <ScrollToTop containerRef={scrollRef} />
      </div>
   );
};

export default VehicleEditChassisPage;
