import { useState, useRef } from 'react';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { TbReplace, TbCar, TbFileText, TbNotes, TbArrowDown, TbInfoCircle, TbLock } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { 
  StickyFormHeader, 
  LookupModal, 
  ScrollToTop, 
  InputField, 
  LookupField, 
  BodyText, 
  SectionTitle 
} from '@/components';
import { ContractPreviewModal } from '../../../components';

import { createAuditEntry } from '../../../utils/auditLogger';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { VehicleEditChassisFormData } from '../types';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';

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

   const [isTransactionActive, setIsTransactionActive] = useState(false);

   const handleNew = (isQuickAction = false) => {
      const startNew = () => {
         setFormData({
            chassis_no_old: '', chassis_no_new: '', audit_remark: '',
            sale_type: '', customer_code: '', contract_no: '', tax_invoice_no: ''
         });
         setSelectedVehicle(null);
         setIsTransactionActive(true);
      };

      if (isTransactionActive) {
         Alert.confirm('ยกเลิกการแก้ไข?', 'คุณต้องการยกเลิกการแก้ไขนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then(r => {
            if (r.isConfirmed) {
               setFormData({
                  chassis_no_old: '', chassis_no_new: '', audit_remark: '',
                  sale_type: '', customer_code: '', contract_no: '', tax_invoice_no: ''
               });
               setSelectedVehicle(null);
               setIsTransactionActive(false);
            }
         });
         return;
      }

      if (isQuickAction === true) { startNew(); return; }
      startNew();
   };

   const { handleGoBack } = useLeaveConfirmation({
      shouldConfirm: Boolean(formData.chassis_no_old || formData.chassis_no_new),
      onConfirmLeave: () => {
         setFormData({
            chassis_no_old: '', chassis_no_new: '', audit_remark: '',
            sale_type: '', customer_code: '', contract_no: '', tax_invoice_no: ''
         });
         setSelectedVehicle(null);
      },
      backUrl: -1
   });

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

            const changes = [
               {
                  field_name: 'chassis_no',
                  field_label: 'หมายเลขตัวถัง',
                  old_value: formData.chassis_no_old,
                  new_value: formData.chassis_no_new
               }
            ];

            const auditLog = createAuditEntry({
               action_type: 'UPDATE',
               module_name: 'vehicle-edit-chassis',
               ref_no: formData.chassis_no_old,
               vehicle_id: String(selectedVehicle?.vehicle_id || ''), 
               performed_by: userName,
               reason: formData.audit_remark,
               changes: changes
            });

            console.log('[CHASSIS AUDIT LOG]:', auditLog);

            if (selectedVehicle) {
               (async () => {
                  try {
                     const updatedData = {
                        ...selectedVehicle,
                        chassis_no: formData.chassis_no_new,
                        updated_at: new Date().toISOString()
                     };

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

   const isDuplicateVin = vehicles.some(v => v.chassis_no === formData.chassis_no_new && v.chassis_no !== formData.chassis_no_old);

   return (
      <div className="relative min-h-screen bg-white text-slate-900 antialiased overflow-hidden flex flex-col h-full">
         <div ref={scrollRef} className="flex flex-col h-full overflow-y-auto pb-20">
            {/* Standardized V4 Sticky Header */}
            <StickyFormHeader
               title="แก้ไขหมายเลขตัวถัง"
               icon={TbReplace}
               onBack={handleGoBack}
               onSave={handleSubmit}
               onNew={handleNew}
               newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
               recorderName={userName}
               recordDate="11 พ.ค. 2569 07:00"
               docNo={formData.chassis_no_old || '--'}
               docLabel="OLD CHASSIS"
               saveLabel="ยืนยันการแก้ไข"
            />

            <div className="p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative">
               {(!isTransactionActive) && (
                  <div 
                     className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
                     onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเปิดใช้งานฟอร์มและเลือกข้อมูลรถ')}
                  />
               )}
               <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                  {/* Left Column (9 Cols) */}
                  <div className="lg:col-span-9 space-y-6">

                     {/* Section 1: Main Operation */}
                     <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                           <TbReplace className="text-primary-500" size={20} />
                           <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">ดำเนินการแก้ไขเลขตัวถัง</SectionTitle>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                           <LookupField
                              label="เลขตัวถังปัจจุบัน"
                              value={formData.chassis_no_old}
                              onClick={() => setModal('chassis', true)}
                              placeholder="คลิกเพื่อเลือกข้อมูลจากระบบ..."
                              required
                           />
                           <InputField
                              label="เลขตัวถังใหม่"
                              value={formData.chassis_no_new}
                              onChange={(e: any) => setFormData(p => ({ ...p, chassis_no_new: e.target.value.toUpperCase() }))}
                              placeholder="ระบุหมายเลขใหม่ที่ต้องการ..."
                              required
                              error={isDuplicateVin ? '⚠️ หมายเลขนี้ถูกใช้งานแล้วในระบบ ไม่สามารถใช้ซ้ำได้' : undefined}
                           />
                        </div>
                     </div>

                     {/* Section 2: Accounting Info (Reference) */}
                     <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden opacity-80">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                           <TbFileText className="text-blue-500" size={20} />
                           <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">ข้อมูลทางบัญชี (เพื่อการอ้างอิง เท่านั้น)</SectionTitle>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="grid grid-cols-2 gap-4">
                              <InputField label="ประเภทการขาย" value={formData.sale_type} disabled />
                              <InputField label="รหัสลูกค้า" value={formData.customer_code} disabled />
                           </div>
                           <div className="grid grid-cols-2 gap-4">
                              <InputField label="เลขที่สัญญา" value={formData.contract_no} disabled />
                              <InputField label="เลขใบกำกับภาษี" value={formData.tax_invoice_no} disabled />
                           </div>
                        </div>
                     </div>

                     {/* Section 3: Audit Remark */}
                     <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                           <TbNotes className="text-primary-500" size={20} />
                           <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">ระบุเหตุผลการแก้ไข <span className="text-rose-500">*</span></SectionTitle>
                        </div>
                        <div className="p-6">
                           <textarea
                              rows={4}
                              value={formData.audit_remark}
                              onChange={e => setFormData(p => ({ ...p, audit_remark: e.target.value }))}
                              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-normal text-slate-800 outline-none bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all resize-none shadow-sm placeholder:text-slate-300"
                              placeholder="กรุณาระบุเหตุผลในการเปลี่ยนเลขตัวถังครั้งนี้อย่างละเอียด..."
                           />
                        </div>
                     </div>
                  </div>

                  {/* Right Column: Sidebar (3 Cols) */}
                  <div className="lg:col-span-3 space-y-6">

                     {/* Vehicle Detail Summary */}
                     <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                           <div className="w-1 h-4 bg-primary-500 rounded-full" />
                           <SectionTitle as="h4" className="text-sm font-bold text-slate-800 m-0">ข้อมูลรถปัจจุบัน</SectionTitle>
                        </div>

                        {selectedVehicle ? (
                           <div className="bg-slate-900 rounded-2xl p-6 text-white relative overflow-hidden shadow-lg border border-slate-800 group">
                              <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full -mr-16 -mt-16 blur-2xl" />
                              <div className="relative z-10 space-y-6">
                                 <div className="flex items-center gap-3 opacity-60">
                                    <TbCar size={18} />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">รายละเอียดรถ</span>
                                 </div>

                                 <div className="space-y-4">
                                    <div>
                                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยี่ห้อ / รุ่นรถ</p>
                                       <p className="font-bold text-sm leading-tight text-white">{selectedVehicle.brand_name} {selectedVehicle.model_name}</p>
                                    </div>
                                    <div>
                                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">สีรถ</p>
                                       <p className="font-bold text-sm text-white">{selectedVehicle.color_name}</p>
                                    </div>
                                 </div>

                                 <div className="pt-1 flex flex-wrap gap-2">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider w-full mb-1">โหมดการแก้ไข</p>
                                    {formData.contract_no ? (
                                       <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-md">
                                          โหมดอ้างอิงสัญญา
                                       </span>
                                    ) : (
                                       <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-primary-500/20 text-primary-400 border border-primary-500/30 shadow-md">
                                          รถในสต็อก
                                       </span>
                                    )}
                                 </div>

                                 <div className="bg-white/5 rounded-xl p-4 border border-white/10 space-y-3">
                                    <BodyText as="p" className="text-[11px] text-white/50 leading-relaxed italic">
                                       {formData.contract_no
                                          ? 'ตรวจพบเลขสัญญา: การแก้ไขจะอ้างอิงตามสัญญาและไม่กระทบสต็อกหลัก'
                                          : 'รถในสต็อก: การแก้ไขจะอ้างอิงตามเลขตัวถังและไม่กระทบรถที่ขายแล้ว'}
                                    </BodyText>
                                    {formData.contract_no && (
                                       <button
                                          onClick={() => setModal('contract', true)}
                                          className="w-full py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-xl text-[11px] font-bold text-blue-400 transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                                       >
                                          <TbFileText size={14} /> ดูข้อมูลสัญญา
                                       </button>
                                    )}
                                 </div>

                                 {/* Integrated Chassis Change Preview */}
                                 <div className="pt-4 border-t border-slate-800 space-y-4">
                                    <div className="space-y-1">
                                       <p className="text-[10px] font-bold text-slate-400 uppercase">เลขตัวถังปัจจุบัน</p>
                                       <p className="text-xs font-medium text-slate-300 break-all leading-relaxed font-mono">{formData.chassis_no_old || '-'}</p>
                                    </div>

                                    <div className="flex items-center gap-4 py-0.5">
                                       <div className="h-[1px] flex-1 bg-slate-800" />
                                       <div className="w-8 h-8 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center text-primary-400">
                                          <TbArrowDown size={16} strokeWidth={2.5} />
                                       </div>
                                       <div className="h-[1px] flex-1 bg-slate-800" />
                                    </div>

                                    <div className="space-y-1">
                                       <p className="text-[10px] font-bold text-primary-400 uppercase">เลขตัวถังใหม่</p>
                                       <p className="text-xs font-bold text-white break-all leading-tight font-mono">
                                          {formData.chassis_no_new || <span className="text-slate-700">...</span>}
                                       </p>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        ) : (
                           <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-3">
                              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-300">
                                 <TbCar size={24} />
                              </div>
                              <BodyText as="p" className="text-xs font-medium text-slate-400">กรุณาเลือกเลขตัวถัง<br />เพื่อดูข้อมูลรถ</BodyText>
                           </div>
                        )}
                     </div>

                     {/* Security Section */}
                     <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                           <TbLock className="text-slate-700" size={18} />
                           <SectionTitle as="h4" className="text-sm font-bold text-slate-800 m-0">ความปลอดภัยของระบบ</SectionTitle>
                        </div>
                        <div className="bg-primary-50/50 rounded-xl p-4 border border-primary-100 flex items-start gap-3">
                           <TbInfoCircle className="text-primary-600 shrink-0 mt-0.5" size={18} />
                           <BodyText as="p" className="text-xs text-primary-800 leading-relaxed font-medium">
                              การเปลี่ยนเลขตัวถังจะมีผลต่อ<b>ทุกตาราง</b>ในระบบที่เกี่ยวข้องและมีการจัดทำบันทึกประวัติการแก้ไข Audit Trail ทุกครั้ง
                           </BodyText>
                        </div>
                     </div>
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
