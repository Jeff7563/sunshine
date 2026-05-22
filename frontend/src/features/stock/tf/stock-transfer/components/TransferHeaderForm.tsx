import { TbBuildingWarehouse, TbShieldCheck, TbFileDescription, TbUser, TbTruck } from 'react-icons/tb';
import { FormInput, LookupInput, DateInput } from '@/features/stock/components/FormElements';
import { FormCard, FormSection, FormField } from '@/components';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';

interface TransferHeaderFormProps {
  formData: any;
  handleInputChange: (key: any, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  fromWarehouses: WarehouseItem[];
  toWarehouses: WarehouseItem[];
  userName?: string;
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

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start relative z-10">
      
      {/* Main Column (8 cols) */}
      <div className="xl:col-span-8 space-y-6">
        <FormCard 
          title="รายละเอียดการโอนย้ายรถ" 
          icon={TbBuildingWarehouse}
          badge={
            <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${formData.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-200' :
              formData.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                'bg-gray-50 text-gray-500 border-gray-200'
              }`}>
              {formData.status === 'pending' ? 'รอดำเนินการ' : formData.status === 'approved' ? 'อนุมัติแล้ว' : formData.status || 'Draft'}
            </span>
          }
        >
          <FormSection cols={2} showDivider={false}>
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
          </FormSection>

          <FormSection title="สถานที่ส่ง-รับรถ" cols={2} className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 mt-2">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1.5 h-4 bg-orange-400 rounded-full" />
                <span className="text-sm font-bold text-gray-700">ต้นทาง (ผู้ส่ง)</span>
              </div>
              <LookupInput
                label=""
                value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''}
                onClick={() => setModal('fromBranch', true)}
                placeholder="เลือกสาขาต้นทาง..."
                disabled={isReadOnly}
              />
              <LookupInput
                label=""
                value={fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''}
                onClick={() => setModal('fromWarehouse', true)}
                placeholder="เลือกคลังส่งออก..."
                disabled={isReadOnly}
              />
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1.5 h-4 bg-emerald-400 rounded-full" />
                <span className="text-sm font-bold text-gray-700">ปลายทาง (ผู้รับ)</span>
              </div>
              <LookupInput
                label=""
                value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''}
                onClick={isReadOnly ? undefined : () => setModal('toBranch', true)}
                placeholder="เลือกสาขาปลายทาง..."
                disabled={isReadOnly}
              />
              <LookupInput
                label=""
                value={toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
                onClick={isReadOnly ? undefined : () => setModal('toWarehouse', true)}
                placeholder="เลือกคลังรับรถ..."
                disabled={isReadOnly}
              />
            </div>
          </FormSection>

          <FormSection cols={1}>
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
        </FormCard>

        {/* Approval Card */}
        <FormCard title="การอนุมัติโอนย้าย" icon={TbShieldCheck} className="border-orange-100 bg-orange-50/20" headerClassName="text-orange-800">
          <FormSection cols={2} showDivider={false}>
            <LookupInput
              label="ผู้อนุมัติโอนย้าย"
              value={formData.approver_id}
              onClick={isReadOnly ? undefined : () => setModal('approver', true)}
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
        </FormCard>
      </div>

      {/* Side Column (4 cols) */}
      <div className="xl:col-span-4 space-y-6">
        <FormCard title="บุคลากรที่เกี่ยวข้อง" icon={TbUser}>
          <FormSection cols={1} showDivider={false}>
            <LookupInput
              label="พนักงานส่งมอบ"
              value={formData.transfer_staff_id}
              onClick={isReadOnly ? undefined : () => setModal('staff', true)}
              placeholder="เลือกพนักงานส่ง..."
              disabled={isReadOnly}
            />
            <LookupInput
              label="พนักงานผู้รับรถ"
              value={formData.receiver_staff_id}
              onClick={isReadOnly ? undefined : () => setModal('receiver', true)}
              placeholder="เลือกพนักงานรับ..."
              disabled={isReadOnly}
            />
            <LookupInput
              label="อ้างอิงใบเรียกเก็บ (Recall)"
              value={formData.recall_no}
              onClick={isReadOnly ? undefined : () => setModal('recall', true)}
              placeholder="ระบุใบเรียกเก็บ (ถ้ามี)..."
              disabled={isReadOnly}
            />
          </FormSection>
        </FormCard>

        <FormCard title="ข้อมูลผู้ขนส่งสินค้า" icon={TbTruck}>
          <FormSection cols={1} showDivider={false}>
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
        </FormCard>
      </div>
    </div>
  );
};

export default TransferHeaderForm;
