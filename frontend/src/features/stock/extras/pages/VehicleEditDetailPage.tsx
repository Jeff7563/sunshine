/**
 * หน้า "แก้ไขรายละเอียดรถ" (Edit Vehicle Details)
 * ทำหน้าที่: ใช้สำหรับแก้ไขข้อมูลทางเทคนิคของรถ เช่น เลขเครื่อง, ยี่ห้อ, รุ่น, แบบ, สี, และข้อมูลการแจ้งย้าย
 * ช่วยให้ผู้ใช้งานสามารถปรับปรุงข้อมูลรถในสต็อกให้ถูกต้องตามสภาพจริงหรือเอกสารที่อัปเดต
 */
import { useState, useRef } from 'react';
import { FaFloppyDisk } from 'react-icons/fa6';
import { TbEdit, TbPlus, TbSettingsCode, TbLayoutColumns, TbFolder, TbCar, TbFileText, TbSettings } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { PageHeader, LookupModal, ScrollToTop } from '../../components';
import type { VehicleEditDetailFormData } from '../types';

const emptyForm: VehicleEditDetailFormData = {
   chassis_no: '', engine_no: '', brand: '', model: '', type_code: '',
   color: '', engine_size: '', contract_no: '', product_group: '',
   status: '', sale_type: '', new_engine_no: '',
   key_no: '', vin_no: '', vehicle_registration: '', sale_date: '',
   grade: '', grade_in: '', grade_out: '',
   receiver_code: '', mileage: '0', ref_no: '', transfer_no: '', transfer_date: ''
};

