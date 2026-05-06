/**
 * หน้า "แก้ไขรายละเอียดรถ" (Edit Vehicle Details)
 * ทำหน้าที่: ใช้สำหรับแก้ไขข้อมูลทางเทคนิคของรถ เช่น เลขเครื่อง, ยี่ห้อ, รุ่น, แบบ, สี, และข้อมูลการแจ้งย้าย
 * ช่วยให้ผู้ใช้งานสามารถปรับปรุงข้อมูลรถในสต็อกให้ถูกต้องตามสภาพจริงหรือเอกสารที่อัปเดต
 */
import { useState, useRef, useCallback } from 'react';
import { FaFloppyDisk } from 'react-icons/fa6';
import { TbEdit, TbPlus, TbLayoutColumns, TbCar, TbFileText, TbSettings, TbArrowLeft } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { PageHeader, LookupModal, ScrollToTop } from '../../components';
import { FormInput, LookupInput, FormSelect, SidebarSection, SidebarButton } from '../../components/FormElements';
import { useStockReceive } from '../../stock-receive/hooks/useStockReceive';
import { useMotorcycleCategories } from '@/features/motorcycles/hooks/useMotorcycles';
import { useEmployee } from '@/features/parameters/setup-company/employee/hooks/useEmployee';
import type {
  VehicleEditDetailFormData,
  LookupVehicleItem,
  BrandItem,
  ModelItem,
  ColorItem,
  EmployeeItem
} from '../types';

const emptyForm: VehicleEditDetailFormData = {
  chassis_no: '', engine_no: '', brand: '', model: '', type_code: '',
  color: '', engine_size: '', contract_no: '', product_group: '',
  status: '', sale_type: '', new_engine_no: '',
  key_no: '', vin_no: '', vehicle_registration: '', sale_date: '',
  grade: '', grade_in: '', grade_out: '',
  receiver_code: '', mileage: '0', ref_no: '', transfer_no: '', transfer_date: ''
};

const gradeOptions = [
  { value: '', label: '-- เลือกเกรด --' },
  ...['A+', 'A', 'B', 'C', 'D'].map(g => ({ value: g, label: `เกรด ${g}` }))
];

const saleTypeOptions = [
  { value: 'C', label: 'C - ขายสด' },
  { value: 'A', label: 'A - ส่งเอเย่นต์' },
  { value: 'F', label: 'F - ส่งไฟแนนซ์' },
  { value: 'H', label: 'H - เช่าซื้อ' }
];

