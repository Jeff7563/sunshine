import { useState, useRef, useCallback, useEffect } from 'react';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { TbEdit, TbLayoutColumns, TbCar, TbFileText, TbSettings, TbFileCheck, TbInfoCircle, TbLock } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { 
  StickyFormHeader, 
  LookupModal, 
  ScrollToTop, 
  InputField, 
  SelectField, 
  LookupField, 
  DatePicker,
  SegmentedControl,
  BodyText, 
  SectionTitle 
} from '@/components';
import { ContractPreviewModal, AuditLogTimeline } from '../../../components';

import { useEmployee } from '@/features/parameters/setup-organization/employees/hooks/useEmployee';
import { trackChanges, createAuditEntry } from '../../../utils/auditLogger';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import type {
  VehicleEditDetailFormData,
  BrandItem,
  ModelItem,
  ColorItem,
  EmployeeItem
} from '../types';
import type { MasterVehicle } from '../../../types';
import { useSetupProduct } from '../../../../parameters/setup-product/shared/hooks/useSetupProduct';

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
  const scrollRef = useRef<HTMLDivElement>(null);
  const { vehicles, isLoading: isVehiclesLoading, upsertVehicle } = useVehicleMaster();
  const { brands, models, colors } = useSetupProduct();
  const { data: employees } = useEmployee();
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

  const [originalData, setOriginalData] = useState<any>(null);

  const [modals, setModals] = useState({ chassis: false, brand: false, model: false, type: false, color: false, receiver: false, contract: false });
  const setModal = useCallback((k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v })), []);

  const [isTransactionActive, setIsTransactionActive] = useState(false);

  const handleNew = useCallback((isQuickAction = false) => {
    const startNew = () => {
      setFormData({
        ...emptyForm,
        status: 'N',
        grade_in: 'A',
        grade_out: 'B',
        sale_type: 'C'
      });
      setOriginalData(null);
      setIsTransactionActive(true);
    };

    if (isTransactionActive) {
      Alert.confirm('ยกเลิกการแก้ไข?', 'คุณต้องการยกเลิกการแก้ไขนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then(r => {
        if (r.isConfirmed) {
          setFormData({
            ...emptyForm,
            status: 'N',
            grade_in: 'A',
            grade_out: 'B',
            sale_type: 'C'
          });
          setOriginalData(null);
          setIsTransactionActive(false);
        }
      });
      return;
    }

    if (isQuickAction === true) { startNew(); return; }
    startNew();
  }, [isTransactionActive]);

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
    backUrl: -1
  });

  const handleSubmit = useCallback(() => {
    if (!formData.chassis_no) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาเลือกข้อมูลรถที่ต้องการแก้ไขก่อน');
      return;
    }

    if (!formData.edit_reason || formData.edit_reason.trim().length < 5) {
      Alert.warning('กรุณาระบุเหตุผล', 'การแก้ไขข้อมูลรถจำเป็นต้องระบุเหตุผลในการแก้ไขอย่างน้อย 5 ตัวอักษร เพื่อบันทึกในระบบ Audit Log');
      return;
    }

    Alert.confirm('ยืนยันการบันทึก?', 'คุณต้องการบันทึกการเปลี่ยนแปลงข้อมูลรายละเอียดรถใช่หรือไม่?').then(async r => {
      if (r.isConfirmed) {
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
      }
    });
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

  let receiverDisplay = '';
  if (formData.receiver_code) {
    const emp = employees?.find(e => e.employee_code === formData.receiver_code);
    if (emp) {
      receiverDisplay = `${formData.receiver_code} - ${emp.first_name} ${emp.last_name}`;
    } else {
      receiverDisplay = formData.receiver_code;
    }
  }

  return (
    <div className="relative min-h-screen bg-white text-slate-900 antialiased overflow-hidden flex flex-col h-full">
      <div ref={scrollRef} className="flex flex-col h-full overflow-y-auto pb-20">

        {/* Standardized V4 Sticky Header */}
        <StickyFormHeader
          title="แก้ไขรายละเอียดรถ"
          icon={TbEdit}
          onBack={handleGoBack}
          onSave={handleSubmit}
          onNew={handleNew}
          newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          recorderName={userName} 
          recordDate={recordDateDisplay}
          docNo={formData.chassis_no || '--'}
          docLabel="CHASSIS NO."
          saveLabel="ยืนยันการแก้ไข"
        />

        <div className="p-6 lg:p-8 max-w-[1600px] mx-auto w-full relative">
          {(!isTransactionActive) && (
             <div 
                className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
                onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเปิดใช้งานฟอร์มและเลือกข้อมูลรถที่ต้องการแก้ไข')}
             />
          )}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

            {/* Left Panel - Forms */}
            <div className="lg:col-span-9 space-y-6">

              {/* Section: Transfer Information */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                  <TbLayoutColumns className="text-primary-500" size={20} />
                  <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">ข้อมูลการแจ้งย้าย</SectionTitle>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <InputField 
                    label="เลขที่แจ้งย้าย" 
                    value={formData.transfer_no} 
                    onChange={handleChange('transfer_no')} 
                    onBlur={(e) => handleSearchByField('transfer_no' as any, e.target.value)} 
                  />
                  <InputField 
                    label="เลขอ้างอิง" 
                    value={formData.ref_no} 
                    onChange={handleChange('ref_no')} 
                    onBlur={(e) => handleSearchByField('ref_no' as any, e.target.value)} 
                  />
                  <DatePicker 
                    label="วันที่แจ้งย้าย" 
                    value={formData.transfer_date} 
                    onChange={(val) => setFormData(p => ({ ...p, transfer_date: val }))} 
                  />
                </div>
              </div>

              {/* Section: Main Vehicle Details */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                  <TbCar className="text-primary-500" size={20} />
                  <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">ข้อมูลหลักของรถ</SectionTitle>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <LookupField
                    label="ค้นหารถ (เลขตัวถัง/เลขสัญญา)"
                    value={formData.chassis_no || formData.contract_no}
                    onClick={() => setModal('chassis', true)}
                    required
                  />
                  <InputField 
                    label="เลขเครื่องยนต์" 
                    value={formData.engine_no} 
                    onChange={handleChange('engine_no')} 
                  />
                  <LookupField 
                    label="ยี่ห้อรถ" 
                    value={formData.brand} 
                    onClick={() => setModal('brand', true)} 
                  />
                  <LookupField 
                    label="รุ่น (Model)" 
                    value={formData.model} 
                    onClick={() => setModal('model', true)} 
                  />
                  <LookupField 
                    label="แบบ (Type)" 
                    value={formData.type_code} 
                    onClick={() => setModal('type', true)} 
                  />
                  <LookupField 
                    label="สีรถ (Color)" 
                    value={formData.color} 
                    onClick={() => setModal('color', true)} 
                  />
                </div>
              </div>

              {/* Section: Sales & Contract & Technical Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Contract & Sales Card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                    <TbFileText className="text-blue-500" size={20} />
                    <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">สัญญาและการขาย</SectionTitle>
                  </div>
                  <div className="p-6 space-y-4 flex-1">
                    <div className="grid grid-cols-2 gap-4">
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
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <InputField 
                        label="เลขที่สัญญา" 
                        value={formData.contract_no} 
                        onChange={handleChange('contract_no')} 
                        onBlur={(e: any) => handleSearchByField('contract_no', e.target.value)} 
                      />
                      <LookupField 
                        label="รหัสผู้รับรถ" 
                        value={receiverDisplay} 
                        onClick={() => setModal('receiver', true)} 
                      />
                    </div>
                    <InputField 
                      label="กลุ่มสินค้า" 
                      value={formData.product_group} 
                      onChange={handleChange('product_group')} 
                    />
                  </div>
                </div>

                {/* Technical & Registration Card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                    <TbSettings className="text-primary-500" size={20} />
                    <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">เทคนิคและทะเบียน</SectionTitle>
                  </div>
                  <div className="p-6 space-y-4 flex-1">
                    <div className="grid grid-cols-2 gap-4">
                      <InputField 
                        label="VIN NO." 
                        value={formData.vin_no} 
                        onChange={handleChange('vin_no')} 
                      />
                      <InputField 
                        label="เลขทะเบียนรถ" 
                        value={formData.vehicle_registration} 
                        onChange={handleChange('vehicle_registration')} 
                      />
                    </div>
                    <InputField 
                      label="เลขไมล์" 
                      type="text" 
                      inputMode="numeric" 
                      value={formData.mileage} 
                      onChange={handleChange('mileage')} 
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <InputField 
                        label="ขนาดเครื่องยนต์" 
                        value={formData.engine_size} 
                        onChange={handleChange('engine_size')} 
                      />
                      <InputField 
                        label="เลขเครื่องยนต์ใหม่" 
                        value={formData.new_engine_no} 
                        onChange={handleChange('new_engine_no')} 
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Section: Edit Reason */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                  <TbFileCheck className="text-slate-700" size={20} />
                  <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">ระบุเหตุผลการแก้ไข <span className="text-rose-500">*</span></SectionTitle>
                </div>
                <div className="p-6">
                  <textarea
                    rows={4}
                    value={formData.edit_reason}
                    onChange={handleChange('edit_reason')}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-normal text-slate-800 outline-none bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all resize-none shadow-sm placeholder:text-slate-300"
                    placeholder="กรุณาระบุเหตุผลอย่างละเอียดอย่างน้อย 5 ตัวอักษร..."
                  />
                </div>
              </div>

            </div>

            {/* Right Panel - Sidebar Options */}
            <div className="lg:col-span-3 space-y-6">

              {/* Edit Mode Information */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-1 h-4 bg-primary-500 rounded-full" />
                  <SectionTitle as="h4" className="text-sm font-bold text-slate-800 m-0">โหมดการแก้ไข</SectionTitle>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {formData.contract_no ? (
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 shadow-sm animate-in fade-in zoom-in-95 duration-300">
                        โหมดอ้างอิงสัญญา
                      </span>
                    ) : (
                      <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-50 text-primary-700 border border-primary-100 shadow-sm animate-in fade-in zoom-in-95 duration-300">
                        รถในสต็อก
                      </span>
                    )}
                  </div>
                  <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100 space-y-3">
                    <BodyText as="p" className="text-xs text-slate-500 leading-relaxed italic">
                      {formData.contract_no
                        ? 'ตรวจพบเลขสัญญา: การแก้ไขจะอ้างอิงตามสัญญาและไม่กระทบสต็อกหลัก'
                        : 'รถในสต็อก: การแก้ไขจะอ้างอิงตามเลขตัวถังและไม่กระทบรถที่ขายแล้ว'}
                    </BodyText>
                    {formData.contract_no && (
                      <button
                        onClick={() => setModal('contract', true)}
                        className="w-full py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl text-xs font-bold text-blue-600 transition-all flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
                      >
                        <TbFileText size={16} /> ดูข้อมูลสัญญา
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Vehicle Status (SegmentedControl) */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-1 h-4 bg-primary-500 rounded-full" />
                  <SectionTitle as="h4" className="text-sm font-bold text-slate-800 m-0">สถานะรถ</SectionTitle>
                </div>
                <SegmentedControl
                  options={[
                    { label: 'รถใหม่ (N)', value: 'N' },
                    { label: 'รถเก่า (O)', value: 'O' }
                  ]}
                  value={formData.status}
                  onChange={(val) => setFormData(p => ({ ...p, status: val }))}
                  layout="vertical"
                />
              </div>

              {/* Grades Management */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-1 h-4 bg-primary-500 rounded-full" />
                  <SectionTitle as="h4" className="text-sm font-bold text-slate-800 m-0">การจัดการเกรดรถ</SectionTitle>
                </div>
                <div className="space-y-4">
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
                </div>
              </div>

              {/* Sales Type Quick Reference */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-1 h-4 bg-primary-500 rounded-full" />
                  <SectionTitle as="h4" className="text-sm font-bold text-slate-800 m-0">ประเภทการขาย</SectionTitle>
                </div>
                <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100 space-y-3">
                  {saleTypeOptions.map(s => (
                    <div key={s.value} className="flex items-center gap-3 group">
                      <div className="w-7 h-7 flex items-center justify-center bg-white rounded-lg border border-slate-200 text-xs font-bold text-primary-500 shadow-sm shrink-0">
                        {s.value}
                      </div>
                      <BodyText as="span" className="text-xs font-semibold text-slate-600">
                        {s.label.split(' - ')[1]}
                      </BodyText>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Lookup Modals */}
        <LookupModal
          open={modals.chassis} title="ค้นหาและเลือกข้อมูลรถ"
          isLoading={isVehiclesLoading}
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
        <LookupModal open={modals.receiver} title="เลือกผู้รับรถ" data={employees} columns={[{ key: 'employee_code', label: 'รหัสพนักงาน' }, { key: 'display_name', label: 'ชื่อ-นามสกุล' }]} onSelect={(v: EmployeeItem) => { setFormData(p => ({ ...p, receiver_code: v.employee_code })); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />

        <ContractPreviewModal 
          open={modals.contract} 
          onClose={() => setModal('contract', false)} 
          contractNo={formData.contract_no} 
        />

        {/* Audit Trail - History */}
        {formData.chassis_no && (
          <div className="mt-8 px-6 lg:px-8 max-w-[1600px] mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6">
                <TbInfoCircle className="text-primary-500" size={20} />
                <SectionTitle as="h3" className="text-sm font-bold text-slate-800 m-0">ประวัติการแก้ไขข้อมูลรายละเอียดรถ (Audit Trail)</SectionTitle>
              </div>
              <AuditLogTimeline 
                logs={[
                  {
                    log_id: '3',
                    action_type: 'UPDATE',
                    module_name: 'vehicle-edit-detail',
                    ref_no: formData.chassis_no,
                    performed_by: 'กิตติศักดิ์ รักดี (S003)',
                    performed_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), 
                    reason: 'แก้ไขเลขเครื่องยนต์เนื่องจากบันทึกผิดพลาดในขั้นตอนรับรถ',
                    changes: [
                      { field_name: 'engine_no', field_label: 'เลขเครื่องยนต์', old_value: 'ENG-OLD-123', new_value: formData.engine_no }
                    ]
                  },
                  {
                    log_id: '2',
                    action_type: 'UPDATE',
                    module_name: 'stock-transfer',
                    ref_no: formData.chassis_no,
                    performed_by: 'สมชาย สายซ่อม (S001)',
                    performed_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), 
                    reason: 'โอนย้ายรถจากคลังสำนักงานใหญ่ เข้าคลังสาขาเชียงใหม่',
                    changes: [
                      { field_name: 'warehouse_id', field_label: 'คลังสินค้า', old_value: 'คลังกลาง (W01)', new_value: 'คลังสาขาเชียงใหม่ (W03)' }
                    ]
                  },
                  {
                    log_id: '1',
                    action_type: 'CREATE',
                    module_name: 'stock-receive',
                    ref_no: formData.chassis_no,
                    performed_by: 'SYSTEM AUTO',
                    performed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), 
                    reason: 'รับรถใหม่เข้าสต็อก (RCV-2026-0002)'
                  }
                ]} 
              />
            </div>
          </div>
        )}
      </div>
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default VehicleEditDetailPage;