const VehicleEditDetailPage = () => {
   const scrollRef = useRef<HTMLDivElement>(null);
   const [formData, setFormData] = useState<VehicleEditDetailFormData>({
      ...emptyForm,
      status: 'N',
      grade_in: 'A',
      grade_out: 'B',
      sale_type: 'C'
   });
   const [modals, setModals] = useState({ chassis: false, brand: false, model: false, type: false, color: false, receiver: false });
   const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

   const handleNew = () => {
      setFormData({ ...emptyForm, status: 'N', grade_in: 'A', grade_out: 'B', sale_type: 'C' });
   };

   const handleSubmit = () => {
      if (!formData.chassis_no) {
         Alert.warning('กรุณาเลือกข้อมูลรถ', 'กรุณาระบุเลขตัวถังที่ต้องการแก้ไข');
         return;
      }
      Alert.success('บันทึกการแก้ไขสำเร็จ');
      handleNew();
   };

   const sideLabel = "w-36 text-right text-base font-semibold text-slate-700 tracking-tight shrink-0";
   const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-[14px] font-bold text-slate-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all";
   const readOnlyInput = "w-full px-4 py-2.5 rounded-xl border border-gray-100 text-[14px] font-bold text-slate-500 bg-gray-50/50 outline-none cursor-default";
   const lookupBtn = "w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0";

   const GradeRadioRow = ({ label, value, onChange, name }: { label: string, value: string, onChange: (v: string) => void, name: string }) => (
      <div className="flex items-center gap-6">
         <label className="w-28 text-right text-[12px] font-bold text-slate-500 tracking-wide shrink-0">{label}</label>
         <div className="flex gap-2">
            {['A+', 'A', 'B', 'C', 'D'].map((g) => (
               <label key={g} className={`w-14 h-10 flex items-center justify-center rounded-xl border-2 transition-all cursor-pointer select-none
                ${value === g
                     ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-100'
                     : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300 hover:bg-slate-50'}`}>
                  <input type="radio" name={name} value={g} checked={value === g} onChange={() => onChange(g)} className="hidden" />
                  <span className="text-[13px] font-bold">{g}</span>
               </label>
            ))}
         </div>
      </div>
   );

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
                  icon={TbEdit}
                  title="แก้ไขรายละเอียดรถ"
                  onBack={() => window.history.back()}
                  extra={
                     <div className="flex items-center gap-3">
                        <button onClick={handleNew} className="px-6 py-2.5 border-2 border-orange-200 bg-orange-50/50 rounded-xl text-sm font-bold text-orange-600 hover:bg-orange-50 transition-all flex items-center gap-2">
                           <TbPlus size={18} /> เริ่มรายการใหม่
                        </button>
                        <button onClick={handleSubmit} className="px-8 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 text-sm font-bold shadow-lg shadow-orange-200/50 transition-all flex items-center gap-2">
                           <FaFloppyDisk size={18} /> บันทึกข้อมูล
                        </button>
                     </div>
                  }
               />
            </div>

            {/* Compact Content Area */}
            <div className="p-6 lg:p-8 max-w-[1580px] mx-auto w-full">
               <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

                  {/* Left Column: Dense Form (9 Cols) */}
                  <div className="xl:col-span-9 space-y-6">
                     
                     {/* Category 1: Transfer Info (Top Header Section - 3 Cols) */}
                     <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                           <TbLayoutColumns className="text-orange-500" size={20} />
                           <span className="text-base font-semibold text-slate-800 tracking-tight">ข้อมูลการแจ้งย้าย</span>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">เลขที่แจ้งย้าย</label>
                              <input value={formData.transfer_no} onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm focus:border-orange-500 transition-all" />
                           </div>
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">เลขอ้างอิง</label>
                              <input value={formData.ref_no} onChange={e => setFormData(p => ({ ...p, ref_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm focus:border-orange-500 transition-all" />
                           </div>
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">วันที่แจ้งย้าย</label>
                              <input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm focus:border-orange-500 transition-all" />
                           </div>
                        </div>
                     </div>

                     {/* Category 2: Vehicle Identity (Dense 3-Column Grid) */}
                     <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                           <TbCar className="text-orange-500" size={20} />
                           <span className="text-base font-semibold text-slate-800 tracking-tight">ข้อมูลหลักของรถ</span>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">เลขตัวถัง <span className="text-rose-500">*</span></label>
                              <div className="flex group shadow-sm rounded-xl overflow-hidden border border-slate-200 focus-within:border-orange-500 transition-all">
                                 <input readOnly value={formData.chassis_no} className="w-full px-5 py-3 text-base font-semibold text-slate-800 outline-none bg-white cursor-pointer" onClick={() => setModal('chassis', true)} />
                                 <button onClick={() => setModal('chassis', true)} className="w-14 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-orange-600"><TbFolder size={22} /></button>
                              </div>
                           </div>
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">เลขเครื่องยนต์</label>
                              <input value={formData.engine_no} onChange={e => setFormData(p => ({ ...p, engine_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none focus:border-orange-500 bg-white transition-all shadow-sm" />
                           </div>
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">ยี่ห้อรถ</label>
                              <div className="flex group shadow-sm rounded-xl overflow-hidden border border-slate-100 bg-slate-50/30">
                                 <input readOnly value={formData.brand} className="w-full px-5 py-3 text-base font-semibold text-slate-500 outline-none bg-transparent" />
                                 <button onClick={() => setModal('brand', true)} className="w-14 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-orange-600"><TbFolder size={22} /></button>
                              </div>
                           </div>
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">รุ่น (Model)</label>
                              <div className="flex group shadow-sm rounded-xl overflow-hidden border border-slate-100 bg-slate-50/30">
                                 <input readOnly value={formData.model} className="w-full px-5 py-3 text-base font-semibold text-slate-500 outline-none bg-transparent" />
                                 <button onClick={() => setModal('model', true)} className="w-14 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-orange-600"><TbFolder size={22} /></button>
                              </div>
                           </div>
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">แบบ (Type)</label>
                              <div className="flex group shadow-sm rounded-xl overflow-hidden border border-slate-100 bg-slate-50/30">
                                 <input readOnly value={formData.type_code} className="w-full px-5 py-3 text-base font-semibold text-slate-500 outline-none bg-transparent" />
                                 <button onClick={() => setModal('type', true)} className="w-14 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-orange-600"><TbFolder size={22} /></button>
                              </div>
                           </div>
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">สีรถ (Color)</label>
                              <div className="flex group shadow-sm rounded-xl overflow-hidden border border-slate-100 bg-slate-50/30">
                                 <input readOnly value={formData.color} className="w-full px-5 py-3 text-base font-semibold text-slate-500 outline-none bg-transparent" />
                                 <button onClick={() => setModal('color', true)} className="w-14 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-orange-600"><TbFolder size={22} /></button>
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Category 3: Sales & Contract */}
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                           <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                              <TbFileText className="text-blue-500" size={20} />
                              <span className="text-base font-semibold text-slate-800 tracking-tight">สัญญาและการขาย</span>
                           </div>
                           <div className="p-8 space-y-5">
                              <div className="grid grid-cols-2 gap-5">
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">ประเภทการขาย</label>
                                    <select value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm focus:border-orange-500 transition-all">
                                       <option value="C">C - ขายสด</option>
                                       <option value="A">A - ส่งเอเย่นต์</option>
                                       <option value="F">F - ส่งไฟแนนซ์</option>
                                       <option value="H">H - เช่าซื้อ</option>
                                    </select>
                                 </div>
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">วันที่ขาย</label>
                                    <input type="date" value={formData.sale_date} onChange={e => setFormData(p => ({ ...p, sale_date: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                              </div>
                              <div className="grid grid-cols-2 gap-5">
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">เลขที่สัญญา</label>
                                    <input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">รหัสผู้รับรถ</label>
                                    <div className="flex group shadow-sm rounded-xl overflow-hidden border border-slate-200 focus-within:border-orange-500 transition-all">
                                       <input readOnly value={formData.receiver_code} className="w-full px-5 py-3 text-base font-semibold text-slate-800 outline-none bg-white" />
                                       <button onClick={() => setModal('receiver', true)} className="w-14 bg-orange-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-orange-600"><TbFolder size={22} /></button>
                                    </div>
                                 </div>
                              </div>
                              <div className="space-y-2">
                                 <label className="text-base font-semibold text-slate-500 ml-1">กลุ่มสินค้า</label>
                                 <input value={formData.product_group} onChange={e => setFormData(p => ({ ...p, product_group: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                              </div>
                           </div>
                        </div>

                        {/* Category 4: Technical & Registration */}
                        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                           <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                              <TbSettings className="text-emerald-500" size={20} />
                              <span className="text-base font-semibold text-slate-800 tracking-tight">เทคนิคและทะเบียน</span>
                           </div>
                           <div className="p-8 space-y-5">
                              <div className="grid grid-cols-2 gap-5">
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">VIN NO.</label>
                                    <input value={formData.vin_no} onChange={e => setFormData(p => ({ ...p, vin_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">เลขทะเบียนรถ</label>
                                    <input value={formData.vehicle_registration} onChange={e => setFormData(p => ({ ...p, vehicle_registration: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                              </div>
                              <div className="grid grid-cols-2 gap-5">
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">เลขที่กุญแจ</label>
                                    <input value={formData.key_no} onChange={e => setFormData(p => ({ ...p, key_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">เลขไมล์</label>
                                    <input type="number" value={formData.mileage} onChange={e => setFormData(p => ({ ...p, mileage: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                              </div>
                              <div className="grid grid-cols-2 gap-5">
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">ขนาดเครื่องยนต์</label>
                                    <input value={formData.engine_size} onChange={e => setFormData(p => ({ ...p, engine_size: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                                 <div className="space-y-2">
                                    <label className="text-base font-semibold text-slate-500 ml-1">เลขเครื่องยนต์ใหม่</label>
                                    <input value={formData.new_engine_no} onChange={e => setFormData(p => ({ ...p, new_engine_no: e.target.value }))} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm" />
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Right Column: Compact Sidebar (3 Cols) */}
                  <div className="xl:col-span-3 space-y-8 border-l border-slate-100 pl-8">

                     <SidebarSection title="สถานะรถ">
                        <div className="space-y-3">
                           <SidebarButton label="รถใหม่ (N)" active={formData.status === 'N'} onClick={() => setFormData(p => ({ ...p, status: 'N' }))} />
                           <SidebarButton label="รถเก่า (O)" active={formData.status === 'O'} onClick={() => setFormData(p => ({ ...p, status: 'O' }))} />
                        </div>
                     </SidebarSection>

                     <SidebarSection title="การจัดการเกรดรถ">
                        <div className="space-y-6">
                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">เกรดขาเข้า</label>
                              <select
                                 value={formData.grade_in}
                                 onChange={(e) => setFormData(p => ({ ...p, grade_in: e.target.value }))}
                                 className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm focus:border-orange-500 transition-all appearance-none cursor-pointer"
                                 style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2394a3b8\' stroke-width=\'2.5\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M19.5 8.25l-7.5 7.5-7.5-7.5\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1.25rem center', backgroundSize: '1.2rem' }}
                              >
                                 <option value="">-- เลือกเกรด --</option>
                                 {['A+', 'A', 'B', 'C', 'D'].map(g => (
                                    <option key={g} value={g}>เกรด {g}</option>
                                 ))}
                              </select>
                           </div>

                           <div className="space-y-2">
                              <label className="text-base font-semibold text-slate-500 ml-1">เกรดขาออก</label>
                              <select
                                 value={formData.grade_out}
                                 onChange={(e) => setFormData(p => ({ ...p, grade_out: e.target.value }))}
                                 className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 text-base font-semibold text-slate-800 outline-none bg-white shadow-sm focus:border-orange-500 transition-all appearance-none cursor-pointer"
                                 style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2394a3b8\' stroke-width=\'2.5\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M19.5 8.25l-7.5 7.5-7.5-7.5\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1.25rem center', backgroundSize: '1.2rem' }}
                              >
                                 <option value="">-- เลือกเกรด --</option>
                                 {['A+', 'A', 'B', 'C', 'D'].map(g => (
                                    <option key={g} value={g}>เกรด {g}</option>
                                 ))}
                              </select>
                           </div>
                        </div>
                     </SidebarSection>

                     <SidebarSection title="Sale Type Legend">
                        <div className="bg-slate-50/50 rounded-[2rem] p-6 border border-slate-100 space-y-4">
                           {[
                              { k: 'C', l: 'ขายสด' }, { k: 'A', l: 'ส่งเอเย่นต์' },
                              { k: 'F', l: 'ส่งไฟแนนซ์' }, { k: 'H', l: 'เช่าซื้อ' }
                           ].map(s => (
                              <div key={s.k} className="flex items-center gap-4 group">
                                 <div className="w-10 h-10 flex items-center justify-center bg-white rounded-xl border border-slate-200 text-base font-black text-orange-500 shadow-sm group-hover:scale-110 transition-transform">{s.k}</div>
                                 <span className="text-base font-semibold text-slate-600 tracking-tight">{s.l}</span>
                              </div>
                           ))}
                        </div>
                     </SidebarSection>
                  </div>
               </div>
            </div>

            {/* Lookup Modals */}
            <LookupModal open={modals.chassis} title="ค้นหาและเลือกใบรับรถ" data={[{ id: 1, chassis_no: 'MLH-PCX-2401', brand: 'Honda', model: 'PCX 160cc', color: 'White', status: 'N', warehouse_name: 'คลังหลัก (HQ)' }]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model', label: 'รุ่นรถ' }, { key: 'status', label: 'สถานะ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, chassis_no: v.chassis_no, brand: v.brand || '', model: v.model || '', color: v.color || '', engine_no: v.engine_no || '' })); setModal('chassis', false); }} onClose={() => setModal('chassis', false)} />
            <LookupModal open={modals.brand} title="เลือกยี่ห้อรถ" data={[]} columns={[{ key: 'name', label: 'ยี่ห้อ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, brand: v.name })); setModal('brand', false); }} onClose={() => setModal('brand', false)} />
            <LookupModal open={modals.model} title="เลือกรุ่นรถ" data={[]} columns={[{ key: 'name', label: 'รุ่น' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, model: v.name })); setModal('model', false); }} onClose={() => setModal('model', false)} />
            <LookupModal open={modals.color} title="เลือกสีรถ" data={[]} columns={[{ key: 'name', label: 'สี' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, color: v.name })); setModal('color', false); }} onClose={() => setModal('color', false)} />
            <LookupModal open={modals.type} title="เลือกแบบรถ" data={[]} columns={[{ key: 'name', label: 'แบบ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, type_code: v.name })); setModal('type', false); }} onClose={() => setModal('type', false)} />
            <LookupModal open={modals.receiver} title="เลือกผู้รับรถ" data={[]} columns={[{ key: 'code', label: 'รหัสพนักงาน' }, { key: 'name', label: 'ชื่อ-นามสกุล' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, receiver_code: v.code })); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
         </div>
         <ScrollToTop containerRef={scrollRef} />
      </div>

   );
};

export default VehicleEditDetailPage;
