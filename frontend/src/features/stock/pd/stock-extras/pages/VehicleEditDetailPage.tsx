import { usePresence } from '@/regionAPI/presence/hook';
import { useState, useCallback } from 'react';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { TbEdit, TbInfoCircle, TbFileText } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { 
  LookupModal, 
  InputField, 
  SelectField, 
  LookupField, 
  DatePicker,
  SegmentedControl,
  StepFormLayout,
  FormSection,
  FormField
} from '@/components';
import StockStickyFormHeader from '@/features/stock/components/StockStickyFormHeader';
import { ContractPreviewModal, AuditLogTimeline } from '../../../components';
import NotifySave from '@/components/notifysave/NotifySave';
import { TbClockBolt } from 'react-icons/tb';

import { trackChanges, createAuditEntry } from '../../../utils/auditLogger';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import type {
  VehicleEditDetailFormData,
  BrandItem,
  ModelItem,
  ColorItem
} from '../types';
import type { MasterVehicle } from '../../../types';
import { useSetupProduct } from '../../../../parameters/setup-product/shared/hooks/useSetupProduct';
import { usePdProductSize } from '@/regionAPI/pd/pd_product_size/hook';

const emptyForm: VehicleEditDetailFormData = {
  chassis_no: '', engine_no: '', brand: '', model: '', type_code: '',
  color: '', engine_size: '', contract_no: '', product_group: '',
  status: '', sale_type: '', new_engine_no: '',
  key_no: '', vin_no: '', vehicle_registration: '', sale_date: '',
  grade: '', grade_in: '', grade_out: '',
  receiver_code: '', mileage: '0', ref_no: '', transfer_no: '', transfer_date: '',
  edit_reason: ''
};

const gradeOptions = [
  { value: 'A+', label: 'เกรด A+' },
  { value: 'A', label: 'เกรด A' },
  { value: 'B', label: 'เกรด B' },
  { value: 'C', label: 'เกรด C' },
  { value: 'D', label: 'เกรด D' }
];

const saleTypeOptions = [
  { value: 'C', label: 'C - ขายสด' },
  { value: 'A', label: 'A - ส่งเอเย่นต์' },
  { value: 'F', label: 'F - ส่งไฟแนนซ์' },
  { value: 'H', label: 'H - เช่าซื้อ' }
];

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return dateStr; }
};

