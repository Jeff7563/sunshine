import { LookupInput } from '@/features/stock/components/FormElements';
import { FormField, DashboardGridLayout, DashboardGridColumn, DatePicker } from '@/components';
import type { TransferWarehouseFormData } from '../types';
import type { BranchItem, WarehouseItem } from '@/features/stock/types';

interface WarehouseTransferHeaderFormProps {
  formData: TransferWarehouseFormData;
  handleInputChange: (key: keyof TransferWarehouseFormData, value: any) => void;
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

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="relative z-10">
        <div className={`pt-4 ${isReadOnly ? 'pointer-events-none' : ''}`}>
          
          <DashboardGridLayout>
            
            {/* Column 1: ข้อมูลเอกสาร */}
            <DashboardGridColumn title="ข้อมูลเอกสาร">
              <FormField label="เลขที่เอกสาร">
                <input
                  type="text"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
                  value={formData.transfer_no || 'ระบบจะรันเลขให้อัตโนมัติ'}
                  readOnly
                />
              </FormField>

              <FormField label="วันที่โอนย้าย" required>
                <DatePicker
                  value={formData.transfer_date}
                  onChange={(val: string) => handleInputChange('transfer_date', val)}
                  disabled={isReadOnly}
                />
              </FormField>

              <FormField label="พนักงานที่โอน">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={formData.transfer_staff_id}
                    placeholder="เลือกเจ้าหน้าที่ผู้โอน..."
                    onClick={isReadOnly ? undefined : () => setModal('staff', true)}
                    className="w-full px-3 py-2 text-sm font-normal outline-none cursor-pointer bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('staff', true)}
                    disabled={isReadOnly}
                    className="w-10 bg-primary-500 text-white flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </button>
                </div>
              </FormField>
            </DashboardGridColumn>

            {/* Column 2: สาขาและคลังสินค้า */}
            <DashboardGridColumn title="สาขาและคลังสินค้า">
              <FormField label="สาขาที่โอน" required>
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''}
                    placeholder="เลือกสาขา..."
                    onClick={isReadOnly ? undefined : () => setModal('branch', true)}
                    className="w-full px-3 py-2 text-sm font-normal outline-none cursor-pointer bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('branch', true)}
                    disabled={isReadOnly}
                    className="w-10 bg-primary-500 text-white flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </button>
                </div>
              </FormField>

              <FormField label="จากคลังต้นทาง" required>
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''}
                    placeholder="เลือกคลังต้นทาง..."
                    onClick={isReadOnly ? undefined : () => setModal('fromWarehouse', true)}
                    className="w-full px-3 py-2 text-sm font-normal outline-none cursor-pointer bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('fromWarehouse', true)}
                    disabled={isReadOnly}
                    className="w-10 bg-primary-500 text-white flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </button>
                </div>
              </FormField>

              <FormField label="ไปคลังปลายทาง" required>
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
                    placeholder="เลือกคลังปลายทาง..."
                    onClick={isReadOnly ? undefined : () => setModal('toWarehouse', true)}
                    className="w-full px-3 py-2 text-sm font-normal outline-none cursor-pointer bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('toWarehouse', true)}
                    disabled={isReadOnly}
                    className="w-10 bg-primary-500 text-white flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </button>
                </div>
              </FormField>
            </DashboardGridColumn>

            {/* Column 3: หมายเหตุ */}
            <DashboardGridColumn title="หมายเหตุ">
              <FormField label="รายละเอียดเพิ่มเติม">
                <textarea
                  value={formData.remark}
                  onChange={e => handleInputChange('remark', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all min-h-[160px] shadow-sm disabled:bg-slate-50 disabled:text-slate-400"
                  placeholder="ระบุหมายเหตุการโอนย้าย..."
                  disabled={isReadOnly}
                />
              </FormField>
            </DashboardGridColumn>

          </DashboardGridLayout>

        </div>
      </div>
    </div>
  );
};

export default WarehouseTransferHeaderForm;
