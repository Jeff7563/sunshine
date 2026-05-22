import { TbBuildingWarehouse, TbShieldCheck, TbFileDescription, TbUser, TbTruck } from 'react-icons/tb';
import { FormInput, LookupInput, DateInput } from '@/features/stock/components/FormElements';
import { FormSection, FormField } from '@/components';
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
    <div className="space-y-10 pt-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-10 items-start">
        
        {/* ======================= LEFT COLUMN ======================= */}
        <div className="space-y-10">
          {/* Section 1: รายละเอียดการโอนย้ายรถ */}
          <FormSection title="รายละเอียดการโอนย้ายรถ" showDivider={false} cols={1}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
            </div>
          </FormSection>

          {/* Section 4: การอนุมัติโอนย้าย */}
          <FormSection title="การอนุมัติโอนย้าย" showDivider={true} cols={1}>
            <LookupInput
              label="อ้างอิงใบเรียกเก็บ (Recall)"
              value={formData.recall_no}
              onClick={isReadOnly ? undefined : () => setModal('recall', true)}
              placeholder="ระบุใบเรียกเก็บ (ถ้ามี)..."
              disabled={isReadOnly}
            />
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
                className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-xs font-semibold cursor-default select-none shadow-sm"
                value={formData.approved_date || '- ยังไม่ได้อนุมัติ -'}
                readOnly
              />
            </FormField>
          </FormSection>
        </div>

        {/* ======================= RIGHT COLUMN ======================= */}
        <div className="space-y-10">
          {/* Section 2: สถานที่ส่ง-รับรถ */}
          <FormSection title="สถานที่ส่ง-รับรถ" showDivider={false} cols={1}>
            <div className="space-y-4">
              <div className="flex items-center gap-2 mt-2 -mb-2">
                <div className="w-1.5 h-4 bg-orange-400 rounded-full" />
                <span className="text-sm font-bold text-gray-700">ต้นทาง (ผู้ส่ง)</span>
              </div>
              <LookupInput
                label="สาขาต้นทาง"
                value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''}
                onClick={() => setModal('fromBranch', true)}
                placeholder="เลือกสาขาต้นทาง..."
                disabled={isReadOnly}
              />
              <LookupInput
                label="คลังส่งออก"
                value={fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''}
                onClick={() => setModal('fromWarehouse', true)}
                placeholder="เลือกคลังส่งออก..."
                disabled={isReadOnly}
              />
            </div>
            
            <div className="space-y-4 mt-6">
              <div className="flex items-center gap-2 mt-2 -mb-2">
                <div className="w-1.5 h-4 bg-emerald-400 rounded-full" />
                <span className="text-sm font-bold text-gray-700">ปลายทาง (ผู้รับ)</span>
              </div>
              <LookupInput
                label="สาขาปลายทาง"
                value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''}
                onClick={isReadOnly ? undefined : () => setModal('toBranch', true)}
                placeholder="เลือกสาขาปลายทาง..."
                disabled={isReadOnly}
              />
              <LookupInput
                label="คลังรับรถ"
                value={toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
                onClick={isReadOnly ? undefined : () => setModal('toWarehouse', true)}
                placeholder="เลือกคลังรับรถ..."
                disabled={isReadOnly}
              />
            </div>
          </FormSection>

          {/* Section 3: บุคลากรที่เกี่ยวข้องและผู้ขนส่ง */}
          <FormSection title="บุคลากรและผู้ขนส่ง" showDivider={true} cols={1}>
            <div className="space-y-4 mt-2">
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
            </div>
            
            <div className="space-y-4 mt-6">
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
            </div>
          </FormSection>
        </div>
      </div>

      {/* Section 5: หมายเหตุ */}
      <FormSection title="หมายเหตุ" showDivider={true} cols={1}>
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
  );
};

export default TransferHeaderForm;
