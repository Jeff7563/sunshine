import { FormField, DashboardGridLayout, DashboardGridColumn, DatePicker } from '@/components';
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
    <div className="bg-transparent flex flex-col gap-6">
      <div className="relative z-10">
        <div className="pt-4">
          
          <DashboardGridLayout>
            
            {/* Column 1: บันทึกรับเข้าสินค้าจากการโอนย้าย */}
            <DashboardGridColumn title="บันทึกรับเข้าสินค้าจากการโอนย้าย">
              <div className="flex rounded-lg overflow-hidden border border-primary-200 focus-within:border-primary-500 transition-all bg-primary-50/50 shadow-sm">
                <input
                  type="text"
                  readOnly
                  value={formData.transfer_no}
                  placeholder="เลือกใบโอนที่รอรับเข้า..."
                  onClick={() => setModal('transferNo', true)}
                  className="w-full px-3 py-1.5 text-xs font-medium outline-none cursor-pointer bg-transparent text-primary-700"
                />
                <button
                  type="button"
                  onClick={() => setModal('transferNo', true)}
                  className="w-9 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </button>
              </div>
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
            </DashboardGridColumn>

            {/* Column 2: สาขาและคลัง */}
            <DashboardGridColumn title="สาขาและคลัง">
              <FormField label="จากสาขาต้นทาง">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={activeBranches.find(b => b.id === formData.dispatch_branch_id)?.branch_name ?? ''}
                    placeholder="สาขาต้นทาง..."
                    className="w-full px-3 py-1.5 text-xs font-normal outline-none cursor-pointer bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('dispatchBranch', true)}
                    className="w-9 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </button>
                </div>
              </FormField>

              <FormField label="สาขาปลายทางที่รับ">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={activeBranches.find(b => b.id === formData.receiving_branch_id)?.branch_name ?? ''}
                    placeholder="สาขาปลายทาง..."
                    className="w-full px-3 py-1.5 text-xs font-normal outline-none cursor-pointer bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('receiveBranch', true)}
                    className="w-9 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </button>
                </div>
              </FormField>

              <FormField label="รับเข้าคลังสินค้า">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
                    placeholder="เลือกคลังรับเข้า..."
                    className="w-full px-3 py-1.5 text-xs font-normal outline-none cursor-pointer bg-white text-primary-600"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('warehouse', true)}
                    className="w-9 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </button>
                </div>
              </FormField>
            </DashboardGridColumn>

            {/* Column 3: บุคลากร & การอนุมัติ */}
            <DashboardGridColumn title="บุคลากร">
              <FormField label="พนักงานผู้โอน (ผู้ส่ง)">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={formData.sender_staff_id}
                    placeholder="เจ้าหน้าที่ต้นทาง..."
                    className="w-full px-3 py-1.5 text-xs font-normal outline-none cursor-pointer bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('sender', true)}
                    className="w-9 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </button>
                </div>
              </FormField>

              <FormField label="พนักงานรับโอน (ผู้รับของ)">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                  <input
                    type="text"
                    readOnly
                    value={formData.receiver_staff_id}
                    placeholder="เจ้าหน้าที่ปลายทาง..."
                    className="w-full px-3 py-1.5 text-xs font-normal outline-none cursor-pointer bg-white text-primary-600"
                  />
                  <button
                    type="button"
                    onClick={() => setModal('receiver', true)}
                    className="w-9 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </button>
                </div>
              </FormField>
              
            </DashboardGridColumn>

          </DashboardGridLayout>

        </div>
      </div>

      <div className="px-4">
        <FormField label="หมายเหตุการรับ">
          <textarea
            value={formData.remark}
            onChange={e => handleInputChange('remark', e.target.value)}
            className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-normal text-slate-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all min-h-[100px] shadow-sm"
            placeholder="ระบุรายละเอียดการตรวจรับ..."
          />
        </FormField>
      </div>

    </div>
  );
};

export default ReceivingHeaderForm;
