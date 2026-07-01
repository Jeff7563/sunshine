import { FormField, DatePicker, FormSection } from '@/components';
import { LookupInput } from '@/features/stock/components/FormElements';
import type { TransferReceivingFormData } from '@/regionAPI/st/pageHooks/tf_stock-transfer/types';
import type { BranchItem, WarehouseItem } from '@/regionAPI/st/st_stock_shared/types';

interface ReceivingHeaderFormProps {
  formData: TransferReceivingFormData;
  handleInputChange: (key: keyof TransferReceivingFormData, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  activeWarehouses: WarehouseItem[];
}

const ReceivingHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  activeWarehouses,
}: ReceivingHeaderFormProps) => {
  const dispatchBranchName = activeBranches.find(b => b.id === formData.dispatch_branch_id)?.branch_name ?? '';
  const receiveBranchName = activeBranches.find(b => b.id === formData.receiving_branch_id)?.branch_name ?? '';
  const toWarehouseName = activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? '';

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="relative z-10 space-y-6 pt-2">
        <FormSection title="บันทึกรับเข้าสินค้าจากการโอนย้าย" cols={4} showDivider={false}>
          <LookupInput
            label="เลขที่ใบโอนย้าย"
            value={formData.transfer_no}
            onClick={() => setModal('transferNo', true)}
            placeholder="คลิกเพื่อเลือก..."
            className="bg-primary-50/50 border-primary-200 text-primary-700"
          />

          <FormField label="วันที่รับโอนย้าย" required>
            <DatePicker
              value={formData.receive_date}
              onChange={(val: string) => handleInputChange('receive_date', val)}
            />
          </FormField>

          <FormField label="วันที่โอนย้าย">
            <DatePicker
              value={formData.transfer_date}
              onChange={(val: string) => handleInputChange('transfer_date', val)}
              disabled
            />
          </FormField>

          <LookupInput
            label="สาขาที่รับโอน (ต้นทาง)"
            value={dispatchBranchName}
            onClick={() => setModal('dispatchBranch', true)}
            placeholder="สาขาที่รับโอน..."
          />

          <LookupInput
            label="สาขาที่โอนไป (ปลายทาง)"
            value={receiveBranchName}
            onClick={() => setModal('receiveBranch', true)}
            placeholder="สาขาที่โอนไป..."
          />

          <LookupInput
            label="โอนเข้าคลัง"
            value={toWarehouseName}
            onClick={() => setModal('warehouse', true)}
            placeholder="เลือกคลังรับเข้า..."
            className="text-primary-600"
          />

          <LookupInput
            label="พนักงานที่โอน"
            value={formData.sender_staff_id}
            onClick={() => setModal('sender', true)}
            placeholder="เจ้าหน้าที่ต้นทาง..."
          />

          <LookupInput
            label="พนักงานที่รับโอน "
            value={formData.receiver_staff_id}
            onClick={() => setModal('receiver', true)}
            placeholder="เจ้าหน้าที่ปลายทาง..."
            className="text-primary-600"
          />
        </FormSection>

        <FormSection title="หมายเหตุ" cols={1}>
          <FormField label="รายละเอียดการตรวจรับ">
            <textarea
              value={formData.remark}
              onChange={e => handleInputChange('remark', e.target.value)}
              className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all min-h-[100px] shadow-sm"
              placeholder="ระบุรายละเอียดการตรวจรับเพิ่มเติม..."
            />
          </FormField>
        </FormSection>
      </div>
    </div>
  );
};

export default ReceivingHeaderForm;
