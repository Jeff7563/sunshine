import { FormField, FormSection } from '@/components';
import { DatePicker } from '@/components/forms';
import { STOCK_INPUT_READONLY_CLASS } from '@/features/stock/components';
import type { StockRepairFormData } from '@/regionAPI/st/st_stock_repair/types';
import type { BranchItem } from '@/regionAPI/st/st_stock_shared/types';
import { useAuth } from '@/features/auth/hooks/useAuth';

interface RepairImportHeaderFormProps {
  formData: StockRepairFormData;
  setFormData: (data: StockRepairFormData) => void;
  branches: BranchItem[];
  isReadOnly?: boolean;
}

/** Tab การนำเข้า — เฉพาะฟิลด์หัวเอกสาร (ไม่มีข้อมูลรถ) */
const RepairImportHeaderForm = ({
  formData,
  setFormData,
  branches,
  isReadOnly = false,
}: RepairImportHeaderFormProps) => {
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
      <FormSection title="ข้อมูลเอกสารนำเข้า" showDivider={false} cols={4}>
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

        <FormField label="รหัสพนักงานที่บันทึก">
          <input
            type="text"
            readOnly
            value={staffDisplay}
            placeholder="ดึงจากระบบอัตโนมัติ..."
            className={STOCK_INPUT_READONLY_CLASS}
          />
        </FormField>

        <FormField label="สาขาที่บันทึก" required>
          <input
            type="text"
            readOnly
            value={branchValue}
            placeholder="ดึงจากระบบอัตโนมัติ..."
            className={STOCK_INPUT_READONLY_CLASS}
          />
        </FormField>
      </FormSection>
    </div>
  );
};

export default RepairImportHeaderForm;
