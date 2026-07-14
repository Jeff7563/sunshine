import { usePresence, getPresenceUserName } from '@/regionAPI/presence';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { TbReplace, TbInfoCircle } from 'react-icons/tb';
import { RecordCreatorInfo, StockStickyFormHeader, ContractPreviewModal, AuditLogTimeline } from '@/features/stock/components';
import { Alert } from '@/utils/alerts/sweetalert';
import {
  LookupModal,
  InputField,
  LookupField,
  StepFormLayout,
  DashboardGridColumn,
  FormField
} from '@/components';
import { TbClockBolt } from 'react-icons/tb';

import { createAuditEntry, getAuditLogs } from '@/utils/audit/auditLogger';
import { useAuth } from '@/regionAPI/auth/useAuth';
import type { VehicleEditChassisFormData } from '@/regionAPI/st/st_stock_extras/types';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';

const UpdateAllRelatedTables = (oldVin: string, newVin: string) => {
   console.log(`[SYSTEM] Updating all related tables: ${oldVin} -> ${newVin}`);
};

export interface VehicleEditChassisDraftPayload {
   formData: VehicleEditChassisFormData;
   selectedVehicle: any;
}

export const VEHICLE_EDIT_CHASSIS_DRAFT_STORAGE_KEY = 'draft_st_vehicle_edit_chassis';

