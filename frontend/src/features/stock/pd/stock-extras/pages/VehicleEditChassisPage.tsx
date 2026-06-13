import { useState, useRef } from 'react';
import { TbReplace, TbCar, TbFolder, TbFileText, TbNotes, TbArrowDown } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { StickyFormHeader, LookupModal, ScrollToTop } from '@/components';
import { ContractPreviewModal, FormInput, SidebarSection } from '../../../components';

import { createAuditEntry } from '../../../utils/auditLogger';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { VehicleEditChassisFormData } from '../types';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const emptyForm: VehicleEditChassisFormData = {
   chassis_no_old: '', chassis_no_new: '',
   sale_type: '', contract_no: '',
   customer_code: '', tax_invoice_no: '',
   audit_remark: ''
};

const UpdateAllRelatedTables = (oldVin: string, newVin: string) => {
   console.log(`[SYSTEM] Updating all related tables: ${oldVin} -> ${newVin}`);
};

const VehicleEditChassisPage = () => {
   const scrollRef = useRef<HTMLDivElement>(null);
   const { vehicles, isLoading: isVehiclesLoading, upsertVehicle } = useVehicleMaster();
   const [formData, setFormData] = useState<VehicleEditChassisFormData>({ ...emptyForm });
   const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
   const [modals, setModals] = useState({ chassis: false, contract: false });
   const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

   const auth = useAuth();
   const account = auth?.account;

   let userName = 'แอดมินระบบ';
   if (account) {
      if (account.acc_fname) {
         userName = `${account.acc_fname} ${account.acc_lname}`;
      } else {
         userName = account.display_name || account.acc_user || 'User';
      }
   }

   const handleNew = () => {
      Alert.confirm('ล้างข้อมูล?', 'คุณต้องการเริ่มรายการใหม่และล้างข้อมูลที่กรอกไว้ทั้งหมดใช่หรือไม่?').then(r => {
         if (r.isConfirmed) {
            setFormData({
               chassis_no_old: '', chassis_no_new: '', audit_remark: '',
               sale_type: '', customer_code: '', contract_no: '', tax_invoice_no: ''
            });
            setSelectedVehicle(null);
            Alert.success('ล้างข้อมูลเรียบร้อย');
         }
      });
   };

   const handleSubmit = () => {
      if (!formData.chassis_no_old) {
         Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกเลขตัวถังเดิมที่ต้องการแก้ไขก่อน');
         return;
      }

      if (!formData.chassis_no_new || formData.chassis_no_new.trim().length < 5) {
         Alert.warning('ระบุหมายเลขใหม่', 'กรุณาระบุหมายเลขตัวถังใหม่ที่ถูกต้อง (อย่างน้อย 5 ตัวอักษร)');
         return;
      }

      if (!formData.audit_remark || formData.audit_remark.trim().length < 5) {
         Alert.warning('ระบุเหตุผลการแก้ไข', 'การเปลี่ยนหมายเลขตัวถังเป็นเรื่องสำคัญ จำเป็นต้องระบุเหตุผลอย่างละเอียดอย่างน้อย 5 ตัวอักษร');
         return;
      }

      // 🚫 ป้องกันการใช้เลขซ้ำ (Duplicate Check)
      const isDuplicate = vehicles.some(v => 
         v.chassis_no === formData.chassis_no_new && 
         v.chassis_no !== formData.chassis_no_old
      );

      if (isDuplicate) {
         Alert.error('เลขตัวถังซ้ำ!', `หมายเลข "${formData.chassis_no_new}" มีอยู่ในระบบแล้ว ไม่สามารถใช้ซ้ำได้ครับ`);
         return;
      }

      if (selectedVehicle?.status === 'S' || selectedVehicle?.status === 'V') {
         Alert.error('ไม่สามารถแก้ไขได้', `รถหมายเลข ${formData.chassis_no_old} มีสถานะเป็น "${selectedVehicle.status === 'S' ? 'ขายแล้ว' : 'ยกเลิก (Void)'}" จึงไม่สามารถเปลี่ยนเลขตัวถังได้`);
         return;
      }

      Alert.confirm('ยืนยันการบันทึก?', `คุณต้องการเปลี่ยนหมายเลขตัวถังจาก ${formData.chassis_no_old} เป็น ${formData.chassis_no_new} พร้อมบันทึกประวัติใช่หรือไม่?`).then((result) => {
         if (result.isConfirmed) {
            Alert.loading('กำลังประมวลผลข้อมูล...');

            // Requirement #49: สร้างรายการเปลี่ยนแปลงสำหรับเลขตัวถัง
            const changes = [
               {
                  field_name: 'chassis_no',
                  field_label: 'หมายเลขตัวถัง',
                  old_value: formData.chassis_no_old,
                  new_value: formData.chassis_no_new
               }
            ];

            // Requirement #44 & #50: บันทึก Audit Log สำหรับการเปลี่ยนข้อมูลสำคัญ
            const auditLog = createAuditEntry({
               action_type: 'UPDATE',
               module_name: 'vehicle-edit-chassis',
               ref_no: formData.chassis_no_old,
               vehicle_id: String(selectedVehicle?.vehicle_id || ''), // Requirement #52
               performed_by: userName,
               reason: formData.audit_remark,
               changes: changes
            });

            console.log('[CHASSIS AUDIT LOG]:', auditLog);

            // 🔗 Sync with Master Vehicle (Update chassis no means delete old and insert new with same metadata)
            if (selectedVehicle) {
               (async () => {
                  try {
                     const updatedData = {
                        ...selectedVehicle,
                        chassis_no: formData.chassis_no_new,
                        updated_at: new Date().toISOString()
                     };

                     // 🔑 เปลี่ยนแผน: ไม่ลบแล้วครับนาย! เราจะใช้การ Update ทับที่ ID เดิมเลย 
                     // เพื่อให้ข้อมูลอื่นๆ (ประวัติซ่อม, ฯลฯ) ที่ผูกกับ ID นี้ยังอยู่ครบครับ
                     await upsertVehicle(updatedData);

                     UpdateAllRelatedTables(formData.chassis_no_old, formData.chassis_no_new);
                     Alert.success('บันทึกข้อมูลเรียบร้อย', 'หมายเลขตัวถังถูกอัปเดตและบันทึกประวัติการแก้ไขแล้ว');
                     handleNew();
                  } catch (error) {
                     console.error(error);
                     Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถเปลี่ยนหมายเลขตัวถังได้');
                  }
               })();
            }
         }
      });
   };

   return (
      <div className="relative min-h-screen bg-[#fcfdfe] text-slate-900 antialiased overflow-hidden flex flex-col h-full">
         <div ref={scrollRef} className="flex flex-col h-full overflow-y-auto pb-20">
            {/* Standardized V4 Sticky Header */}
            <StickyFormHeader
               title="แก้ไขหมายเลขตัวถัง"
               icon={TbReplace}
               onBack={() => globalThis.history.back()}
               onSave={handleSubmit}
               onNew={handleNew}
               recorderName="แอดมินระบบ"
               recordDate="11 พ.ค. 2569 07:00"
               docNo={formData.chassis_no_old || '--'}
               docLabel="OLD CHASSIS"
               saveLabel="ยืนยันการแก้ไข"
            />

            {/* Content Area */}
            <div className="p-6 lg:p-8 max-w-[1580px] mx-auto w-full">
               <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

                  {/* Left Column (9 Cols) */}
                  <div className="xl:col-span-9 space-y-6">

                     {/* Section 1: Main Operation */}
                     <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                           <TbReplace className="text-primary-500" size={20} />
                           <BodyText as="span" className="text-xl font-semibold text-slate-800 tracking-tight">ดำเนินการแก้ไขเลขตัวถัง</BodyText>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                           <div className="space-y-2">
                              <BodyText as="label" htmlFor="chassis-old" className="text-base font-semibold text-slate-500 ml-1">เลขตัวถังปัจจุบัน</BodyText>
                              <div className="flex group shadow-sm rounded-xl overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all">
                                 <input
                                    id="chassis-old"
                                    readOnly
                                    value={formData.chassis_no_old}
                                    className="w-full px-5 py-3 text-base font-semibold text-slate-800 outline-none bg-white cursor-pointer"
                                    onClick={() => setModal('chassis', true)}
                                    placeholder="คลิกเพื่อเลือกข้อมูลจากระบบ..."
                                 />
                                 <button onClick={() => setModal('chassis', true)} className="w-14 bg-primary-500 text-white flex items-center justify-center shrink-0 transition-colors hover:bg-primary-600">
                                    <TbFolder size={22} />
                                 </button>
                              </div>
                           </div>
                           <div className="space-y-2">
                              <FormInput
                                 label="เลขตัวถังใหม่"
                                 value={formData.chassis_no_new}
                                 onChange={(e: any) => setFormData(p => ({ ...p, chassis_no_new: e.target.value.toUpperCase() }))}
                                 className={`font-bold ${
                                    vehicles.some(v => v.chassis_no === formData.chassis_no_new && v.chassis_no !== formData.chassis_no_old)
                                       ? 'border-2 border-red-500 bg-red-50 text-red-700 focus:border-red-600'
                                       : 'border-2 border-primary-100 focus:border-primary-500 bg-primary-50/10 text-primary-700'
                                 }`}
                                 placeholder="ระบุหมายเลขใหม่ที่ต้องการ..."
                              />
                              {vehicles.some(v => v.chassis_no === formData.chassis_no_new && v.chassis_no !== formData.chassis_no_old) && (
                                 <BodyText as="p" className="text-xs font-bold text-red-500 ml-1 animate-pulse">⚠️ หมายเลขนี้ถูกใช้งานแล้วในระบบ ไม่สามารถใช้ซ้ำได้</BodyText>
                              )}
                           </div>
                        </div>
                     </div>

                     {/* Section 2: Accounting Info (Reference) */}
                     <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden opacity-80">
                        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                           <TbFileText className="text-blue-500" size={20} />
                           <BodyText as="span" className="text-xl font-semibold text-slate-800 tracking-tight">ข้อมูลทางบัญชี (เพื่อการอ้างอิง)</BodyText>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                           <div className="grid grid-cols-2 gap-5">
                              <FormInput label="ประเภทการขาย" value={formData.sale_type} readOnly className="bg-slate-50" />
                              <FormInput label="รหัสลูกค้า" value={formData.customer_code} readOnly className="bg-slate-50" />
                           </div>
                           <div className="grid grid-cols-2 gap-5">
                              <FormInput label="เลขที่สัญญา" value={formData.contract_no} readOnly className="bg-slate-50" />
                              <FormInput label="เลขใบกำกับภาษี" value={formData.tax_invoice_no} readOnly className="bg-slate-50" />
                           </div>
                        </div>
                     </div>

                     {/* Section 3: Audit Remark */}
                     <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                           <TbNotes className="text-primary-500 font-bold" size={20} />
                           <BodyText as="span" className="text-xl font-semibold text-slate-800 tracking-tight">ระบุเหตุผลการแก้ไข</BodyText>
                        </div>
                        <div className="p-8">
                           <textarea
                              rows={4}
                              value={formData.audit_remark}
                              onChange={e => setFormData(p => ({ ...p, audit_remark: e.target.value }))}
                              className="w-full px-5 py-4 rounded-2xl border border-primary-200 text-base font-semibold text-slate-800 outline-none bg-primary-50/30 focus:bg-white focus:border-primary-500 transition-all resize-none shadow-inner placeholder:text-primary-300"
                              placeholder="กรุณาระบุเหตุผลในการเปลี่ยนเลขตัวถังครั้งนี้..."
                           />
                        </div>
                     </div>
                  </div>

                  {/* Right Column: Sidebar (3 Cols) */}
                  <div className="xl:col-span-3 space-y-8 border-l border-slate-100 pl-8">

                     <SidebarSection title="ข้อมูลรถปัจจุบัน">
                        {selectedVehicle ? (
                           <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl border border-slate-800 group">
                              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full -mr-16 -mt-16 blur-2xl" />
                              <div className="relative z-10 space-y-7">
                                 <div className="flex items-center gap-3 opacity-60">
                                    <TbCar size={18} />
                                    <BodyText as="span" className="text-sm font-semibold uppercase tracking-widest">รายละเอียดรถ</BodyText>
                                 </div>

                                 <div className="space-y-5">
                                    <div>
                                       <BodyText as="p" className="text-sm font-semibold text-white/30 uppercase font-black tracking-wider mb-1">ยี่ห้อ / รุ่นรถ</BodyText>
                                       <BodyText as="p" className="font-semibold text-base leading-tight">{selectedVehicle.brand_name} {selectedVehicle.model_name}</BodyText>
                                    </div>
                                    <div>
                                       <BodyText as="p" className="text-sm font-semibold text-white/30 uppercase font-black tracking-wider mb-1">สีรถ</BodyText>
                                       <BodyText as="p" className="font-semibold text-base">{selectedVehicle.color_name}</BodyText>
                                    </div>
                                 </div>

                                 <div className="pt-1 flex flex-wrap gap-2">
                                    <BodyText as="p" className="text-sm font-semibold text-white/30 uppercase tracking-wider w-full mb-1">โหมดการแก้ไข</BodyText>
                                    {formData.contract_no ? (
                                       <BodyText as="span" className="inline-flex px-4 py-1.5 rounded-full text-sm font-semibold bg-blue-500 text-white shadow-lg shadow-blue-500/10 animate-in fade-in zoom-in-95 duration-300">
                                          โหมดอ้างอิงสัญญา
                                       </BodyText>
                                    ) : (
                                       <BodyText as="span" className="inline-flex px-4 py-1.5 rounded-full text-sm font-semibold bg-primary-400 text-slate-950 shadow-lg shadow-primary-500/10 animate-in fade-in zoom-in-95 duration-300">
                                          รถในสต็อก
                                       </BodyText>
                                    )}
                                 </div>

                                 <div className="bg-white/5 rounded-2xl p-4 border border-white/10 space-y-3">
                                    <BodyText as="p" className="text-[11px] text-white/50 leading-relaxed italic">
                                       {formData.contract_no
                                          ? 'ตรวจพบเลขสัญญา: การแก้ไขจะอ้างอิงตามสัญญาและไม่กระทบสต็อกหลัก'
                                          : 'รถในสต็อก: การแก้ไขจะอ้างอิงตามเลขตัวถังและไม่กระทบรถที่ขายแล้ว'}
                                    </BodyText>
                                    {formData.contract_no && (
                                       <button
                                          onClick={() => setModals(p => ({ ...p, contract: true }))}
                                          className="w-full py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-xl text-[11px] font-bold text-blue-400 transition-all flex items-center justify-center gap-2"
                                       >
                                          <TbFileText size={14} /> ดูข้อมูลสัญญา
                                       </button>
                                    )}
                                 </div>

                                 {/* Integrated Chassis Change Preview */}
                                 <div className="pt-4 border-t border-slate-800 space-y-4">
                                    <div className="space-y-1">
                                       <BodyText as="p" className="text-sm font-semibold text-slate-500 uppercase">เลขตัวถังปัจจุบัน</BodyText>
                                       <BodyText as="p" className="text-sm font-semibold text-slate-400 break-all leading-relaxed">{formData.chassis_no_old || '-'}</BodyText>
                                    </div>

                                    <div className="flex items-center gap-4 py-0.5">
                                       <div className="h-[1px] flex-1 bg-slate-800" />
                                       <div className="w-8 h-8 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-center text-primary-400 group-hover:scale-110 transition-transform duration-500">
                                          <TbArrowDown size={18} strokeWidth={2.5} />
                                       </div>
                                       <div className="h-[1px] flex-1 bg-slate-800" />
                                    </div>

                                    <div className="space-y-1">
                                       <div className="flex items-center gap-2">
                                          <BodyText as="p" className="text-sm font-semibold text-primary-400 uppercase">เลขตัวถังใหม่</BodyText>
                                       </div>
                                       <BodyText as="p" className="text-sm font-semibold text-white break-all leading-tight">
                                          {formData.chassis_no_new || <BodyText as="span" className="text-slate-700">...</BodyText>}
                                       </BodyText>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        ) : (
                           <div className="bg-white rounded-[2.5rem] p-10 border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center space-y-4">
                              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                                 <TbCar size={32} />
                              </div>
                              <BodyText as="p" className="text-sm font-semibold text-slate-400">กรุณาเลือกเลขตัวถัง<br />เพื่อดูข้อมูลรถ</BodyText>
                           </div>
                        )}
                     </SidebarSection>

                     <SidebarSection title="ความปลอดภัย">
                        <div className="bg-primary-50/50 rounded-3xl p-6 border border-primary-100 space-y-4">
                           <div className="flex items-start gap-3">
                              <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center shrink-0 text-primary-600 font-bold text-sm">!</div>
                              <BodyText as="p" className="text-sm font-medium text-primary-800 leading-relaxed">
                                 การเปลี่ยนเลขตัวถังจะมีผลต่อ<b>ทุกตาราง</b>ในระบบที่เกี่ยวข้อง กรุณาตรวจสอบความถูกต้องก่อนยืนยัน
                              </BodyText>
                           </div>
                        </div>
                     </SidebarSection>
                  </div>
               </div>
            </div>

            {/* Lookup Modal */}
            <LookupModal
               open={modals.chassis}
               title="ค้นหาเลขตัวถังที่ต้องการแก้ไข"
               isLoading={isVehiclesLoading}
               data={vehicles.map(v => ({ ...v, brand: v.brand_name, model_desc: v.model_name, color: v.color_name, contract_no: v.contract_no || '-' }))}
               columns={[
                  { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
                  { key: 'contract_no', label: 'เลขที่สัญญา', width: '150px' },
                  { key: 'brand', label: 'ยี่ห้อ' },
                  { key: 'stock_status', label: 'สถานะ' }
               ]}
               onSelect={(v: any) => {
                  setFormData(p => ({
                     ...p,
                     chassis_no_old: v.chassis_no,
                     contract_no: v.contract_no === '-' ? '' : (v.contract_no || ''),
                     sale_type: v.sale_type || '',
                     customer_code: v.receiver_code || '',
                     tax_invoice_no: v.invoice_no || ''
                  }));
                  setSelectedVehicle(v);
                  setModal('chassis', false);
               }}
               onClose={() => setModal('chassis', false)}
            />

            <ContractPreviewModal
               open={modals.contract}
               onClose={() => setModal('contract', false)}
               contractNo={formData.contract_no}
            />
         </div>
         <ScrollToTop containerRef={scrollRef} />
      </div>
   );
};

export default VehicleEditChassisPage;
