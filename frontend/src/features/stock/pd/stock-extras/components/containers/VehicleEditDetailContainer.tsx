import { usePresence, getPresenceUserName } from '@/regionAPI/presence';
import { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { TbEdit, TbInfoCircle, TbFileText } from 'react-icons/tb';
import { Alert } from '@/utils/alerts/sweetalert';
import { formatDateTimeThai as formatMetaDate } from '@/utils';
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
import { StockStickyFormHeader, ContractPreviewModal, AuditLogTimeline, RecordCreatorInfo } from '@/features/stock/components';
import { TbClockBolt } from 'react-icons/tb';

import { trackChanges, createAuditEntry, getAuditLogs } from '@/utils/audit/auditLogger';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';
import type {
  VehicleEditDetailFormData,
  BrandItem,
  ModelItem,
  StockColorItem
} from '@/regionAPI/st/st_stock_extras/types';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';
import { useMotorcycleCategories as useSetupProduct } from '@/regionAPI/pd/pd_motorcycles';
import { usePdProductSize } from '@/regionAPI/pd/pd_product_size/queries';
import { defaultDetailForm, emptyForm, gradeOptions, saleTypeOptions } from '@/regionAPI/st/st_stock_vehicle/utils/vehicleEditDefaults';

export interface VehicleEditDetailDraftPayload {
  formData: VehicleEditDetailFormData;
  originalData: any;
}

export const VEHICLE_EDIT_DETAIL_DRAFT_STORAGE_KEY = 'draft_st_vehicle_edit_detail';

const VehicleEditDetailContainer = () => {
  const [searchParams] = useSearchParams();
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

  const [formData, setFormData] = useState<VehicleEditDetailFormData>(defaultDetailForm);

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
      setFormData(defaultDetailForm);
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
      ? trackChanges(originalData as unknown as Record<string, unknown>, formData as unknown as Record<string, unknown>, trackedFields)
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

  const draftStorage = useDraftStorage<VehicleEditDetailDraftPayload>(VEHICLE_EDIT_DETAIL_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.chassis_no) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณาเลือกข้อมูลรถที่ต้องการแก้ไขก่อนบันทึกร่าง');
      return;
    }
    const draftName = `ร่าง: ${formData.chassis_no} - ${formData.brand || 'ไม่ระบุยี่ห้อ'} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(formData.chassis_no, draftName, { formData, originalData }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    setFormData(draft.payload.formData);
    setOriginalData(draft.payload.originalData);
  };

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          title="แก้ไขรายละเอียดรถ"
          icon={TbEdit}
          onBack={handleGoBack}
          notifySave={{
            editingId: null,
            onCancel: () => setFormData(emptyForm),
            onSubmit: handleSubmit,
            onDraft: saveDraft,
            onBeforeSubmit: () => ({
              'เลขตัวถัง': formData.chassis_no || '-',
              'เลขเครื่องยนต์': formData.engine_no || '-',
              'ยี่ห้อ / รุ่น': `${formData.brand || '-'} / ${formData.model || '-'}`,
              'สีรถ': formData.color || '-',
              'เลขไมล์': `${formData.mileage || 0} กม.`,
              'เกรดรถตอนรับ': formData.grade_in || '-',
              'เกรดรถปัจจุบัน': formData.grade_out || '-',
              'ประเภทการขาย': formData.sale_type === 'C' ? 'ขายเงินสด' : formData.sale_type === 'F' ? 'ขายจัดไฟแนนซ์' : formData.sale_type || '-',
              'เหตุผลที่แก้ไข': formData.edit_reason || '-',
            }),
            formData,
          }}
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
            <AuditLogTimeline
              logs={formData.chassis_no ? getAuditLogs().filter((log) => log.ref_no === formData.chassis_no) : []}
              flat={true}
            />
          ) : (
            <>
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
                  label="รุ่นสินค้าย่อย"
                  value={formData.model}
                  onClick={() => setModal('model', true)}
                />
                <LookupField
                  label="แบบ"
                  value={formData.type_code}
                  onClick={() => setModal('type', true)}
                />
                <LookupField
                  label="สีรถ"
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

            </>
          )}
        </div>
      </div>
      
      <RecordCreatorInfo creatorName={userName} createdDate={recordDateDisplay} />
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
        <LookupModal open={modals.brand} title="เลือกยี่ห้อ" data={brands} columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} onSelect={(v: BrandItem) => { setFormData(p => ({ ...p, brand: v.brand_name })); setModal('brand', false); }} onClose={() => setModal('brand', false)} />
        <LookupModal open={modals.model} title="เลือกรุ่นสินค้าย่อย" data={models.filter(m => !formData.brand || m.brand_id === brands.find(b => b.brand_name === formData.brand)?.brand_id)} columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'รุ่นสินค้าย่อย' }]} onSelect={(v: ModelItem) => { setFormData(p => ({ ...p, model: v.model_name })); setModal('model', false); }} onClose={() => setModal('model', false)} />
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
        <LookupModal open={modals.color} title="เลือกสีรถ" data={colors} columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'สี' }]} onSelect={(v: StockColorItem) => { setFormData(p => ({ ...p, color: v.color_name })); setModal('color', false); }} onClose={() => setModal('color', false)} />

        <ContractPreviewModal
          open={modals.contract}
          onClose={() => setModal('contract', false)}
          contractNo={formData.contract_no}
        />
      </StepFormLayout>
    </div>
  );
};

export default VehicleEditDetailContainer;