const VehicleEditDetailPage = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items: vehicles } = useStockReceive();
  const { brands, models, colors } = useMotorcycleCategories();
  const { data: employees } = useEmployee();

  const [formData, setFormData] = useState<VehicleEditDetailFormData>({
    ...emptyForm,
    status: 'N',
    grade_in: 'A',
    grade_out: 'B',
    sale_type: 'C'
  });

  const [modals, setModals] = useState({ chassis: false, brand: false, model: false, type: false, color: false, receiver: false });
  const setModal = useCallback((k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v })), []);

  const handleNew = useCallback(() => {
    setFormData({ ...emptyForm, status: 'N', grade_in: 'A', grade_out: 'B', sale_type: 'C' });
  }, []);

  const handleSubmit = useCallback(() => {
    if (!formData.chassis_no) {
      Alert.warning('กรุณาเลือกข้อมูลรถ', 'กรุณาระบุเลขตัวถังที่ต้องการแก้ไข');
      return;
    }
    Alert.success('บันทึกการแก้ไขสำเร็จ');
    handleNew();
  }, [formData.chassis_no, handleNew]);

  const handleChange = (field: keyof VehicleEditDetailFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setFormData(p => ({ ...p, [field]: e.target.value }));

  return (
    <div className="relative min-h-screen bg-[#fcfdfe] text-slate-900 antialiased overflow-hidden flex flex-col h-full">
      <div ref={scrollRef} className="flex flex-col h-full overflow-y-auto pb-20">

        {/* Premium Custom Header (Direct Implementation) */}
        <div className="bg-white border-b border-slate-100 px-6 lg:px-8 py-6 sticky top-0 z-50 shadow-sm backdrop-blur-md bg-white/90">
          <div className="flex items-center justify-between w-full max-w-[1580px] mx-auto">
            <div className="flex items-center gap-5">
              {/* Back Button */}
              <button
                onClick={() => window.history.back()}
                className="w-11 h-11 flex items-center justify-center border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all shadow-sm shrink-0"
              >
                <TbArrowLeft size={22} />
              </button>

              {/* Icon Box */}
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center shadow-sm border border-orange-100 shrink-0">
                <TbEdit className="w-6 h-6 text-orange-500" />
              </div>

              {/* Title Area */}
              <div>
                <h2 className="text-2xl font-bold text-gray-950 tracking-tight leading-tight">แก้ไขรายละเอียดรถ</h2>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleNew}
                className="px-6 py-2.5 bg-white border-2 border-orange-200 rounded-xl text-sm font-bold text-orange-600 hover:bg-orange-50 transition-all flex items-center gap-2 shadow-sm"
              >
                <TbPlus size={20} /> เริ่มรายการใหม่
              </button>
              <button
                onClick={handleSubmit}
                className="px-10 py-2.5 bg-orange-500 text-white rounded-xl hover:bg-orange-600 text-sm font-black shadow-lg shadow-orange-200/50 transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
              >
                <FaFloppyDisk size={18} /> ยืนยันการแก้ไข
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 lg:p-8 max-w-[1580px] mx-auto w-full">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">

            <div className="xl:col-span-9 space-y-6">

              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                  <TbLayoutColumns className="text-orange-500" size={20} />
                  <span className="text-base font-semibold text-slate-800 tracking-tight">ข้อมูลการแจ้งย้าย</span>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
                  <FormInput label="เลขที่แจ้งย้าย" value={formData.transfer_no} onChange={handleChange('transfer_no')} />
                  <FormInput label="เลขอ้างอิง" value={formData.ref_no} onChange={handleChange('ref_no')} />
                  <FormInput label="วันที่แจ้งย้าย" type="date" value={formData.transfer_date} onChange={handleChange('transfer_date')} />
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                  <TbCar className="text-orange-500" size={20} />
                  <span className="text-base font-semibold text-slate-800 tracking-tight">ข้อมูลหลักของรถ</span>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-6">
                  <LookupInput label="เลขตัวถัง" value={formData.chassis_no} onClick={() => setModal('chassis', true)} required />
                  <FormInput label="เลขเครื่องยนต์" value={formData.engine_no} onChange={handleChange('engine_no')} />
                  <LookupInput label="ยี่ห้อรถ" value={formData.brand} onClick={() => setModal('brand', true)} readOnlyStyle />
                  <LookupInput label="รุ่น (Model)" value={formData.model} onClick={() => setModal('model', true)} readOnlyStyle />
                  <LookupInput label="แบบ (Type)" value={formData.type_code} onClick={() => setModal('type', true)} readOnlyStyle />
                  <LookupInput label="สีรถ (Color)" value={formData.color} onClick={() => setModal('color', true)} readOnlyStyle />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                    <TbFileText className="text-blue-500" size={20} />
                    <span className="text-base font-semibold text-slate-800 tracking-tight">สัญญาและการขาย</span>
                  </div>
                  <div className="p-8 space-y-5">
                    <div className="grid grid-cols-2 gap-5">
                      <FormSelect label="ประเภทการขาย" value={formData.sale_type} onChange={handleChange('sale_type')} options={saleTypeOptions} />
                      <FormInput label="วันที่ขาย" type="date" value={formData.sale_date} onChange={handleChange('sale_date')} />
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                      <FormInput label="เลขที่สัญญา" value={formData.contract_no} onChange={handleChange('contract_no')} />
                      <LookupInput label="รหัสผู้รับรถ" value={formData.receiver_code} onClick={() => setModal('receiver', true)} />
                    </div>
                    <FormInput label="กลุ่มสินค้า" value={formData.product_group} onChange={handleChange('product_group')} />
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-3">
                    <TbSettings className="text-emerald-500" size={20} />
                    <span className="text-base font-semibold text-slate-800 tracking-tight">เทคนิคและทะเบียน</span>
                  </div>
                  <div className="p-8 space-y-5">
                    <div className="grid grid-cols-2 gap-5">
                      <FormInput label="VIN NO." value={formData.vin_no} onChange={handleChange('vin_no')} />
                      <FormInput label="เลขทะเบียนรถ" value={formData.vehicle_registration} onChange={handleChange('vehicle_registration')} />
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                      <FormInput label="เลขที่กุญแจ" value={formData.key_no} onChange={handleChange('key_no')} />
                      <FormInput label="เลขไมล์" type="text" inputMode="numeric" value={formData.mileage} onChange={handleChange('mileage')} />
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                      <FormInput label="ขนาดเครื่องยนต์" value={formData.engine_size} onChange={handleChange('engine_size')} />
                      <FormInput label="เลขเครื่องยนต์ใหม่" value={formData.new_engine_no} onChange={handleChange('new_engine_no')} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-3 space-y-8 border-l border-slate-100 pl-8">
              <SidebarSection title="สถานะรถ">
                <SidebarButton label="รถใหม่ (N)" active={formData.status === 'N'} onClick={() => handleChange('status')({ target: { value: 'N' } } as any)} />
                <SidebarButton label="รถเก่า (O)" active={formData.status === 'O'} onClick={() => handleChange('status')({ target: { value: 'O' } } as any)} />
              </SidebarSection>

              <SidebarSection title="การจัดการเกรดรถ">
                <FormSelect label="เกรดขาเข้า" value={formData.grade_in} onChange={handleChange('grade_in')} options={gradeOptions} />
                <FormSelect label="เกรดขาออก" value={formData.grade_out} onChange={handleChange('grade_out')} options={gradeOptions} />
              </SidebarSection>

              <SidebarSection title="Sale Type Legend">
                <div className="bg-slate-50/50 rounded-[2rem] p-6 border border-slate-100 space-y-4">
                  {saleTypeOptions.map(s => (
                    <div key={s.value} className="flex items-center gap-4 group">
                      <div className="w-10 h-10 flex items-center justify-center bg-white rounded-xl border border-slate-200 text-base font-black text-orange-500 shadow-sm group-hover:scale-110 transition-transform">{s.value}</div>
                      <span className="text-base font-semibold text-slate-600 tracking-tight">{s.label.split(' - ')[1]}</span>
                    </div>
                  ))}
                </div>
              </SidebarSection>
            </div>
          </div>
        </div>

        <LookupModal
          open={modals.chassis} title="ค้นหาและเลือกใบรับรถ"
          data={vehicles.flatMap(item => item.vehicles.map(v => ({ ...v, receive_id: item.receive_id })))}
          columns={[
            { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
            { key: 'brand', label: 'ยี่ห้อ' },
            { key: 'model_desc', label: 'รุ่นรถ' },
            { key: 'status', label: 'สถานะ' }
          ]}
          onSelect={(v: LookupVehicleItem) => {
            setFormData(p => ({
              ...p,
              chassis_no: v.chassis_no,
              brand: v.brand ?? '',
              model: v.model_desc ?? '',
              color: v.color ?? '',
              engine_no: v.engine_no ?? '',
              vin_no: v.chassis_no
            }));
            setModal('chassis', false);
          }}
          onClose={() => setModal('chassis', false)}
        />
        <LookupModal open={modals.brand} title="เลือกยี่ห้อรถ" data={brands} columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ยี่ห้อ' }]} onSelect={(v: BrandItem) => { setFormData(p => ({ ...p, brand: v.brand_name })); setModal('brand', false); }} onClose={() => setModal('brand', false)} />
        <LookupModal open={modals.model} title="เลือกรุ่นรถ" data={models.filter(m => !formData.brand || m.brand_name === formData.brand)} columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'รุ่น' }]} onSelect={(v: ModelItem) => { setFormData(p => ({ ...p, model: v.model_name })); setModal('model', false); }} onClose={() => setModal('model', false)} />
        <LookupModal open={modals.type} title="เลือกแบบรถ" data={[]} columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'แบบ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, type_code: v.name })); setModal('type', false); }} onClose={() => setModal('type', false)} />
        <LookupModal open={modals.color} title="เลือกสีรถ" data={colors} columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'สี' }]} onSelect={(v: ColorItem) => { setFormData(p => ({ ...p, color: v.color_name })); setModal('color', false); }} onClose={() => setModal('color', false)} />
        <LookupModal open={modals.receiver} title="เลือกผู้รับรถ" data={employees} columns={[{ key: 'employee_code', label: 'รหัสพนักงาน' }, { key: 'display_name', label: 'ชื่อ-นามสกุล' }]} onSelect={(v: EmployeeItem) => { setFormData(p => ({ ...p, receiver_code: v.employee_code })); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      </div>
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default VehicleEditDetailPage;
