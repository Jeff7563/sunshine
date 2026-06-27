import { FormField, FormSection } from '@/components';
import { DatePicker } from '@/components/forms';
import {
  StockReadonlyLookup,
  STOCK_INPUT_CLASS,
  STOCK_INPUT_READONLY_CLASS,
} from '../../../components';
import type { StockRepairFormData, VehicleGrade } from '../types';
import type { BranchItem } from '../../../types';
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
  isReadOnly = false,
}: RepairInfoFormProps) => {
  const grades: { id: VehicleGrade; label: string; color: string }[] = [
    { id: 'A+', label: 'เกรด A+', color: 'bg-primary-600 shadow-primary-200' },
    { id: 'A', label: 'เกรด A', color: 'bg-primary-500 shadow-primary-100' },
    { id: 'B', label: 'เกรด B', color: 'bg-blue-500 shadow-blue-100' },
    { id: 'C', label: 'เกรด C', color: 'bg-amber-500 shadow-amber-100' },
  ];

  const currentBranch = branches.find(
    (b) => b.id === formData.branch_id || b.branch_id === formData.branch_id,
  );
  const branchValue = currentBranch
    ? `[${currentBranch.branch_code}] ${currentBranch.branch_name}`
    : '';

  const staffDisplay = formData.staff_id
    ? formData.staff_name
      ? `[${formData.staff_id}] ${formData.staff_name}`
      : formData.staff_id
    : '';

  const mechanicDisplay = formData.mechanic_id
    ? formData.mechanic_name
      ? `[${formData.mechanic_id}] ${formData.mechanic_name}`
      : formData.mechanic_id
    : '';

  return (
    <div className={`flex flex-col gap-3 ${isReadOnly ? 'pointer-events-none' : ''}`}>
      <FormSection title="ข้อมูลงานซ่อมรถ" showDivider={false} cols={4}>
        <FormField label="เลขที่บันทึกต้นทุนค่าซ่อม">
          <input
            type="text"
            readOnly
            value={formData.job_no || ''}
            placeholder="ระบบสร้างอัตโนมัติ"
            className={STOCK_INPUT_READONLY_CLASS}
          />
        </FormField>

        <FormField label="เลขที่บันทึก (Manual)">
          <input
            type="text"
            value={formData.record_no || ''}
            onChange={(e) => setFormData({ ...formData, record_no: e.target.value })}
            disabled={isReadOnly}
            placeholder="ระบุเลขที่เอกสารอ้างอิง..."
            className={STOCK_INPUT_CLASS}
          />
        </FormField>

        <FormField label="วันที่บันทึก" required>
          <DatePicker
            value={formData.record_date || ''}
            onChange={(val: string) => setFormData({ ...formData, record_date: val })}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="รหัสสาขาที่บันทึก" required>
          <StockReadonlyLookup
            value={branchValue}
            placeholder="เลือกรหัสสาขาที่บันทึก..."
            onClick={() => setBranchModalOpen(true)}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="หมายเลขตัวถัง" required>
          <StockReadonlyLookup
            value={formData.chassis_no || ''}
            placeholder="กรอกหรือเลือกเลขตัวถัง..."
            onClick={() => setChassisModalOpen(true)}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="เลขที่สัญญาขาย">
          <input
            type="text"
            readOnly
            value={formData.contract_no || ''}
            placeholder="ดึงข้อมูลอัตโนมัติจากระบบขาย..."
            className={STOCK_INPUT_READONLY_CLASS}
          />
        </FormField>

        <FormField label="ยี่ห้อ">
          <input
            type="text"
            value={formData.brand || ''}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            disabled={isReadOnly}
            placeholder="ระบุยี่ห้อ..."
            className={`${STOCK_INPUT_CLASS} uppercase`}
          />
        </FormField>

        <FormField label="รุ่นย่อย">
          <input
            type="text"
            value={formData.model_desc || ''}
            onChange={(e) => setFormData({ ...formData, model_desc: e.target.value })}
            disabled={isReadOnly}
            placeholder="รุ่นรถ..."
            className={`${STOCK_INPUT_CLASS} uppercase`}
          />
        </FormField>

        <FormField label="แบบ">
          <input
            type="text"
            value={formData.sub_model || ''}
            onChange={(e) => setFormData({ ...formData, sub_model: e.target.value })}
            disabled={isReadOnly}
            placeholder="แบบรถ..."
            className={`${STOCK_INPUT_CLASS} uppercase`}
          />
        </FormField>

        <FormField label="สี">
          <input
            type="text"
            value={formData.color || ''}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            disabled={isReadOnly}
            placeholder="ระบุสีรถ..."
            className={`${STOCK_INPUT_CLASS} uppercase`}
          />
        </FormField>

        <FormField label="ทะเบียนรถ">
          <input
            type="text"
            value={formData.license_plate || ''}
            onChange={(e) => setFormData({ ...formData, license_plate: e.target.value })}
            disabled={isReadOnly}
            placeholder="ระบุเลขทะเบียน..."
            className={`${STOCK_INPUT_CLASS} uppercase`}
          />
        </FormField>

        <FormField label="เกรดรถ (ขาออก)">
          <div className="bg-gray-50 p-1.5 rounded-xl flex items-center gap-1.5 border border-gray-100 shadow-inner h-[38px]">
            {grades.map((g) => (
              <button
                key={g.id}
                type="button"
                disabled={isReadOnly}
                onClick={() => setFormData({ ...formData, vehicle_grade: g.id })}
                className={
                  'flex-1 h-full rounded-lg text-xs font-bold transition-all ' +
                  (formData.vehicle_grade === g.id
                    ? g.color + ' text-white shadow-md scale-105'
                    : 'text-gray-400 hover:text-gray-600') +
                  (isReadOnly ? ' opacity-80 cursor-not-allowed' : '')
                }
              >
                {g.label}
              </button>
            ))}
          </div>
        </FormField>
      </FormSection>

      <FormSection
        title="ผู้รับผิดชอบ และการตั้งค่าภาษี"
        showDivider={false}
        cols={4}
        className="pt-1 border-t border-gray-100"
      >
        <FormField label="รหัสพนักงานที่บันทึก">
          <StockReadonlyLookup
            value={staffDisplay}
            placeholder="เลือกรหัสพนักงานที่บันทึก..."
            onClick={() => setStaffModalOpen(true)}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="ช่างประจำงาน">
          <StockReadonlyLookup
            value={mechanicDisplay}
            placeholder="เลือกช่างประจำงาน..."
            onClick={() => setMechanicModalOpen(true)}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="อัตราภาษี">
          <div className="flex items-center h-[38px] px-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.vat_rate === 7}
                disabled={isReadOnly}
                onChange={(e) =>
                  setFormData({ ...formData, vat_rate: e.target.checked ? 7 : 0 })
                }
                className="w-4 h-4 rounded text-primary-500 border-zinc-300 focus:ring-primary-500/20"
              />
              <BodyText className="text-sm font-medium text-gray-700">
                {formData.vat_rate === 7 ? 'คิดภาษีมูลค่าเพิ่ม 7%' : 'ไม่มีภาษี (0%)'}
              </BodyText>
            </label>
          </div>
        </FormField>
      </FormSection>
    </div>
  );
};

export default RepairInfoForm;
