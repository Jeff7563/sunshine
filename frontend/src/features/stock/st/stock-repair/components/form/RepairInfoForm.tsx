import { FormField, FormSection, Button } from '@/components';
import { DatePicker } from '@/components/forms';
import {
  STOCK_INPUT_CLASS,
  STOCK_INPUT_READONLY_CLASS,
  StockReadonlyLookup,
} from '@/features/stock/components';
import type { StockRepairFormData } from '@/regionAPI/st/st_stock_repair/types';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import { BodyText } from '@/components/data-display/Typography';
import { usePdProductGrade } from '@/regionAPI/pd/pd_product_grade/hook';
import { FaCheck } from 'react-icons/fa6';
import { TbPlus } from 'react-icons/tb';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface RepairInfoFormProps {
  formData: StockRepairFormData;
  setFormData: (data: StockRepairFormData) => void;
  branches: BranchItem[];
  setChassisModalOpen: (open: boolean) => void;
  isReadOnly?: boolean;
  onAddLine?: () => void;
}

const RepairInfoForm = ({
  formData,
  setFormData,
  branches,
  setChassisModalOpen,
  isReadOnly = false,
  onAddLine,
}: RepairInfoFormProps) => {
  const { data: grades } = usePdProductGrade();
  const { account } = useAuth();

  const currentBranch = branches.find(
    (b) => b.id === formData.branch_id || b.branch_id === formData.branch_id,
  );
  const branchValue = currentBranch
    ? `[${currentBranch.branch_code}] ${currentBranch.branch_name}`
    : account?.branch_name || formData.branch_id || '';

  const staffDisplay = formData.staff_id
    ? formData.staff_name
      ? `[${formData.staff_id}] ${formData.staff_name}`
      : formData.staff_id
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

        <FormField label="วันที่บันทึกต้นทุนค่าซ่อม" required>
          <DatePicker
            value={formData.record_date || ''}
            onChange={(val: string) => setFormData({ ...formData, record_date: val })}
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="รหัสสาขาที่บันทึก" required>
          <input
            type="text"
            readOnly
            value={branchValue}
            placeholder="ดึงจากระบบอัตโนมัติ..."
            className={STOCK_INPUT_READONLY_CLASS}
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

        <FormField label="หมายเลขตัวถัง" required>
          <StockReadonlyLookup
            value={formData.chassis_no || ''}
            placeholder="กรอกหรือเลือกเลขตัวถัง..."
            onClick={() => setChassisModalOpen(true)}
            disabled={isReadOnly}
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

        <FormField label="ประเภทรถ">
          <div className="flex items-center gap-4 h-[38px]">
            <label className="flex items-center gap-2 cursor-pointer">
              <div className={`w-5 h-5 flex items-center justify-center rounded-md border-2 transition-colors ${
                formData.condition === 'รถใหม่' ? 'bg-primary-500 border-primary-500 text-white' : 'bg-white border-gray-300 text-transparent'
              }`}>
                <FaCheck size={12} className={formData.condition === 'รถใหม่' ? 'opacity-100' : 'opacity-0'} />
              </div>
              <input
                type="checkbox"
                className="hidden"
                disabled={isReadOnly}
                checked={formData.condition === 'รถใหม่'}
                onChange={() => {
                  setFormData({ 
                    ...formData, 
                    condition: 'รถใหม่', 
                    vehicle_grade: undefined 
                  });
                }}
              />
              <span className={`text-sm font-semibold ${formData.condition === 'รถใหม่' ? 'text-gray-900' : 'text-gray-600'}`}>รถใหม่</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <div className={`w-5 h-5 flex items-center justify-center rounded-md border-2 transition-colors ${
                formData.condition === 'รถมือสอง' ? 'bg-primary-500 border-primary-500 text-white' : 'bg-white border-gray-300 text-transparent'
              }`}>
                <FaCheck size={12} className={formData.condition === 'รถมือสอง' ? 'opacity-100' : 'opacity-0'} />
              </div>
              <input
                type="checkbox"
                className="hidden"
                disabled={isReadOnly}
                checked={formData.condition === 'รถมือสอง'}
                onChange={() => {
                  setFormData({ 
                    ...formData, 
                    condition: 'รถมือสอง', 
                    vehicle_grade: formData.vehicle_grade 
                  });
                }}
              />
              <span className={`text-sm font-semibold ${formData.condition === 'รถมือสอง' ? 'text-gray-900' : 'text-gray-600'}`}>รถมือสอง</span>
            </label>
          </div>
        </FormField>

        {formData.condition === 'รถมือสอง' && (
          <FormField label="เกรดรถ (ขาออก)">
            <select
              value={formData.vehicle_grade || ''}
              onChange={(e) => setFormData({ ...formData, vehicle_grade: e.target.value as any })}
              disabled={isReadOnly}
              className={`${STOCK_INPUT_CLASS} appearance-none bg-white`}
            >
              <option value="">-- เลือกเกรดรถ --</option>
              {grades.map((g) => (
                <option key={g.id} value={g.name}>{g.name}</option>
              ))}
            </select>
          </FormField>
        )}
      </FormSection>

      <FormSection
        title="ผู้รับผิดชอบ และการตั้งค่าภาษี"
        showDivider={false}
        cols={4}
        className="pt-1 border-t border-gray-100"
      >
        <FormField label="รหัสพนักงานที่บันทึก">
          <input
            type="text"
            readOnly
            value={staffDisplay}
            placeholder="ดึงจากระบบอัตโนมัติ..."
            className={STOCK_INPUT_READONLY_CLASS}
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

        {onAddLine && !isReadOnly ? (
          <div className="col-span-2 flex items-end justify-end">
            <Button variant="dark" size="lg" icon={TbPlus} onClick={onAddLine}>
              เพิ่มรายการ
            </Button>
          </div>
        ) : null}
      </FormSection>
    </div>
  );
};

export default RepairInfoForm;
