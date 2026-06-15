import { TbTools } from 'react-icons/tb';
import { InputField, FormSection, LookupField } from '@/components';

import type { StockRepairFormData, BranchItem, VehicleGrade } from '../types';
import { BodyText } from '@/components/data-display/Typography';

interface RepairInfoFormProps {
  formData: StockRepairFormData;
  setFormData: (data: StockRepairFormData) => void;
  branches: BranchItem[];
  setBranchModalOpen: (open: boolean) => void;
  setStaffModalOpen: (open: boolean) => void;
  setMechanicModalOpen: (open: boolean) => void;
  setChassisModalOpen: (open: boolean) => void;
  isReadOnly?: boolean;
}

const RepairInfoForm = ({
  formData,
  setFormData,
  branches,
  setBranchModalOpen,
  setStaffModalOpen,
  setMechanicModalOpen,
  setChassisModalOpen,
  isReadOnly = false
}: RepairInfoFormProps) => {
  const grades: { id: VehicleGrade; label: string; color: string }[] = [
    { id: 'A+', label: 'เกรด A+', color: 'bg-primary-600 shadow-primary-200' },
    { id: 'A', label: 'เกรด A', color: 'bg-primary-500 shadow-primary-100' },
    { id: 'B', label: 'เกรด B', color: 'bg-blue-500 shadow-blue-100' },
    { id: 'C', label: 'เกรด C', color: 'bg-amber-500 shadow-amber-100' },
  ];

  let staffDisplay = '';
  if (formData.staff_id) {
    staffDisplay = formData.staff_name ? `[${formData.staff_id}] ${formData.staff_name}` : formData.staff_id;
  }

  let mechanicDisplay = '';
  if (formData.mechanic_id) {
    mechanicDisplay = formData.mechanic_name ? `[${formData.mechanic_id}] ${formData.mechanic_name}` : formData.mechanic_id;
  }

  return (
    <div className="bg-transparent flex flex-col gap-6">

      <div className={`space-y-10 pt-4 ${isReadOnly ? 'pointer-events-none' : ''}`}>
      <FormSection title="ข้อมูลงานซ่อมรถ" cols={3}>
        <InputField
          label="เลขที่ JOB (Auto-run)"
          value={formData.job_no || 'ระบบสร้างอัตโนมัติ'}
          readOnly
          className="bg-slate-50 font-normal"
        />

        <InputField
          label="เลขที่บันทึก (Manual)"
          value={formData.record_no || ''}
          onChange={e => setFormData({ ...formData, record_no: e.target.value })}
          readOnly={isReadOnly}
          placeholder="ระบุเลขที่เอกสารอ้างอิง..."
          className="bg-primary-50/20 text-primary-700 font-normal"
        />

        <InputField
          label="วันที่บันทึก *"
          type="date"
          value={formData.record_date}
          onChange={e => setFormData({ ...formData, record_date: e.target.value })}
          readOnly={isReadOnly}
          required
        />

        <LookupField
          label="สาขาที่รับงาน *"
          value={branches.find((b: BranchItem) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
          onClick={() => !isReadOnly && setBranchModalOpen(true)}
          disabled={isReadOnly}
          required
          placeholder="เลือกสาขาที่รับงาน..."
        />

        <LookupField
          label="หมายเลขตัวถัง (CHASSIS NO.) *"
          value={formData.chassis_no}

          onClick={() => !isReadOnly && setChassisModalOpen(true)}
          disabled={isReadOnly}
          required
          placeholder="กรอกหรือเลือกเลขตัวถัง..."
        />

        <InputField
          label="เลขที่สัญญา (CONTRACT NO.)"
          value={formData.contract_no || ''}
          readOnly
          placeholder="ดึงข้อมูลอัตโนมัติจากระบบขาย..."
          className="text-primary-600 font-normal bg-slate-50"
        />

        <InputField
          label="ยี่ห้อรถ"
          value={formData.brand}
          onChange={e => setFormData({ ...formData, brand: e.target.value })}
          readOnly={isReadOnly}
          placeholder="ระบุยี่ห้อรถ..."
          className="uppercase font-normal"
        />

        <InputField
          label="รุ่น"
          value={formData.model_desc}
          onChange={e => setFormData({ ...formData, model_desc: e.target.value })}
          readOnly={isReadOnly}
          placeholder="รุ่นรถ..."
          className="uppercase font-normal"
        />

        <InputField
          label="แบบ"
          value={formData.sub_model}
          onChange={e => setFormData({ ...formData, sub_model: e.target.value })}
          readOnly={isReadOnly}
          placeholder="แบบรถ..."
          className="uppercase font-normal"
        />

        <InputField
          label="สีตัวรถ"
          value={formData.color}
          onChange={e => setFormData({ ...formData, color: e.target.value })}
          readOnly={isReadOnly}
          placeholder="ระบุสีรถ..."
          className="font-normal uppercase"
        />

        <InputField
          label="ทะเบียนรถ"
          value={formData.license_plate}
          onChange={e => setFormData({ ...formData, license_plate: e.target.value })}
          readOnly={isReadOnly}
          placeholder="ระบุเลขทะเบียน..."
          className="uppercase font-normal"
        />

        <div className="md:col-span-1 space-y-2">
          <BodyText as="span" className="font-medium text-gray-700 block cursor-pointer">เกรดรถ (ขาออก)</BodyText>
          <div className="bg-gray-50 p-1.5 rounded-xl flex items-center gap-1.5 border border-gray-100 shadow-inner h-10">
            {grades.map(g => (
              <button
                key={g.id}
                type="button"
                disabled={isReadOnly}
                onClick={() => setFormData({ ...formData, vehicle_grade: g.id })}
                className={
                  'flex-1 h-full rounded-lg text-xs font-bold transition-all ' +
                  (formData.vehicle_grade === g.id ? g.color + ' text-white shadow-md scale-105' : 'text-gray-400 hover:text-gray-600') +
                  (isReadOnly ? ' opacity-80 cursor-not-allowed' : '')
                }
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </FormSection>

      <FormSection title="ผู้รับผิดชอบ และ การตั้งค่าภาษี" cols={3}>
        <LookupField
          label="ผู้บันทึก"
          value={staffDisplay}
          onClick={() => !isReadOnly && setStaffModalOpen(true)}
          disabled={isReadOnly}
          placeholder="เลือกผู้บันทึก..."
        />
        <LookupField
          label="ช่างประจำงาน"
          value={mechanicDisplay}
          onClick={() => !isReadOnly && setMechanicModalOpen(true)}
          disabled={isReadOnly}
          placeholder="เลือกช่างประจำงาน..."
        />

        <div className="space-y-2">
          <BodyText as="span" className="font-medium text-gray-700 block cursor-pointer">อัตรา VAT</BodyText>
          <div className="flex items-center h-10 px-2">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.vat_rate === 7}
                disabled={isReadOnly}
                onChange={(e) => setFormData({ ...formData, vat_rate: e.target.checked ? 7 : 0 })}
                className="w-4 h-4 rounded text-primary-500 border-zinc-300 focus:ring-primary-500/20 cursor-pointer"
              />
              <BodyText className="text-xs font-medium text-gray-700">
                {formData.vat_rate === 7 ? 'คิดภาษีมูลค่าเพิ่ม 7%' : 'ไม่มีภาษี (0%)'}
              </BodyText>
            </label>
          </div>
        </div>
      </FormSection>
      </div>
    </div>
  );
};

export default RepairInfoForm;
