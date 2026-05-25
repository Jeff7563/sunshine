import { FormSection, FormField } from '@/components';
import { LookupInput } from '@/features/stock/components/FormElements';
import type { TransferReceivingFormData } from '../types';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';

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

  return (
    <div className="p-8 space-y-10">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-16 items-start">

        {/* Left Column (8 cols) */}
        <div className="xl:col-span-8">
          <FormSection title="บันทึกรับเข้าสินค้าจากการโอนย้าย" cols={2} showDivider={false}>
            {/* Row 1 */}
            <FormField label="เลขที่ใบโอนย้าย" required>
              <input
                value={formData.transfer_no}
                onChange={e => handleInputChange('transfer_no', e.target.value)}
                placeholder="ระบุเลขที่เอกสารอ้างอิง..."
                className="w-full px-4 py-2.5 rounded-xl border border-orange-100 font-bold text-orange-600 bg-orange-50/20 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm"
              />
            </FormField>
            <FormField label="วันที่รับโอนย้าย" required>
              <input
                type="date"
                value={formData.receive_date}
                onChange={e => handleInputChange('receive_date', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all bg-white shadow-sm"
              />
            </FormField>

            {/* Row 2: ข้อมูลการโอน */}
            <FormField label="วันที่โอนย้าย">
              <input
                type="date"
                value={formData.transfer_date}
                onChange={e => handleInputChange('transfer_date', e.target.value)}
                readOnly
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-800 outline-none bg-gray-50 shadow-sm cursor-default"
              />
            </FormField>
            <FormField label="จากสาขาต้นทาง">
              <LookupInput
                label=""
                value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''}
                onClick={() => setModal('dispatchBranch', true)}
                placeholder="สาขาต้นทาง..."
              />
            </FormField>

            {/* Row 3: ข้อมูลการรับ */}
            <FormField label="รับเข้าคลังสินค้า">
              <LookupInput
                label=""
                value={activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
                onClick={() => setModal('warehouse', true)}
                placeholder="เลือกคลังรับเข้า..."
                className="font-bold text-emerald-600"
              />
            </FormField>
            <FormField label="สาขาปลายทางที่รับ">
              <LookupInput
                label=""
                value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''}
                onClick={() => setModal('receiveBranch', true)}
                placeholder="สาขาปลายทาง..."
              />
            </FormField>
          </FormSection>
        </div>

        {/* Right Column (4 cols) */}
        <div className="xl:col-span-4">
          <FormSection title="บุคลากร & การอนุมัติ" cols={1} showDivider={false}>
            <FormField label="พนักงานรับโอน (ผู้รับของ)">
              <LookupInput
                label=""
                value={formData.receiver_staff_id}
                onClick={() => setModal('receiver', true)}
                placeholder="เจ้าหน้าที่ปลายทาง..."
                className="font-bold text-emerald-600"
              />
            </FormField>
            <FormField label="พนักงานผู้โอน (ผู้ส่ง)">
              <LookupInput
                label=""
                value={formData.sender_staff_id}
                onClick={() => setModal('sender', true)}
                placeholder="เจ้าหน้าที่ต้นทาง..."
              />
            </FormField>
            <FormField label="ผู้อนุมัติโอน (อ้างอิง)">
              <input
                value={formData.approver_id}
                onChange={e => handleInputChange('approver_id', e.target.value)}
                placeholder="ชื่อผู้อนุมัติ..."
                readOnly
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-800 outline-none bg-gray-50 shadow-sm cursor-default"
              />
            </FormField>
          </FormSection>
        </div>

      </div>

      <FormSection cols={1} showDivider={true} title="หมายเหตุการรับ">
        <FormField label="หมายเหตุการรับ">
          <textarea
            value={formData.remark}
            onChange={e => handleInputChange('remark', e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all min-h-[100px] shadow-sm"
            placeholder="ระบุรายละเอียดการตรวจรับ..."
          />
        </FormField>
      </FormSection>

    </div>
  );
};

export default ReceivingHeaderForm;
