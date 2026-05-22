import { TbBuildingWarehouse, TbFileDescription } from 'react-icons/tb';
import { LookupInput } from '@/features/stock/components/FormElements';
import { FormSection, FormField } from '@/components';
import type { TransferWarehouseFormData } from '../types';
import type { BranchItem, WarehouseItem } from '../../types';

interface WarehouseTransferHeaderFormProps {
  formData: TransferWarehouseFormData;
  handleInputChange: (key: keyof TransferWarehouseFormData, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  branchWarehouses: WarehouseItem[];
  userName: string;
  isReadOnly?: boolean;
}

const WarehouseTransferHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  branchWarehouses,
  isReadOnly,
}: WarehouseTransferHeaderFormProps) => {

  return (
    <div className="p-8 space-y-8">

      <FormSection title="ข้อมูลเอกสาร" cols={2} showDivider={false}>
        <FormField label="เลขที่เอกสาร">
          <div className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-xs font-semibold cursor-default select-none">
            {formData.transfer_no || 'ระบบจะรันเลขให้อัตโนมัติ'}
          </div>
        </FormField>

        <FormField label="วันที่โอนย้าย" required>
          <input
            type="date"
            value={formData.transfer_date}
            onChange={e => handleInputChange('transfer_date', e.target.value)}
            disabled={isReadOnly}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all bg-white shadow-sm disabled:bg-gray-50 disabled:text-gray-400"
          />
        </FormField>
      </FormSection>

      <FormSection title="ต้นทาง → ปลายทาง" cols={2} showDivider={true}>
        <FormField label="สาขาที่โอน" required>
          <LookupInput
            label=""
            value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''}
            onClick={isReadOnly ? undefined : () => setModal('branch', true)}
            placeholder="เลือกสาขา..."
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="พนักงานที่โอน">
          <LookupInput
            label=""
            value={formData.transfer_staff_id}
            onClick={isReadOnly ? undefined : () => setModal('staff', true)}
            placeholder="เจ้าหน้าที่ผู้โอน..."
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="จากคลังต้นทาง" required>
          <LookupInput
            label=""
            value={branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''}
            onClick={isReadOnly ? undefined : () => setModal('fromWarehouse', true)}
            placeholder="เลือกคลังต้นทาง..."
            disabled={isReadOnly}
          />
        </FormField>

        <FormField label="ไปคลังปลายทาง" required>
          <LookupInput
            label=""
            value={branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
            onClick={isReadOnly ? undefined : () => setModal('toWarehouse', true)}
            placeholder="เลือกคลังปลายทาง..."
            disabled={isReadOnly}
          />
        </FormField>
      </FormSection>

      <FormSection cols={1} showDivider={true}>
        <FormField label="หมายเหตุ">
          <textarea
            value={formData.remark}
            onChange={e => handleInputChange('remark', e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all min-h-[100px] shadow-sm disabled:bg-gray-50 disabled:text-gray-400"
            placeholder="ระบุรายละเอียดเพิ่มเติม..."
            disabled={isReadOnly}
          />
        </FormField>
      </FormSection>

    </div>
  );
};

export default WarehouseTransferHeaderForm;
