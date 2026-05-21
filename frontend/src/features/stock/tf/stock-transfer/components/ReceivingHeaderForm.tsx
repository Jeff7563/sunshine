import { TbPackageImport, TbFileDescription } from 'react-icons/tb';
import { FormInput, LookupInput } from '@/features/stock/components/FormElements';
import type { TransferReceivingFormData } from '../types';
import type { BranchItem } from '../../stock-branch/types';
import type { WarehouseItem } from '../../stock-warehouse/types';

interface ReceivingHeaderFormProps {
  formData: TransferReceivingFormData;
  handleInputChange: (key: keyof TransferReceivingFormData, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  activeWarehouses: WarehouseItem[];
  userName: string;
}

const ReceivingHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  activeWarehouses,
}: ReceivingHeaderFormProps) => {

  return (
    <div className="p-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start relative z-10">

        {/* Main Document & Routing Section (8 cols) */}
        <div className="xl:col-span-8 bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
          <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm">
              <TbPackageImport size={36} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-950 tracking-tight">บันทึกรับเข้าสินค้าจากการโอนย้าย</h2>
            </div>
            <div className="ml-auto">
              <span className="px-6 py-2.5 rounded-2xl text-base font-semibold border tracking-tight transition-all shadow-sm bg-orange-50 text-orange-600 border-orange-200">
                รายการโอนย้ายรถ
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            <FormInput
              label="เลขที่ใบโอนย้าย"
              value={formData.transfer_no}
              onChange={e => handleInputChange('transfer_no', e.target.value)}
              required
              placeholder="ระบุเลขที่เอกสารอ้างอิง..."
              className="font-bold text-orange-600 !bg-orange-50/20 !border-orange-100"
            />

            <FormInput
              label="วันที่รับโอนย้าย"
              type="date"
              value={formData.receive_date}
              onChange={e => handleInputChange('receive_date', e.target.value)}
              required
            />

            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-10 bg-slate-50/30 p-8 rounded-[2rem] border border-slate-100/50 my-2">
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-4 bg-orange-400 rounded-full" />
                  <span className="text-base font-semibold text-slate-500">ข้อมูลการโอน</span>
                </div>
                <FormInput
                  label="วันที่โอนย้าย"
                  type="date"
                  value={formData.transfer_date}
                  onChange={e => handleInputChange('transfer_date', e.target.value)}
                  readOnly
                  className="!bg-white"
                />
                <LookupInput
                  label="จากสาขาต้นทาง"
                  value={activeBranches.find(b => b.id === formData.dispatch_branch_id)?.branch_name ?? ''}
                  onClick={() => setModal('dispatchBranch', true)}
                  placeholder="สาขาต้นทาง..."
                  className="!bg-white"
                />
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-4 bg-emerald-400 rounded-full" />
                  <span className="text-base font-semibold text-slate-500">ข้อมูลการรับ</span>
                </div>
                <LookupInput
                  label="รับเข้าคลังสินค้า"
                  value={activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''}
                  onClick={() => setModal('warehouse', true)}
                  placeholder="เลือกคลังรับเข้า..."
                  className="!bg-white font-bold text-emerald-600"
                />
                <LookupInput
                  label="สาขาปลายทางที่รับ"
                  value={activeBranches.find(b => b.id === formData.receiving_branch_id)?.branch_name ?? ''}
                  onClick={() => setModal('receiveBranch', true)}
                  placeholder="สาขาปลายทาง..."
                  className="!bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Section (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-xl shadow-gray-200/20 relative overflow-hidden group/staff">
            <div className="flex items-center gap-3 mb-8 border-b border-gray-50 pb-6 relative z-10">
              <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl border border-blue-100 shadow-sm transition-transform group-hover/staff:rotate-6">
                <TbFileDescription size={24} />
              </div>
              <h5 className="text-xl font-bold text-gray-800 tracking-tight">บุคลากร & การอนุมัติ</h5>
            </div>

            <div className="space-y-6 relative z-10">
              <LookupInput
                label="พนักงานรับโอน (ผู้รับของ)"
                value={formData.receiver_staff_id}
                onClick={() => setModal('receiver', true)}
                placeholder="เจ้าหน้าที่ปลายทาง..."
                className="font-bold text-emerald-600"
              />
              <LookupInput
                label="พนักงานผู้โอน (ผู้ส่ง)"
                value={formData.sender_staff_id}
                onClick={() => setModal('sender', true)}
                placeholder="เจ้าหน้าที่ต้นทาง..."
              />
              <FormInput
                label="ผู้อนุมัติโอน (อ้างอิง)"
                value={formData.approver_id}
                onChange={e => handleInputChange('approver_id', e.target.value)}
                placeholder="ชื่อผู้อนุมัติ..."
                readOnly
              />

              <div className="space-y-4 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2 ml-1">
                  <TbFileDescription className="text-orange-500" size={18} />
                  <label className="text-base font-semibold text-slate-500">หมายเหตุการรับ</label>
                </div>
                <textarea
                  value={formData.remark}
                  onChange={e => handleInputChange('remark', e.target.value)}
                  className="w-full px-5 py-4 bg-slate-50/30 border border-slate-200 border-dashed rounded-[2rem] text-base font-semibold text-slate-800 outline-none hover:border-slate-300 focus:border-orange-500 focus:bg-white transition-all min-h-[140px]"
                  placeholder="ระบุรายละเอียดการตรวจรับ..."
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceivingHeaderForm;
