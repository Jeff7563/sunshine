<<<<<<< HEAD
/**
 * หน้า "แก้ไขรายละเอียดรถ" (Edit Vehicle Details)
 * ทำหน้าที่: ใช้สำหรับแก้ไขข้อมูลทางเทคนิคของรถ เช่น เลขเครื่อง, ยี่ห้อ, รุ่น, แบบ, สี, และข้อมูลการแจ้งย้าย
 * ช่วยให้ผู้ใช้งานสามารถปรับปรุงข้อมูลรถในสต็อกให้ถูกต้องตามสภาพจริงหรือเอกสารที่อัปเดต
 */
import { useState } from 'react';
import { FaFloppyDisk, FaBoxOpen } from 'react-icons/fa6';
import { TbEdit, TbPlus, TbSettingsCode, TbLayoutColumns } from 'react-icons/tb';
=======
import { useState, useRef } from 'react';
import { FaFloppyDisk } from 'react-icons/fa6';
import { TbEdit, TbPlus, TbSettingsCode, TbLayoutColumns, TbFolder } from 'react-icons/tb';
>>>>>>> cd9d754057a702096c7e72a96595b6e580124ce3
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
      Alert.toast('บันทึกการแก้ไขสำเร็จ', 'success');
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

   return (
      <div className="   relative min-h-0 bg-white text-slate-900 antialiased overflow-hidden flex flex-col h-full">
         <div ref={scrollRef} className="flex flex-col h-full overflow-y-auto pb-10">
            {/* Header */}
            <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-5 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
               <div className="flex items-center gap-4">
                  <PageHeader icon={TbEdit} title="แก้ไขรายละเอียดรถ (FChgEngno)" breadcrumbs={[{ label: 'เพิ่มเติม' }, { label: 'แก้ไขข้อมูลรถ', active: true }]} />
                  <div className="w-px h-8 bg-slate-100 mx-2" />
                  <button type="button" onClick={handleNew} className="px-5 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl font-bold text-[13px] flex items-center gap-2 hover:bg-emerald-100 transition-all shadow-sm">
                     <TbPlus size={20} /> รายการใหม่
                  </button>
               </div>
               <button onClick={handleSubmit} className="px-10 py-3.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 text-[15px] font-bold flex items-center gap-2 transition-all  shadow-xl shadow-orange-200/50 border border-orange-400"><FaFloppyDisk className="w-5 h-5" /> บันทึกการแก้ไข</button>
            </div>

            {/* Content */}
            <div className="p-12">
               <div className="max-w-7xl mx-auto space-y-16">

                  {/* Main Form Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-20 gap-y-12">

                     {/* Left Column */}
                     <div className="space-y-10">
                        <div className="flex items-center gap-3 pb-4 border-b-2 border-orange-50">
                           <TbLayoutColumns size={24} className="text-orange-500" />
                           <h4 className="text-[16px] font-bold text-slate-800 uppercase tracking-tight">ข้อมูลประจำตัวรถ</h4>
                        </div>
                        <div className="space-y-6">
                           <div className="flex items-center gap-5">
                              <label className={sideLabel}>เลขตัวถัง <span className="text-rose-600">*</span></label>
                              <div className="flex-1 flex">
                                 <input readOnly value={formData.chassis_no} placeholder="ค้นหาใบรับรถ..." className={`${classicInput} bg-orange-50/20 border-orange-50 text-orange-700 cursor-pointer rounded-r-none border-r-0`} onClick={() => setModal('chassis', true)} />
                                 <button onClick={() => setModal('chassis', true)} className={lookupBtn}><TbFolder size={18} /></button>
                              </div>
                           </div>
                           <div className="flex items-center gap-5"><label className={sideLabel}>เลขเครื่อง</label><input value={formData.engine_no} onChange={e => setFormData(p => ({ ...p, engine_no: e.target.value }))} className={`${classicInput}`} /></div>
                           <div className="flex items-center gap-5"><label className={sideLabel}>ยี่ห้อรถ</label>
                              <div className="flex-1 flex"><input value={formData.brand} readOnly className={`${readOnlyInput} rounded-r-none border-r-0`} /><button onClick={() => setModal('brand', true)} className={lookupBtn}><TbFolder size={18} /></button></div>
                           </div>
                           <div className="flex items-center gap-5"><label className={sideLabel}>รุ่น (Model)</label>
                              <div className="flex-1 flex"><input value={formData.model} readOnly className={`${readOnlyInput} rounded-r-none border-r-0`} /><button onClick={() => setModal('model', true)} className={lookupBtn}><TbFolder size={18} /></button></div>
                           </div>
                           <div className="flex items-center gap-5"><label className={sideLabel}>แบบ (Type)</label>
                              <div className="flex-1 flex"><input value={formData.type_code} readOnly className={`${readOnlyInput} rounded-r-none border-r-0`} /><button onClick={() => setModal('type', true)} className={lookupBtn}><TbFolder size={18} /></button></div>
                           </div>
                           <div className="flex items-center gap-5"><label className={sideLabel}>สีรถ (Color)</label>
                              <div className="flex-1 flex"><input value={formData.color} readOnly className={`${readOnlyInput} rounded-r-none border-r-0`} /><button onClick={() => setModal('color', true)} className={lookupBtn}><TbFolder size={18} /></button></div>
                           </div>
                           <div className="flex items-center gap-5">
                              <label className={sideLabel}>สถานะ (N/O)</label>
                              <div className="flex gap-10 px-4">
                                 <label className="flex items-center gap-3 cursor-pointer group"><input type="radio" checked={formData.status === 'N'} onChange={() => setFormData(p => ({ ...p, status: 'N' }))} className="w-5 h-5 text-orange-500 focus:ring-orange-500" /><span className="text-[14px] font-bold text-slate-700">รถใหม่</span></label>
                                 <label className="flex items-center gap-3 cursor-pointer group"><input type="radio" checked={formData.status === 'O'} onChange={() => setFormData(p => ({ ...p, status: 'O' }))} className="w-5 h-5 text-orange-500 focus:ring-orange-500" /><span className="text-[14px] font-bold text-slate-700">รถเก่า</span></label>
                              </div>
                           </div>
                           <div className="flex items-center gap-5"><label className={sideLabel}>รหัสผู้รับรถ</label>
                              <div className="flex-1 flex"><input value={formData.receiver_code} onChange={e => setFormData(p => ({ ...p, receiver_code: e.target.value }))} className={`${classicInput} rounded-r-none border-r-0`} /><button onClick={() => setModal('receiver', true)} className={lookupBtn}><TbFolder size={18} /></button></div>
                           </div>
                        </div>
                     </div>

                     {/* Right Column */}
                     <div className="space-y-10">
                        <div className="flex items-center gap-3 pb-4 border-b-2 border-slate-50">
                           <TbSettingsCode size={24} className="text-slate-500" />
                           <h4 className="text-[16px] font-bold text-slate-800 uppercase tracking-tight">เทคนิคและสัญญา</h4>
                        </div>
                        <div className="space-y-6">
                           <div className="flex items-center gap-5"><label className={sideLabel}>เลขสัญญา</label><input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={`${classicInput} font-bold text-emerald-700 bg-emerald-50/10 border-emerald-100`} /></div>
                           <div className="grid grid-cols-2 gap-6">
                              <div className="flex items-center gap-4"><label className="w-36 text-right text-[12px] font-bold text-slate-700 shrink-0">ประเภทการขาย</label><input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={`${classicInput} text-center`} /></div>
                              <div className="flex items-center gap-4"><label className="w-16 text-right text-[12px] font-bold text-slate-700 shrink-0">เลขไมล์</label><input type="number" value={formData.mileage} onChange={e => setFormData(p => ({ ...p, mileage: e.target.value }))} className={`${classicInput} text-right`} /></div>
                           </div>
                           <div className="grid grid-cols-2 gap-6">
                              <div className="flex items-center gap-4"><label className="w-36 text-right text-[12px] font-bold text-slate-700 shrink-0">ขนาด (ซีซี)</label><input type="number" value={formData.engine_size} onChange={e => setFormData(p => ({ ...p, engine_size: e.target.value }))} className={`${classicInput} text-right`} /></div>
                              <div className="flex items-center gap-4"><label className="w-16 text-right text-[12px] font-bold text-slate-700 shrink-0">กลุ่มสินค้า</label><input value={formData.product_group} onChange={e => setFormData(p => ({ ...p, product_group: e.target.value }))} className={classicInput} /></div>
                           </div>
                           <div className="pt-10 border-t-2 border-slate-50 space-y-6">
                              <div className="grid grid-cols-2 gap-6">
                                 <div className="flex items-center gap-4"><label className="w-36 text-right text-[12px] font-bold text-slate-700 shrink-0">เลขที่แจ้งย้าย</label><input value={formData.transfer_no} onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} className={classicInput} /></div>
                                 <div className="flex items-center gap-4"><label className="w-16 text-right text-[12px] font-bold text-slate-700 shrink-0">วันที่</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>
                              </div>
                              <div className="flex items-center gap-5"><label className={sideLabel}>เลขอ้างอิง</label><input value={formData.ref_no} onChange={e => setFormData(p => ({ ...p, ref_no: e.target.value }))} className={`${classicInput} bg-slate-50/50`} /></div>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Bottom Row: Quality & Legend */}
                  <div className="bg-slate-50/60 rounded-[40px] p-10 border border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-12 shadow-inner">
                     <div className="space-y-8 flex-1">
                        <GradeRadioRow label="เกรด (ขาเข้า)" value={formData.grade_in} onChange={(v) => setFormData(p => ({ ...p, grade_in: v }))} name="grade_in" />
                        <GradeRadioRow label="เกรด (ขาออก)" value={formData.grade_out} onChange={(v) => setFormData(p => ({ ...p, grade_out: v }))} name="grade_out" />
                     </div>
                     <div className="w-px h-28 bg-slate-200 hidden lg:block" />
                     <div className="flex-1">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6 ml-3">Sale Type Legend</p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[13px] font-bold text-slate-700">
                           <div className="flex flex-col items-center gap-1 px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm"><span className="text-orange-500 text-[14px]">C:</span>ขายสด</div>
                           <div className="flex flex-col items-center gap-1 px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm"><span className="text-orange-500 text-[14px]">A:</span>ส่งเอเย่นต์</div>
                           <div className="flex flex-col items-center gap-1 px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm"><span className="text-orange-500 text-[14px]">F:</span>ส่งไฟแนนซ์</div>
                           <div className="flex flex-col items-center gap-1 px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm"><span className="text-orange-500 text-[14px]">H:</span>เช่าซื้อ</div>
                        </div>
                     </div>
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