const VehicleEditDetailPage = () => {
  const { vehicles, upsertVehicle } = useVehicleMaster();
  const { brands, models, colors } = useSetupProduct();
  const { data: _sizes } = usePdProductSize();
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

  const [formData, setFormData] = useState<VehicleEditDetailFormData>({
    ...emptyForm,
    status: 'N',
    grade_in: 'A',
    grade_out: 'B',
    sale_type: 'C'
  });

  const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');

  const tabs = [
    { id: 'form', label: 'ข้อมูลรายละเอียดรถ', icon: TbEdit },
    { id: 'history', label: 'ประวัติ/ไทม์ไลน์ดำเนินงาน', icon: TbClockBolt }
  ];

  const [originalData, setOriginalData] = useState<any>(null);

  const [modals, setModals] = useState({ chassis: false, brand: false, model: false, type: false, color: false, receiver: false, contract: false });
  const setModal = useCallback((k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v })), []);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: Boolean(originalData || formData.chassis_no),
    onConfirmLeave: () => {
      setFormData({
        ...emptyForm,
        status: 'N',
        grade_in: 'A',
        grade_out: 'B',
        sale_type: 'C'
      });
      setOriginalData(null);
    },
    backUrl: '/stock/extras'
  });

  const handleSubmit = useCallback(async () => {
    if (!formData.chassis_no) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกข้อมูลรถที่ต้องการแก้ไขก่อน');
      return;
    }

    if (!formData.edit_reason || formData.edit_reason.trim().length < 5) {
      Alert.warning('กรุณาระบุเหตุผล', 'การแก้ไขข้อมูลรถจำเป็นต้องระบุเหตุผลในการแก้ไขอย่างน้อย 5 ตัวอักษร เพื่อบันทึกในระบบ Audit Log');
      return;
    }

    Alert.loading('กำลังบันทึกข้อมูล...');

    const trackedFields = [
      'engine_no', 'brand', 'model', 'color', 'engine_size', 
      'grade_in', 'grade_out', 'sale_type', 'mileage', 'remark'
    ];

    const changes = originalData 
      ? trackChanges(originalData, formData, trackedFields)
      : [];

    const auditLog = createAuditEntry({
      action_type: 'UPDATE',
      module_name: 'vehicle-edit-detail',
      ref_no: formData.chassis_no,
      vehicle_id: originalData?.vehicle_id,
      performed_by: userName, 
      reason: formData.edit_reason,
      changes: changes
    });

    console.log('[AUDIT LOG GENERATED]:', auditLog);

    try {
      await upsertVehicle({
        ...originalData,
        vehicle_id: originalData?.vehicle_id,
        chassis_no: formData.chassis_no,
        engine_no: formData.engine_no,
        brand_name: formData.brand,
        model_name: formData.model,
        type_code: formData.type_code,
        color_name: formData.color,
        engine_size: Number(formData.engine_size),
        contract_no: formData.contract_no,
        stock_status: formData.contract_no ? 'จองแล้ว' : 'พร้อมขาย',
        license_plate: formData.vehicle_registration,
        sale_date: formData.sale_date,
        mileage: Number(formData.mileage),
        new_engine_no: formData.new_engine_no,
        updated_at: new Date().toISOString()
      });

      Alert.success('บันทึกข้อมูลเรียบร้อย', 'ข้อมูลรายละเอียดรถถูกอัปเดตและบันทึกประวัติการแก้ไขแล้ว');
      globalThis.history.back();
    } catch (error) {
      console.error('Failed to save vehicle details:', error);
      Alert.error('เกิดข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลรถได้ กรุณาลองใหม่อีกครั้ง');
    }
  }, [formData, originalData, upsertVehicle, userName]);

  const handleSearchByField = useCallback((field: keyof MasterVehicle | 'contract_no', value: string) => {
    if (!value) return;

    const found = vehicles.find(v => String((v as any)[field]).toLowerCase() === value.toLowerCase());

    if (found) {
      setOriginalData(found);
      setFormData(p => ({
        ...p,
        chassis_no: found.chassis_no || '',
        engine_no: found.engine_no || '',
        brand: found.brand_name || '',
        model: found.model_name || '',
        type_code: (found as any).type_code || '',
        color: found.color_name || '',
        engine_size: String(found.engine_size || ''),
        contract_no: found.contract_no || '',
        product_group: (found as any).product_group || '',
        status: (found as any).status || (found.condition === 'ใหม่' ? 'N' : 'O'),
        sale_type: (found as any).sale_type || 'C',
        key_no: (found as any).key_no || '',
        vin_no: found.chassis_no || '',
        vehicle_registration: found.license_plate || '',
        sale_date: found.sale_date || '',
        grade: (found as any).grade || '',
        grade_in: (found as any).grade_in || 'A',
        grade_out: (found as any).grade_out || 'B',
        receiver_code: (found as any).receiver_code || '',
        mileage: String((found as any).mileage || '0'),
        ref_no: (found as any).ref_no || '',
        transfer_no: (found as any).transfer_no || '',
        transfer_date: (found as any).transfer_date || '',
        new_engine_no: (found as any).new_engine_no || ''
      }));
    }
  }, [vehicles]);

  const handleChange = (field: keyof VehicleEditDetailFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setFormData(p => ({ ...p, [field]: e.target.value }));

  let recordDateDisplay = '--';
  if (formData.chassis_no) {
    if (originalData?.updated_at) {
      recordDateDisplay = formatMetaDate(originalData.updated_at);
    } else {
      recordDateDisplay = formatMetaDate(new Date().toISOString());
    }
  }

  const receiverDisplay = '';
  // if (formData.receiver_code) {
  //   const emp = employees?.find(e => e.employee_code === formData.receiver_code);
  //   if (emp) {
  //     receiverDisplay = `${formData.receiver_code} - ${emp.first_name} ${emp.last_name}`;
  //   } else {
  //     receiverDisplay = formData.receiver_code;
  //   }
  // }

  
  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  
  const _fd = typeof formData !== 'undefined' ? (formData as any) : null;
  const _presenceDocId = _fd ? (_fd.transfer_no || _fd.receive_id || _fd.recall_no || _fd.id || 'new-document') : 'new-document';

  const { users: activeUsers, myId: presenceMyId } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );

  return (
    <div className="relative min-h-0 bg-slate-50/50">
    <StepFormLayout
      header={
        <StockStickyFormHeader topOffset="top-0" activeUsers={activeUsers} myPresenceId={presenceMyId}
          title="แก้ไขรายละเอียดรถ"
          icon={TbEdit}
          onBack={handleGoBack}
          onSave={() => document.getElementById('notifysave-submit-btn')?.click()}
          recorderName={userName} 
          recordDate={recordDateDisplay}
          docNo={formData.chassis_no || '--'}
          docLabel="Document ID"
          saveLabel="บันทึกข้อมูล"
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
            <AuditLogTimeline logs={[]} flat={true} />
          ) : (
            <>
             {/* Edit Mode Information */}
             <div className="bg-slate-50 rounded-2xl border border-slate-100 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-white text-slate-500 rounded-lg shadow-sm border border-slate-100">
                    <TbInfoCircle size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold tracking-tight text-gray-900 m-0">โหมดการแก้ไข</h4>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">Edit Mode</p>
                  </div>
               </div>
               
               <div>
                 {formData.contract_no ? (
                   <div className="flex items-center gap-4">
                     <div className="space-y-1 text-right">
                       <span className="inline-flex px-3 py-1 rounded-md text-xs font-bold bg-blue-50 text-blue-600 border border-blue-100">
                         อ้างอิงสัญญา
                       </span>
                       <p className="text-[11px] text-gray-500 leading-relaxed">การแก้ไขจะอ้างอิงตามสัญญาและไม่กระทบสต็อกหลัก</p>
                     </div>
                     <button
                       onClick={() => setModal('contract', true)}
                       className="px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 transition-all flex items-center justify-center gap-2 shadow-sm"
                     >
                       <TbFileText size={16} /> ดูรายละเอียดสัญญา
                     </button>
                   </div>
                 ) : (
                   <div className="flex items-center gap-4">
                     <div className="space-y-1 text-right">
                       <span className="inline-flex px-3 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                         รถในสต็อก
                       </span>
                       <p className="text-[11px] text-gray-500 leading-relaxed">การแก้ไขจะอ้างอิงตามเลขตัวถังและไม่กระทบรถที่ขายแล้ว</p>
                     </div>
                   </div>
                 )}
               </div>
             </div>

              <FormSection title="ข้อมูลรถยนต์และสเปก" cols={4}>
                <LookupField
                  label="เลขตัวถัง"
                  value={formData.chassis_no}
                  onClick={() => setModal('chassis', true)}
                  required
                />
                <InputField 
                  label="เลขเครื่อง" 
                  value={formData.engine_no} 
                  onChange={handleChange('engine_no')} 
                />
                <LookupField 
                  label="ยี่ห้อ" 
                  value={formData.brand} 
                  onClick={() => setModal('brand', true)} 
                />
                <LookupField 
                  label="รุ่นย่อย" 
                  value={formData.model} 
                  onClick={() => setModal('model', true)} 
                />
                <LookupField 
                  label="แบบ" 
                  value={formData.type_code} 
                  onClick={() => setModal('type', true)} 
                />
                <LookupField 
                  label="สี" 
                  value={formData.color} 
                  onClick={() => setModal('color', true)} 
                />
                <SelectField 
                  label="CC" 
                  value={formData.engine_size} 
                  onChange={handleChange('engine_size')} 
                  options={[
                    { value: '110', label: '110' },
                    { value: '125', label: '125' },
                    { value: '150', label: '150' },
                    { value: '160', label: '160' },
                    { value: '300', label: '300' },
                    { value: '350', label: '350' },
                    { value: '500', label: '500' },
                    { value: '750', label: '750' }
                  ]}
                />
              </FormSection>

              <FormSection title="ข้อมูลสัญญาและการขาย" cols={4}>
                <SelectField 
                  label="ประเภทการขาย" 
                  value={formData.sale_type} 
                  onChange={handleChange('sale_type')} 
                  options={saleTypeOptions} 
                />
                <DatePicker 
                  label="วันที่ขาย" 
                  value={formData.sale_date} 
                  onChange={(val) => setFormData(p => ({ ...p, sale_date: val }))} 
                />
                <InputField 
                  label="เลขที่สัญญา" 
                  value={formData.contract_no} 
                  onChange={handleChange('contract_no')} 
                  disabled={true}
                  readOnly={true}
                  onBlur={(e: any) => handleSearchByField('contract_no', e.target.value)} 
                />
                <LookupField 
                  label="รหัสผู้รับรถ" 
                  value={receiverDisplay} 
                  onClick={() => setModal('receiver', true)} 
                />
                <InputField 
                  label="กลุ่มสินค้า" 
                  value={formData.product_group} 
                  onChange={handleChange('product_group')} 
                />
                <InputField 
                  label="เลขทะเบียนรถ" 
                  value={formData.vehicle_registration} 
                  onChange={handleChange('vehicle_registration')} 
                />
                <InputField 
                  label="เลขไมล์" 
                  type="text" 
                  inputMode="numeric" 
                  value={formData.mileage} 
                  onChange={handleChange('mileage')} 
                />
              </FormSection>

              <FormSection title="สถานะรถ และ เกรด" cols={4}>
                <div className="col-span-1 md:col-span-2">
                  <FormField label="สถานะรถ">
                    <SegmentedControl
                      options={[
                        { label: 'รถใหม่ (N)', value: 'N' },
                        { label: 'รถเก่า (O)', value: 'O' }
                      ]}
                      value={formData.status}
                      onChange={(val) => setFormData(p => ({ ...p, status: val }))}
                    />
                  </FormField>
                </div>
                <SelectField 
                  label="เกรดขาเข้า" 
                  value={formData.grade_in} 
                  onChange={handleChange('grade_in')} 
                  options={gradeOptions} 
                />
                <SelectField 
                  label="เกรดขาออก" 
                  value={formData.grade_out} 
                  onChange={handleChange('grade_out')} 
                  options={gradeOptions} 
                />
              </FormSection>

              <FormSection title="หมายเหตุ" cols={1}>
                <FormField label="ระบุเหตุผลการแก้ไข" required>
                  <textarea
                    rows={4}
                    value={formData.edit_reason}
                    onChange={handleChange('edit_reason')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-normal text-slate-800 outline-none bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all resize-none shadow-sm placeholder:text-slate-300"
                    placeholder="ระบุเหตุผลอย่างละเอียดอย่างน้อย 5 ตัวอักษร..."
                  />
                </FormField>
              </FormSection>

              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200">
                    {userName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-slate-800">บันทึกโดย: <span className="font-bold text-primary-600">{userName}</span></p>
                    <p>เวลา: {recordDateDisplay}</p>
                  </div>
                </div>
              </div>

              <NotifySave 
                hideButtons={true}
                editingId={null} 
                onCancel={() => setFormData(emptyForm)} 
                onSubmit={handleSubmit} 
                onBeforeSubmit={() => ({
                  'เลขตัวถัง': formData.chassis_no || '-',
                  'เลขเครื่องยนต์': formData.engine_no || '-',
                  'ยี่ห้อ / รุ่น': `${formData.brand || '-'} / ${formData.model || '-'}`,
                  'สีรถ': formData.color || '-',
                  'เลขไมล์': `${formData.mileage || 0} กม.`,
                  'เกรดรถตอนรับ': formData.grade_in || '-',
                  'เกรดรถปัจจุบัน': formData.grade_out || '-',
                  'ประเภทการขาย': formData.sale_type === 'C' ? 'ขายเงินสด' : formData.sale_type === 'F' ? 'ขายจัดไฟแนนซ์' : formData.sale_type || '-',
                  'เหตุผลที่แก้ไข': formData.edit_reason || '-'
                })}
                formData={formData} 
              />
            </>
          )}
        </div>
      </div>
      {/* Lookup Modals */}
        <LookupModal
          open={modals.chassis} title="ค้นหาและเลือกข้อมูลรถ"
          data={vehicles.map(v => ({ ...v, brand: v.brand_name, contract_no: v.contract_no || '-' }))}
          columns={[
            { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
            { key: 'contract_no', label: 'เลขที่สัญญา', width: '150px' },
            { key: 'brand', label: 'ยี่ห้อ' },
            { key: 'stock_status', label: 'สถานะ' }
          ]}
          onSelect={(v: any) => {
            setOriginalData(v);
            setFormData(p => ({
              ...p,
              chassis_no: v.chassis_no || '',
              engine_no: v.engine_no || '',
              brand: v.brand_name || '',
              model: v.model_name || '',
              type_code: v.type_code || '',
              color: v.color_name || '',
              engine_size: String(v.engine_size || ''),
              contract_no: (v.contract_no === '-' ? '' : v.contract_no) || '',
              product_group: v.product_group || '',
              status: v.status || (v.condition === 'ใหม่' ? 'N' : 'O'),
              sale_type: v.sale_type || 'C',
              key_no: v.key_no || '',
              vin_no: v.chassis_no || '',
              vehicle_registration: v.vehicle_registration || '',
              sale_date: v.sale_date || '',
              grade: v.grade || '',
              grade_in: v.grade_in || 'A',
              grade_out: v.grade_out || 'B',
              receiver_code: v.receiver_code || '',
              mileage: String(v.mileage || '0'),
              ref_no: v.ref_no || '',
              transfer_no: v.transfer_no || '',
              transfer_date: v.transfer_date || '',
              new_engine_no: v.new_engine_no || ''
            }));
            setModal('chassis', false);
          }}
          onClose={() => setModal('chassis', false)}
        />
        <LookupModal open={modals.brand} title="เลือกยี่ห้อรถ" data={brands} columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} onSelect={(v: BrandItem) => { setFormData(p => ({ ...p, brand: v.brand_name })); setModal('brand', false); }} onClose={() => setModal('brand', false)} />
        <LookupModal open={modals.model} title="เลือกรุ่นรถ" data={models.filter(m => !formData.brand || m.brand_name === formData.brand)} columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'รุ่น' }]} onSelect={(v: ModelItem) => { setFormData(p => ({ ...p, model: v.model_name })); setModal('model', false); }} onClose={() => setModal('model', false)} />
        <LookupModal 
          open={modals.type} 
          title="เลือกแบบรถ (Type)" 
          data={[
            { code: 'M', name: 'สตาร์ทมือ (Electric Start)' },
            { code: 'K', name: 'สตาร์ทเท้า (Kick Start)' },
            { code: 'W', name: 'ล้อซี่ลวด (Spoke Wheel)' },
            { code: 'A', name: 'ล้อแม็ก (Alloy Wheel)' },
            { code: 'S', name: 'รุ่นมาตรฐาน (Standard)' },
          ]} 
          columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'แบบรถ' }]} 
          onSelect={(v: any) => { setFormData(p => ({ ...p, type_code: v.name })); setModal('type', false); }} 
          onClose={() => setModal('type', false)} 
        />
        <LookupModal open={modals.color} title="เลือกสีรถ" data={colors} columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'สี' }]} onSelect={(v: ColorItem) => { setFormData(p => ({ ...p, color: v.color_name })); setModal('color', false); }} onClose={() => setModal('color', false)} />
        {/* <LookupModal open={modals.receiver} title="เลือกผู้รับรถ" data={employees} columns={[{ key: 'employee_code', label: 'รหัสพนักงาน' }, { key: 'display_name', label: 'ชื่อ-นามสกุล' }]} onSelect={(v: EmployeeItem) => { setFormData(p => ({ ...p, receiver_code: v.employee_code })); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} /> */}

        <ContractPreviewModal 
          open={modals.contract} 
          onClose={() => setModal('contract', false)} 
          contractNo={formData.contract_no} 
        />
      </StepFormLayout>
    </div>
  );
};

export default VehicleEditDetailPage;
