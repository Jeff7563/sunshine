import { useEffect } from 'react';
import { LookupInput } from '@/features/stock/components/FormElements';
import { FormField, DatePicker, FormSection } from '@/components';
import { useAuth } from '@/features/auth/hooks/useAuth';
import type { TransferBranchFormData } from '@/regionAPI/st/st_stock_transfer/types';
import type { BranchItem, WarehouseItem } from '@/regionAPI/st/st_stock_shared/types';

interface TransferHeaderFormProps {
  formData: TransferBranchFormData;
  handleInputChange: (key: keyof TransferBranchFormData, value: unknown) => void;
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
  const auth = useAuth();
  const rawName = auth?.account ? `${auth.account.acc_fname || ''} ${auth.account.acc_lname || ''}`.trim() : '';
  const empCode = auth?.account?.acc_user || auth?.account?.acc_id || '';
  const employeeName = rawName ? `[${empCode}] ${rawName}` : String(empCode);
  const employeeId = auth?.account?.acc_id || '';

  useEffect(() => {
    if (!formData.transfer_staff_id && employeeId) {
      handleInputChange('transfer_staff_id', employeeId);
    }
  }, [formData.transfer_staff_id, employeeId, handleInputChange]);
  const fromBranchName = activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? '';
  const toBranchName = activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? '';
  const fromWarehouseName = fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? '';
  const toWarehouseName = toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? '';
  const handleModal = (key: string) => isReadOnly ? undefined : () => setModal(key, true);

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="relative z-10 space-y-6 pt-2">
        <div className={isReadOnly ? 'pointer-events-none' : ''}>

          <FormSection title="ข้อมูลการโอนย้าย" cols={4} showDivider={false}>
            <FormField label="เลขที่โอนย้าย">
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
                value={formData.transfer_no || 'ระบบจะรันเลขให้อัตโนมัติ'}
                readOnly
              />
            </FormField>

            <FormField label="วันที่โอนย้าย" required>
              <DatePicker
                value={formData.transfer_date || ''}
                onChange={(val: string) => handleInputChange('transfer_date', val)}
                disabled={isReadOnly}
              />
            </FormField>

            <LookupInput
              label="โอนจากสาขา"
              value={fromBranchName}
              onClick={() => setModal('fromBranch', true)}
              placeholder="เลือกสาขาต้นทาง..."
              disabled={isReadOnly}
            />

            <LookupInput
              label="ย้ายไปสาขา"
              value={toBranchName}
              onClick={handleModal('toBranch')}
              placeholder="เลือกสาขาปลายทาง..."
              disabled={isReadOnly}
            />

            <LookupInput
              label="คลัง (สาขาโอน)"
              value={fromWarehouseName}
              onClick={() => setModal('fromWarehouse', true)}
              placeholder="เลือกคลังส่งออก..."
              disabled={isReadOnly}
            />

            <LookupInput
              label="คลัง (สาขาย้าย)"
              value={toWarehouseName}
              onClick={handleModal('toWarehouse')}
              placeholder="เลือกคลังรับรถ..."
              disabled={isReadOnly}
            />

            <LookupInput
              label="เลขที่เรียกเก็บ"
              value={formData.recall_no ?? ''}
              onClick={handleModal('recall')}
              placeholder="ระบุเลขที่เรียกเก็บ (ถ้ามี)..."
              disabled={isReadOnly}
            />
          </FormSection>

          <FormSection title="เจ้าหน้าที่และผู้ขนส่ง" cols={4}>
            <FormField label="พนักงานที่โอน">
              <input
                type="text"
                readOnly
                value={employeeName}
                placeholder={employeeName ? "" : "ระบบกำลังดึงข้อมูลพนักงาน..."}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
              />
            </FormField>

            <LookupInput
              label="พนักงานผู้รับรถ"
              value={formData.receiver_staff_id ?? ''}
              onClick={handleModal('receiver')}
              placeholder="เลือกพนักงานรับ..."
              disabled={isReadOnly}
            />

            <FormField label="ชื่อผู้ขนส่ง (1)">
              <input
                type="text"
                value={formData.carrier_id1 || ''}
                onChange={e => handleInputChange('carrier_id1', e.target.value)}
                placeholder="ระบุชื่อผู้ขนส่ง..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all bg-white shadow-sm"
                disabled={isReadOnly}
              />
            </FormField>

            <FormField label="ชื่อผู้ขนส่ง (2) (ถ้ามี)">
              <input
                type="text"
                value={formData.carrier_id2 || ''}
                onChange={e => handleInputChange('carrier_id2', e.target.value)}
                placeholder="ระบุชื่อผู้ขนส่งร่วม..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all bg-white shadow-sm"
                disabled={isReadOnly}
              />
            </FormField>

            <FormField label="ผู้อนุมัติโอนย้าย">
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
                value={formData.approver_id || '-'}
                readOnly
              />
            </FormField>

            <FormField label="วันที่อนุมัติ">
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg border border-primary-200 bg-primary-50/50 text-primary-600 text-sm font-normal cursor-default select-none shadow-sm"
                value={formData.approved_date || '- ยังไม่ได้อนุมัติ -'}
                readOnly
              />
            </FormField>
          </FormSection>

          <FormSection title="หมายเหตุ" cols={1}>
            <FormField label="หมายเหตุการโอนย้าย">
              <textarea
                value={formData.remark}
                onChange={e => handleInputChange('remark', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all bg-white min-h-[80px] shadow-sm disabled:bg-slate-50 disabled:text-slate-400"
                placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้ายรถ..."
                disabled={isReadOnly}
              />
            </FormField>
          </FormSection>

        </div>
      </div>
    </div>
  );
};

export default TransferHeaderForm;
