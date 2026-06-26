import { usePresence } from '@/regionAPI/presence/hook';
import { useState } from 'react';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { TbArrowsRightLeft, TbCar } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { 
  StickyFormHeader, 
  LookupModal, 
  InputField, 
  LookupField, 
  SectionTitle,
  StepFormLayout,
  PageTitle,
  DashboardGridLayout,
  DashboardGridColumn,
  SelectField
} from '@/components';
import { createAuditEntry } from '../../../utils/auditLogger';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';

const VehicleShiftPage = () => {
  const { vehicles, upsertVehicle } = useVehicleMaster();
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

  
  const [formData, setFormData] = useState({
    transfer_no: '',
    from_branch: 'สาขาสำนักงานใหญ่',
    to_branch: '',
    from_warehouse: 'W01 - คลังกลาง',
    to_warehouse: '',
    chassis_no: '',
    car_condition: 'ใหม่'
  });

  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  
  // @ts-expect-error ignore for now
  const _fd = typeof formData !== 'undefined' ? formData : (typeof form !== 'undefined' ? form : null);
  const _presenceDocId = _fd ? (_fd.transfer_no || _fd.receive_id || _fd.recall_no || _fd.id || 'new-document') : 'new-document';

  const { users: activeUsers } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );


  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [modals, setModals] = useState({ chassis: false, branch: false, warehouse: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const [isTransactionActive, setIsTransactionActive] = useState(true);

  const handleNew = () => {
    const startNew = () => {
      setFormData({
        transfer_no: '', from_branch: 'สาขาสำนักงานใหญ่', to_branch: '',
        from_warehouse: 'W01 - คลังกลาง', to_warehouse: '', chassis_no: '', car_condition: 'ใหม่'
      });
      setSelectedVehicle(null);
      setIsTransactionActive(true);
    };

    if (isTransactionActive) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการโยกรถนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then(r => {
        if (r.isConfirmed) {
          startNew();
          setIsTransactionActive(false);
        }
      });
      return;
    }

    startNew();
  };
  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: Boolean(formData.chassis_no || formData.to_warehouse),
    onConfirmLeave: () => handleNew(),
    backUrl: '/stock/extras'
  });

  const handleSubmit = () => {
    if (!formData.chassis_no) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกเลขตัวถังที่ต้องการโยก');
      return;
    }
    if (!formData.transfer_no) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุใบสั่งโยกย้าย (ใบโอนย้าย)');
      return;
    }
    if (!formData.to_warehouse) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุคลังปลายทาง');
      return;
    }

    Alert.confirm('ยืนยันการโยกรถ?', `คุณต้องการโยกรถหมายเลข ${formData.chassis_no} ไปยังคลัง ${formData.to_warehouse} ใช่หรือไม่?`).then(async (result) => {
      if (result.isConfirmed) {
        Alert.loading('กำลังประมวลผลข้อมูล...');
        try {
          const auditLog = createAuditEntry({
            action_type: 'UPDATE',
            module_name: 'vehicle-shift',
            ref_no: formData.transfer_no,
            vehicle_id: String(selectedVehicle?.vehicle_id || ''),
            performed_by: userName,
            reason: `โยกรถใบสั่ง ${formData.transfer_no}`,
            changes: [
               { field_name: 'warehouse', field_label: 'คลังสินค้า', old_value: formData.from_warehouse, new_value: formData.to_warehouse }
            ]
          });
          console.log('[SHIFT AUDIT LOG]:', auditLog);

          if (selectedVehicle) {
             const updatedData = {
                ...selectedVehicle,
                warehouse_name: formData.to_warehouse,
                updated_at: new Date().toISOString()
             };
             await upsertVehicle(updatedData);
          }

          Alert.success('บันทึกข้อมูลเรียบร้อย', 'โยกรถสำเร็จ');
          handleNew();
        } catch (e) {
          Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถโยกรถได้');
        }
      }
    });
  };
  return (
    <>
      <StepFormLayout
        header={
          <StickyFormHeader onCancel={handleGoBack} activeUsers={activeUsers} newLabel="เพิ่มรายการใหม่" onNew={() => window.location.reload()} onVoid={() => Alert.info('Coming Soon', 'ระบบยกเลิกกำลังพัฒนา')} voidLabel="ยกเลิกเอกสาร"
            title="โยกรถด่วน"
            icon={TbArrowsRightLeft}
            onBack={handleGoBack}
            onSave={handleSubmit}
            recorderName={userName}
            recordDate={new Date().toLocaleDateString('th-TH')}
            docNo={formData.transfer_no || '--'}
            docLabel="ใบสั่งโยกย้าย"
            saveLabel="ยืนยันการโยกย้าย"
          />
        }
        steps={[
          {
            id: 'shift',
            title: 'ข้อมูลการโยกย้าย',
            subtitle: 'ระบุรายละเอียด',
            isActive: true,
            onClick: () => {}
          }
        ]}
        tools={
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/4 pointer-events-none" />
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
                       <div>
                          <p className="text-[13px] font-medium text-gray-500 mb-1">สถานะ</p>
                          <p className="font-bold text-sm text-gray-900">{formData.car_condition}</p>
                       </div>
                    </div>
                 </div>
              ) : (
                 <div className="bg-white rounded-xl p-6 border border-dashed border-slate-200 flex flex-col items-center justify-center text-center space-y-2">
                    <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-300">
                       <TbCar size={20} />
                    </div>
                    <p className="text-[10px] font-medium text-slate-400">กรุณาเลือกเลขตัวถัง<br />เพื่อดูข้อมูลรถ</p>
                 </div>
              )}
            </div>
          </div>
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
             <div className="flex items-center gap-2 text-zinc-800">
                <TbArrowsRightLeft className="text-primary-500 w-6 h-6" /> <PageTitle>บันทึกการโยกรถ</PageTitle>
             </div>
          </div>

          <div className="p-6 lg:p-8 space-y-6">
            <DashboardGridLayout>
               <DashboardGridColumn title="ข้อมูลใบสั่งและการอ้างอิง">
                  <InputField 
                    label="ใบสั่งโยกย้าย (อ้างอิงใบโอน)" 
                    value={formData.transfer_no} 
                    onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} 
                    required 
                  />
                  <LookupField 
                    label="เลขตัวถัง (VIN)" 
                    value={formData.chassis_no} 
                    onClick={() => setModal('chassis', true)} 
                    required 
                  />
                  <SelectField 
                    label="สถานะรถยนต์" 
                    value={formData.car_condition} 
                    onChange={e => setFormData(p => ({ ...p, car_condition: e.target.value }))} 
                    options={[{value:'ใหม่', label:'รถใหม่'}, {value:'มือสอง', label:'รถมือสอง'}]} 
                  />
               </DashboardGridColumn>

               <DashboardGridColumn title="ข้อมูลการโยกย้าย (ต้นทาง -> ปลายทาง)">
                  <div className="grid grid-cols-2 gap-4">
                     <LookupField label="สาขาต้นทาง" value={formData.from_branch} onClick={() => {}} disabled />
                     <LookupField label="คลังต้นทาง" value={formData.from_warehouse} onClick={() => {}} disabled />
                  </div>
                  <div className="flex items-center justify-center py-2 text-slate-300">
                     <TbArrowsRightLeft size={24} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <LookupField label="สาขาปลายทาง" value={formData.to_branch} onClick={() => setModal('branch', true)} required />
                     <LookupField label="คลังปลายทาง" value={formData.to_warehouse} onClick={() => setModal('warehouse', true)} required />
                  </div>
               </DashboardGridColumn>
            </DashboardGridLayout>
          </div>
        </div>
      </StepFormLayout>

      <LookupModal
         open={modals.chassis}
         title="ค้นหาเลขตัวถัง"
         data={vehicles.map(v => ({ ...v, brand: v.brand_name, model_desc: v.model_name, color: v.color_name, warehouse_name: v.warehouse_name || 'W01 - คลังกลาง' }))}
         columns={[
            { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
            { key: 'brand', label: 'ยี่ห้อ' },
            { key: 'stock_status', label: 'สถานะ' },
            { key: 'warehouse_name', label: 'คลัง' }
         ]}
         onSelect={(v: any) => {
            setFormData(p => ({
               ...p,
               chassis_no: v.chassis_no,
               from_warehouse: v.warehouse_name || 'W01 - คลังกลาง',
               car_condition: v.condition === 'มือสอง' ? 'มือสอง' : 'ใหม่'
            }));
            setSelectedVehicle(v);
            setModal('chassis', false);
         }}
         onClose={() => setModal('chassis', false)}
      />

      <LookupModal
         open={modals.branch}
         title="เลือกสาขาปลายทาง"
         data={[{ code: 'B01', name: 'สาขาสำนักงานใหญ่' }, { code: 'B02', name: 'สาขาเชียงใหม่' }]}
         columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสาขา' }]}
         onSelect={(v: any) => {
            setFormData(p => ({ ...p, to_branch: v.name }));
            setModal('branch', false);
         }}
         onClose={() => setModal('branch', false)}
      />

      <LookupModal
         open={modals.warehouse}
         title="เลือกคลังปลายทาง"
         data={[{ code: 'W01', name: 'คลังกลาง' }, { code: 'W02', name: 'คลังหน้าร้าน' }, { code: 'W03', name: 'คลังเชียงใหม่' }]}
         columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อคลัง' }]}
         onSelect={(v: any) => {
            setFormData(p => ({ ...p, to_warehouse: `${v.code} - ${v.name}` }));
            setModal('warehouse', false);
         }}
         onClose={() => setModal('warehouse', false)}
      />
    </>
  );
};

export default VehicleShiftPage;
