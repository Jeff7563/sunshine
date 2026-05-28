import { LookupInput, DateInput } from '@/features/stock/components/FormElements';
import { FormSection, FormField } from '@/components';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';

interface TransferHeaderFormProps {
  formData: any;
  handleInputChange: (key: any, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  fromWarehouses: WarehouseItem[];
  toWarehouses: WarehouseItem[];
  isReadOnly?: boolean;
}

const TransferHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  fromWarehouses,
  toWarehouses,
  isReadOnly,
}: TransferHeaderFormProps) => {
  const fromBranchName = activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? '';
  const toBranchName = activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? '';
  const fromWarehouseName = fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? '';
  const toWarehouseName = toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? '';
  const handleModal = (key: string) => isReadOnly ? undefined : () => setModal(key, true);

  return (
    <div className="p-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-x-8 gap-y-6 items-start relative z-10">

        {/* ROW 1: Details & Location (Left), Personnel (Right) */}
        <div className="xl:col-span-8 space-y-6">
          <FormSection title="รายละเอียดการโอนย้ายรถ" cols={2} showDivider={false}>
            <FormField label="เลขที่โอนย้าย">
              <input
                type="text"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-xs font-semibold cursor-default select-none"
                value={formData.transfer_no || 'ระบบจะรันเลขให้อัตโนมัติ'}
                readOnly
              />
            </FormField>

            <FormField label="วันที่โอนย้าย" required>
              <DateInput
                value={formData.transfer_date || ''}
                onChange={(e) => handleInputChange('transfer_date', e.target.value)}
                disabled={isReadOnly}
              />
            </FormField>
            <LookupInput
              label="สาขาต้นทาง"
              value={fromBranchName}
              onClick={() => setModal('fromBranch', true)}
              placeholder="เลือกสาขาต้นทาง..."
              disabled={isReadOnly}
            />

            <LookupInput
              label="สาขาปลายทาง"
              value={toBranchName}
              onClick={handleModal('toBranch')}
              placeholder="เลือกสาขาปลายทาง..."
              disabled={isReadOnly}
            />

            <LookupInput
              label="คลังส่งออก"
              value={fromWarehouseName}
              onClick={() => setModal('fromWarehouse', true)}
              placeholder="เลือกคลังส่งออก..."
              disabled={isReadOnly}
            />

            <LookupInput
              label="คลังรับรถ"
              value={toWarehouseName}
              onClick={handleModal('toWarehouse')}
              placeholder="เลือกคลังรับรถ..."
              disabled={isReadOnly}
            />
          </FormSection>
        </div>

        <div className="xl:col-span-4">
          <FormSection title="บุคลากรที่เกี่ยวข้อง" cols={1} showDivider={false}>
            <LookupInput
              label="พนักงานส่งมอบ"
              value={formData.transfer_staff_id}
              onClick={handleModal('staff')}
              placeholder="เลือกพนักงานส่ง..."
              disabled={isReadOnly}
            />
            <LookupInput
              label="พนักงานผู้รับรถ"
              value={formData.receiver_staff_id}
              onClick={handleModal('receiver')}
              placeholder="เลือกพนักงานรับ..."
              disabled={isReadOnly}
            />
            <LookupInput
              label="อ้างอิงใบเรียกเก็บ (Recall)"
              value={formData.recall_no}
              onClick={handleModal('recall')}
              placeholder="ระบุใบเรียกเก็บ (ถ้ามี)..."
              disabled={isReadOnly}
            />
          </FormSection>
        </div>

        {/* ROW 2: Approval (Left), Transport (Right) */}
        <div className="xl:col-span-8">
          <FormSection title="การอนุมัติโอนย้าย" cols={2} showDivider={true}>
            <LookupInput
              label="ผู้อนุมัติโอนย้าย"
              value={formData.approver_id}
              onClick={handleModal('approver')}
              placeholder="เลือกผู้อนุมัติ..."
              disabled={isReadOnly}
            />
            <FormField label="วันที่อนุมัติ">
              <input
                type="text"
                className="w-full px-4 py-2.5 rounded-xl border border-orange-200 bg-white text-orange-600 text-xs font-bold cursor-default select-none shadow-sm"
                value={formData.approved_date || '- ยังไม่ได้อนุมัติ -'}
                readOnly
              />
            </FormField>
          </FormSection>
        </div>

        <div className="xl:col-span-4">
          <FormSection title="ข้อมูลผู้ขนส่งสินค้า" cols={1} showDivider={true}>
            <FormField label="ชื่อผู้ขนส่ง (1)">
              <input
                type="text"
                value={formData.carrier_id1 || ''}
                onChange={e => handleInputChange('carrier_id1', e.target.value)}
                placeholder="ระบุชื่อผู้ขนส่ง..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all bg-white shadow-sm"
                disabled={isReadOnly}
              />
            </FormField>
            <FormField label="ชื่อผู้ขนส่ง (2) (ถ้ามี)">
              <input
                type="text"
                value={formData.carrier_id2 || ''}
                onChange={e => handleInputChange('carrier_id2', e.target.value)}
                placeholder="ระบุชื่อผู้ขนส่งร่วม..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all bg-white shadow-sm"
                disabled={isReadOnly}
              />
            </FormField>
          </FormSection>
        </div>
      </div>

      <div className="mt-6 relative z-10">
        <FormSection cols={1} showDivider={true} title="หมายเหตุ">
          <FormField label="หมายเหตุการโอนย้าย">
            <textarea
              value={formData.remark}
              onChange={e => handleInputChange('remark', e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all min-h-[100px] shadow-sm disabled:bg-gray-50 disabled:text-gray-400"
              placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้ายรถ..."
              disabled={isReadOnly}
            />
          </FormField>
        </FormSection>
      </div>
    </div>
  );
};

export default TransferHeaderForm;
