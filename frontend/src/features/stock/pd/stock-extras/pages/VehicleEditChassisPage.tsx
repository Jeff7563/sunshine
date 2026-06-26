import { usePresence } from '@/regionAPI/presence/hook';
import { useState } from 'react';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { TbReplace, TbCar, TbArrowDown, TbInfoCircle } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { 
  StickyFormHeader, 
  LookupModal, 
  InputField, 
  LookupField, 
  BodyText, 
  SectionTitle,
  StepFormLayout,
  PageTitle,
  DashboardGridColumn,
  FormField
} from '@/components';
import { ContractPreviewModal, AuditLogTimeline } from '../../../components';

import { createAuditEntry } from '../../../utils/auditLogger';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { VehicleEditChassisFormData } from '../types';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';

const UpdateAllRelatedTables = (oldVin: string, newVin: string) => {
   console.log(`[SYSTEM] Updating all related tables: ${oldVin} -> ${newVin}`);
};

const VehicleEditChassisPage = () => {
   const { vehicles, upsertVehicle } = useVehicleMaster();
   const [formData, setFormData] = useState<VehicleEditChassisFormData>({ 
      chassis_no_old: 'MROAB44D20054321', 
      chassis_no_new: 'MROAB44D20054399', 
      sale_type: 'ขายผ่อน (สด)', 
      contract_no: 'CONT-2023-08-001',
      customer_code: 'CUST-0001', 
      tax_invoice_no: 'TAX-001-992',
      audit_remark: 'ระบุเลขตัวถังผิดพลาดจากเอกสารรับเข้า'
   });
   const [selectedVehicle, setSelectedVehicle] = useState<any>({
      brand_name: 'HONDA',
      model_name: 'CIVIC FC 1.8 EL',
      color_name: 'ขาวมุก',
   });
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

   const [isTransactionActive, setIsTransactionActive] = useState(true);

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
      backUrl: '/stock/extras'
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

   
  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  
  // @ts-expect-error ignore for now
  const _fd = typeof formData !== 'undefined' ? (formData as any) : null;
  const _presenceDocId = _fd ? (_fd.transfer_no || _fd.receive_id || _fd.recall_no || _fd.id || 'new-document') : 'new-document';

  const { users: activeUsers } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );

  return (

      <>
      <StepFormLayout
         header={
            <StickyFormHeader topOffset="top-0" activeUsers={activeUsers}
               title="แก้ไขหมายเลขตัวถัง"
               icon={TbReplace}
               onBack={handleGoBack}
               onSave={handleSubmit}
               recorderName={userName}
               recordDate="11 พ.ค. 2569 07:00"
               docNo={formData.chassis_no_old || '--'}
               docLabel="Document ID"
               saveLabel="บันทึกข้อมูล"
            />
         }
         steps={[
            {
               id: 'chassis',
               title: 'ข้อมูลการแก้ไข',
               subtitle: 'ระบุเลขตัวถังใหม่',
               isActive: true,
               onClick: () => {}
            }
         ]}
         tools={
            <div className="space-y-6">
               {/* Vehicle Detail Summary */}
               <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50/50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                  <div className="flex items-center gap-2 border-b border-gray-50 pb-3 relative z-10">
                     <SectionTitle as="h4" className="text-sm font-bold text-gray-900 m-0 tracking-tight">ข้อมูลรถปัจจุบัน</SectionTitle>
                  </div>

                  {selectedVehicle ? (
                     <div className="relative z-10 space-y-6 pt-2">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                           <TbCar size={20} className="text-blue-500" />
                           <span className="text-[13px] font-bold text-gray-800">รายละเอียดรถ</span>
                        </div>

                        <div className="space-y-4">
                           <div>
                              <p className="text-[13px] font-medium text-gray-500 mb-1">ยี่ห้อ / รุ่นรถ</p>
                              <p className="font-bold text-sm leading-tight text-gray-900">{selectedVehicle.brand_name} {selectedVehicle.model_name}</p>
                           </div>
                           <div>
                              <p className="text-[13px] font-medium text-gray-500 mb-1">สีรถ</p>
                              <p className="font-bold text-sm text-gray-900">{selectedVehicle.color_name}</p>
                           </div>
                        </div>

                        <div className="pt-2 flex flex-wrap gap-2">
                           <p className="text-[13px] font-medium text-gray-500 w-full mb-1">โหมดการแก้ไข</p>
                           {formData.contract_no ? (
                              <span className="inline-flex px-3 py-1.5 rounded-md text-xs font-bold bg-blue-50 text-blue-600 border border-blue-100 shadow-sm">
                                 อ้างอิงสัญญา
                              </span>
                           ) : (
                              <span className="inline-flex px-3 py-1.5 rounded-md text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm">
                                 รถในสต็อก
                              </span>
                           )}
                        </div>

                        {/* Integrated Chassis Change Preview */}
                        <div className="pt-4 border-t border-gray-100 space-y-4">
                           <div className="space-y-1">
                              <p className="text-[13px] font-medium text-gray-500">เลขตัวถังปัจจุบัน</p>
                              <p className="text-sm font-semibold text-gray-600 break-all leading-relaxed font-mono">{formData.chassis_no_old || '-'}</p>
                           </div>

                           <div className="flex items-center gap-3 py-1">
                              <div className="h-[1px] flex-1 bg-gray-100" />
                              <div className="w-8 h-8 bg-slate-50 rounded-md border border-gray-200 flex items-center justify-center text-gray-500">
                                 <TbArrowDown size={18} strokeWidth={2.5} />
                              </div>
                              <div className="h-[1px] flex-1 bg-gray-100" />
                           </div>

                           <div className="space-y-1">
                              <p className="text-[13px] font-medium text-primary-600">เลขตัวถังใหม่</p>
                              <p className="text-sm font-bold text-gray-900 break-all leading-tight font-mono">
                                 {formData.chassis_no_new || <span className="text-gray-400">...</span>}
                              </p>
                           </div>
                        </div>
                     </div>
                  ) : (
                     <div className="bg-white rounded-xl p-6 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-2">
                        <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-300">
                           <TbCar size={20} />
                        </div>
                        <BodyText as="p" className="text-[10px] font-medium text-slate-400">กรุณาเลือกเลขตัวถัง<br />เพื่อดูข้อมูลรถ</BodyText>
                     </div>
                  )}
               </div>

            </div>
         }
      >
         <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
               <div className="flex items-center gap-2 text-zinc-800">
                  <TbReplace className="text-primary-500 w-6 h-6" /> <PageTitle>ดำเนินการแก้ไขเลขตัวถัง</PageTitle>
               </div>
            </div>

            <div className="p-6 lg:p-8 space-y-6">
               {/* Horizontal Chassis Change Banner */}
               <div className="space-y-3">
                  <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-4 md:p-6 flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-50/30 to-transparent pointer-events-none" />
                     
                     <div className="flex-1 w-full flex flex-row items-start gap-3 relative z-10">
                        <span className="px-4 py-2.5 rounded-xl text-[13px] font-bold text-blue-600 bg-white border border-blue-200 shadow-sm whitespace-nowrap mt-0.5">
                           ตัวถังปัจจุบัน
                        </span>
                        <div className="flex-1 min-w-0">
                           <LookupField
                              value={formData.chassis_no_old}
                              onClick={() => setModal('chassis', true)}
                              placeholder="เลือกข้อมูลจากระบบ..."
                              required
                           />
                        </div>
                     </div>

                     <div className="hidden md:flex items-center gap-3 text-blue-400 font-bold text-sm uppercase tracking-widest shrink-0 relative z-10">
                        <div className="w-8 lg:w-16 h-[1px] bg-blue-200"></div>
                        TO
                        <div className="w-8 lg:w-16 h-[1px] bg-blue-200"></div>
                     </div>

                     <div className="flex-1 w-full flex flex-row items-start gap-3 relative z-10">
                        <div className="flex-1 min-w-0">
                           <InputField
                              value={formData.chassis_no_new}
                              onChange={(e: any) => setFormData(p => ({ ...p, chassis_no_new: e.target.value.toUpperCase() }))}
                              placeholder="ระบุหมายเลขใหม่..."
                              required
                              error={isDuplicateVin ? 'หมายเลขนี้ถูกใช้งานแล้ว' : undefined}
                           />
                        </div>
                        <span className="px-4 py-2.5 rounded-xl text-[13px] font-bold text-blue-600 bg-white border border-blue-200 shadow-sm whitespace-nowrap mt-0.5">
                           ตัวถังใหม่
                        </span>
                     </div>
                  </div>

                  {/* Security Warning */}
                  <div className="flex items-start gap-2 px-2">
                     <TbInfoCircle className="text-blue-500 shrink-0 mt-0.5" size={16} />
                     <p className="text-xs text-blue-800/80 leading-relaxed">
                        การเปลี่ยนเลขตัวถังจะมีผลต่อ<b>ทุกตาราง</b>ในระบบที่เกี่ยวข้อง และจะมีการจัดทำบันทึกประวัติการแก้ไข Audit Trail ทุกครั้ง
                     </p>
                  </div>
               </div>

               <div className="space-y-6 lg:space-y-8">
                  
                  <DashboardGridColumn title="ข้อมูลทางบัญชี (เพื่อการอ้างอิง)">
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <InputField label="ประเภทการขาย" value={formData.sale_type} disabled />
                        <InputField label="รหัสลูกค้า" value={formData.customer_code} disabled />
                        <InputField label="เลขที่สัญญา" value={formData.contract_no} disabled />
                        <InputField label="เลขใบกำกับภาษี" value={formData.tax_invoice_no} disabled />
                     </div>
                  </DashboardGridColumn>

                  <DashboardGridColumn title="ระบุเหตุผลการแก้ไข">
                     <FormField label="รายละเอียดเหตุผล (Audit Remark)" required>
                        <textarea
                           rows={4}
                           value={formData.audit_remark}
                           onChange={e => setFormData(p => ({ ...p, audit_remark: e.target.value }))}
                           className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-normal text-slate-800 outline-none bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all resize-none shadow-sm placeholder:text-slate-300"
                           placeholder="กรุณาระบุเหตุผลในการเปลี่ยนเลขตัวถังครั้งนี้อย่างละเอียด..."
                        />
                     </FormField>
                  </DashboardGridColumn>
               </div>
            </div>
         </div>

         {/* Chassis Edit History (Pipeline UI) */}
         {formData.chassis_no_old && (
            <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
               <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6">
                     <TbInfoCircle className="text-primary-500" size={20} />
                     <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">ประวัติการแก้ไขหมายเลขตัวถัง (Chassis Edit History)</SectionTitle>
                  </div>
                  <AuditLogTimeline 
                     logs={[
                        {
                           log_id: '1',
                           action_type: 'UPDATE',
                           module_name: 'vehicle-edit-chassis',
                           ref_no: formData.chassis_no_old,
                           performed_by: userName,
                           performed_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), 
                           reason: 'ระบุเลขตัวถังผิดพลาดจากเอกสารรับเข้า',
                           changes: [
                              { field_name: 'chassis_no', field_label: 'หมายเลขตัวถัง (VIN)', old_value: 'MROAB44D20054321', new_value: formData.chassis_no_old }
                           ]
                        }
                     ]} 
                  />
               </div>
            </div>
         )}
      </StepFormLayout>

            {/* Lookup Modal */}
            <LookupModal
               open={modals.chassis}
               title="ค้นหาเลขตัวถังที่ต้องการแก้ไข"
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
      </>
   );
};

export default VehicleEditChassisPage;
