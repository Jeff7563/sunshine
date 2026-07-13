import { useEffect } from 'react';
import { FormField, DocDatePicker, FormSection } from '@/components';
import { useAuth } from '@/regionAPI/auth/useAuth';
import type { TransferWarehouseFormData } from '@/regionAPI/st/st_stock_transfer/types';
import type { BranchItem, WarehouseItem } from '@/regionAPI/st/st_stock_shared/types';

interface WarehouseTransferHeaderFormProps {
  formData: TransferWarehouseFormData;
  handleInputChange: (key: keyof TransferWarehouseFormData, value: unknown) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  branchWarehouses: WarehouseItem[];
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

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="relative z-10 space-y-6 pt-2">
        <div className={isReadOnly ? 'pointer-events-none' : ''}>

          <FormSection title="ข้อมูลเอกสารและคลังสินค้า" cols={4} showDivider={false}>
            <FormField label="เลขที่โอนย้าย">
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
                value={formData.transfer_no || 'ระบบจะรันเลขให้อัตโนมัติ'}
                readOnly
              />
            </FormField>

            <FormField label="วันที่โอนย้าย" required>
              <DocDatePicker
                value={formData.transfer_date}
                onChange={(val: string) => handleInputChange('transfer_date', val)}
                disabled={isReadOnly}
              />
            </FormField>

            <FormField label="พนักงานที่โอน">
              <input
                type="text"
                readOnly
                value={employeeName}
                placeholder={employeeName ? "" : "ระบบกำลังดึงข้อมูลพนักงาน..."}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
              />
            </FormField>

            <FormField label="สาขาที่โอนย้าย" required>
              <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={activeBranches.find(b => String(b.og_branch_id) === String(formData.from_branch_id))?.og_branch_name ?? ''}
                  placeholder="เลือกสาขา..."
                  onClick={isReadOnly ? undefined : () => setModal('branch', true)}
                  className="w-full px-3 py-2 text-sm font-normal outline-none cursor-pointer bg-white"
                />
                <button
                  type="button"
                  onClick={() => setModal('branch', true)}
                  disabled={isReadOnly}
                  className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:opacity-50"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                </button>
              </div>
            </FormField>

            <FormField label="ย้ายจากคลัง" required>
              <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={branchWarehouses.find(w => w.st_warehouses_id === formData.from_warehouse_id)?.warehouse_name ?? ''}
                  placeholder="เลือกคลังต้นทาง..."
                  onClick={isReadOnly ? undefined : () => setModal('fromWarehouse', true)}
                  className="w-full px-3 py-2 text-sm font-normal outline-none cursor-pointer bg-white"
                />
                <button
                  type="button"
                  onClick={() => setModal('fromWarehouse', true)}
                  disabled={isReadOnly}
                  className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:opacity-50"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                </button>
              </div>
            </FormField>

            <FormField label="ไปยังคลัง" required>
              <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={branchWarehouses.find(w => w.st_warehouses_id === formData.to_warehouse_id)?.warehouse_name ?? ''}
                  placeholder="เลือกคลังปลายทาง..."
                  onClick={isReadOnly ? undefined : () => setModal('toWarehouse', true)}
                  className="w-full px-3 py-2 text-sm font-normal outline-none cursor-pointer bg-white"
                />
                <button
                  type="button"
                  onClick={() => setModal('toWarehouse', true)}
                  disabled={isReadOnly}
                  className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:opacity-50"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                </button>
              </div>
            </FormField>
          </FormSection>

          <FormSection title="หมายเหตุ" cols={1}>
            <FormField label="รายละเอียดเพิ่มเติม">
              <textarea
                value={formData.remark}
                onChange={e => handleInputChange('remark', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all min-h-[80px] shadow-sm disabled:bg-slate-50 disabled:text-slate-400"
                placeholder="ระบุหมายเหตุการโอนย้าย..."
                disabled={isReadOnly}
              />
            </FormField>
          </FormSection>

        </div>
      </div>
    </div>
  );
};

export default WarehouseTransferHeaderForm;