const VehicleEditChassisContainer = () => {
   const [searchParams] = useSearchParams();
   const { vehicles, upsertVehicle } = useVehicleMaster();
   const [formData, setFormData] = useState<VehicleEditChassisFormData>({
      chassis_no_old: '',
      chassis_no_new: '',
      sale_type: '',
      contract_no: '',
      customer_code: '',
      tax_invoice_no: '',
      audit_remark: ''
   });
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

   const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');

   const tabs = [
     { id: 'form', label: 'แก้ไขข้อมูลเลขตัวถัง', icon: TbReplace },
     { id: 'history', label: 'ประวัติ/ไทม์ไลน์ดำเนินงาน', icon: TbClockBolt }
   ];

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

   const handleSubmit = async () => {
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
      }
   };

   const draftStorage = useDraftStorage<VehicleEditChassisDraftPayload>(VEHICLE_EDIT_CHASSIS_DRAFT_STORAGE_KEY);

   const saveDraft = () => {
      if (!formData.chassis_no_old) {
         Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาเลือกเลขตัวถังเดิมก่อนบันทึกร่าง');
         return;
      }
      const draftName = `ร่าง: ${formData.chassis_no_old} -> ${formData.chassis_no_new || 'ยังไม่ระบุ'} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
      draftStorage.saveDraft(formData.chassis_no_old, draftName, { formData, selectedVehicle }, userName);
      Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
   };

   const loadDraft = (draftId: string) => {
      const draft = draftStorage.loadDraft(draftId);
      if (!draft) return;
      setFormData(draft.payload.formData);
      setSelectedVehicle(draft.payload.selectedVehicle);
      setIsTransactionActive(true);
   };

   useEffect(() => {
      const draftId = searchParams.get('draftId');
      if (draftId) {
         loadDraft(draftId);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, []);

   const isDuplicateVin = vehicles.some(v => v.chassis_no === formData.chassis_no_new && v.chassis_no !== formData.chassis_no_old);

   let recordDateDisplay = '--';
   if (formData.chassis_no_old) {
     if (selectedVehicle?.updated_at) {
       recordDateDisplay = new Date(selectedVehicle.updated_at).toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
     } else {
       recordDateDisplay = new Date().toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
     }
   }

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = getPresenceUserName(_presenceAccount);

  const _fd = typeof formData !== 'undefined' ? (formData as any) : null;
  const _presenceDocId = _fd ? (_fd.transfer_no || _fd.receive_id || _fd.recall_no || _fd.id || 'new-document') : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก',
    _presenceAccount?.acc_user,
  );

  return (
      <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
         header={
            <StockStickyFormHeader topOffset="top-0" activeUsers={activeUsers} myPresenceId={presenceMyId}
               title="แก้ไขเลขตัวถัง (เปลี่ยนตัวถังรถ)"
               icon={TbReplace}
               onBack={handleGoBack}
               notifySave={{
                  editingId: null,
                  onCancel: handleGoBack,
                  onSubmit: handleSubmit,
                  onDraft: saveDraft,
                  onBeforeSubmit: () => ({
                    'เลขตัวถังเดิม': formData.chassis_no_old || '-',
                    'เลขตัวถังใหม่': formData.chassis_no_new || '-',
                    'เหตุผลที่แก้ไข': formData.audit_remark || '-',
                  }),
                  formData,
               }}
               recorderName={userName}
            />
         }
      >
         <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
            <div className="px-6 border-b border-zinc-200 flex flex-col xl:flex-row xl:items-end justify-between gap-4 bg-white pt-4">
               <div className="flex gap-6 self-start">
                  {tabs.map((tab) => {
                     const Icon = tab.icon;
                     const isActive = activeTab === tab.id;
                     return (
                        <button
                           key={tab.id}
                           type="button"
                           onClick={() => setActiveTab(tab.id as any)}
                           className={`flex items-center gap-2 pb-3 border-b-2 transition-all cursor-pointer ${
                              isActive
                                 ? 'border-primary-500 text-primary-600'
                                 : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                           }`}
                        >
                           <Icon size={18} className={isActive ? 'text-primary-600' : 'text-slate-400'} />
                           <span className={`font-semibold text-[13px] ${isActive ? 'text-primary-700' : 'text-slate-600'}`}>
                              {tab.label}
                           </span>
                        </button>
                     );
                  })}
               </div>
            </div>

            <div className="p-6 lg:p-8 space-y-6">
               {activeTab === 'history' ? (
                  <AuditLogTimeline
                     logs={formData.chassis_no_old ? getAuditLogs().filter((log) => log.ref_no === formData.chassis_no_old) : []}
                     flat={true}
                  />
               ) : (
                  <>
                     <div className="space-y-3">
                  <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-4 md:p-6 flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6 relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-50/30 to-transparent pointer-events-none" />

                     <div className="flex-1 w-full flex flex-row items-start gap-3 relative z-10">
                        <span className="px-4 py-2.5 rounded-xl text-[13px] font-bold text-blue-600 bg-white border border-blue-200 shadow-sm whitespace-nowrap mt-0.5">
                           เลขตัวถังเดิม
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
                           เลขตัวถังใหม่
                        </span>
                     </div>
                  </div>

                  <div className="flex items-start gap-2 px-2">
                     <TbInfoCircle className="text-blue-500 shrink-0 mt-0.5" size={16} />
                     <p className="text-xs text-blue-800/80 leading-relaxed">
                        การเปลี่ยนเลขตัวถังจะมีผลต่อ<b>ทุกตาราง</b>ในระบบที่เกี่ยวข้อง และจะมีการจัดทำบันทึกประวัติการแก้ไข Audit Trail ทุกครั้ง
                     </p>
                  </div>
               </div>

               {selectedVehicle && (
                 <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col md:flex-row gap-6">
                    <div className="flex-1 space-y-2">
                       <p className="text-xs font-medium text-gray-500">ยี่ห้อ / รุ่นรถ</p>
                       <p className="font-bold text-sm text-gray-900">{selectedVehicle.brand_name} {selectedVehicle.model_name}</p>
                    </div>
                    <div className="flex-1 space-y-2">
                       <p className="text-xs font-medium text-gray-500">สีรถ</p>
                       <p className="font-bold text-sm text-gray-900">{selectedVehicle.color_name}</p>
                    </div>
                    <div className="flex-1 space-y-2">
                       <p className="text-xs font-medium text-gray-500">โหมดการแก้ไข</p>
                       {formData.contract_no ? (
                          <span className="inline-flex px-3 py-1 rounded-md text-xs font-bold bg-blue-50 text-blue-600 border border-blue-100">อ้างอิงสัญญา</span>
                       ) : (
                          <span className="inline-flex px-3 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">รถในสต็อก</span>
                       )}
                    </div>
                 </div>
               )}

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

               </>
               )}
            </div>
         </div>
         <RecordCreatorInfo creatorName={userName} createdDate={recordDateDisplay} />

      </StepFormLayout>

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
      </div>
   );
};

export default VehicleEditChassisContainer;
