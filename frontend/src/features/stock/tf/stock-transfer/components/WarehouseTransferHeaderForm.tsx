import { TbBuildingWarehouse, TbFileDescription } from 'react-icons/tb';
import { FormInput, LookupInput } from '@/features/stock/components/FormElements';
import type { TransferWarehouseFormData } from '../types';
import type { BranchItem } from '../../stock-branch/types';
import type { WarehouseItem } from '../../stock-warehouse/types';

interface WarehouseTransferHeaderFormProps {
  formData: TransferWarehouseFormData;
  handleInputChange: (key: keyof TransferWarehouseFormData, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  branchWarehouses: WarehouseItem[];
  userName: string;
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
    <div className="p-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start relative z-10">
        
        {/* Main Document & Warehouse Section (8 cols) */}
        <div className="xl:col-span-8 bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
          <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm">
              <TbBuildingWarehouse size={36} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดการโอนย้ายคลังภายใน</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-[12px] font-bold text-slate-400 uppercase tracking-widest italic">Internal Warehouse Transfer</span>
              </div>
            </div>
            <div className="ml-auto">
              <span className="px-6 py-2.5 rounded-2xl text-base font-semibold border tracking-tight transition-all shadow-sm bg-blue-50 text-blue-600 border-blue-200">
                โอนย้ายภายในสาขา
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            <div className="space-y-2">
              <label className="text-base font-semibold text-slate-500 ml-1">เลขที่เอกสาร</label>
              <div className="w-full px-5 py-3 rounded-xl border border-slate-100 bg-slate-50/50 text-base font-bold text-slate-900 shadow-sm">
                {formData.transfer_no || 'SYSTEM GENERATED'}
              </div>
            </div>

            <FormInput 
              label="วันที่โอนย้าย" 
              type="date" 
              value={formData.transfer_date} 
              onChange={e => handleInputChange('transfer_date', e.target.value)} 
              required 
              disabled={isReadOnly}
            />

            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-10 bg-slate-50/30 p-8 rounded-[2rem] border border-slate-100/50 my-2">
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-4 bg-orange-400 rounded-full" />
                  <span className="text-base font-semibold text-slate-500">ต้นทาง (From)</span>
                </div>
                <LookupInput 
                  label="สาขาที่โอน" 
                  value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} 
                  onClick={isReadOnly ? undefined : () => setModal('branch', true)} 
                  required 
                  placeholder="เลือกสาขา..."
                  className="!bg-white"
                  disabled={isReadOnly}
                />
                <LookupInput 
                  label="จากคลังต้นทาง" 
                  value={branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} 
                  onClick={isReadOnly ? undefined : () => setModal('fromWarehouse', true)} 
                  required
                  placeholder="เลือกคลังต้นทาง..."
                  className="!bg-white"
                  disabled={isReadOnly}
                />
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-4 bg-emerald-400 rounded-full" />
                  <span className="text-base font-semibold text-slate-500">ปลายทาง (To)</span>
                </div>
                <LookupInput 
                  label="ไปคลังปลายทาง" 
                  value={branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} 
                  onClick={isReadOnly ? undefined : () => setModal('toWarehouse', true)} 
                  required 
                  placeholder="เลือกคลังปลายทาง..."
                  className="!bg-white"
                  disabled={isReadOnly}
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
              <h5 className="text-xl font-bold text-gray-800 tracking-tight">บุคลากร & หมายเหตุ</h5>
            </div>
            
            <div className="space-y-6 relative z-10">
              <LookupInput 
                label="พนักงานที่โอน" 
                value={formData.transfer_staff_id} 
                onClick={isReadOnly ? undefined : () => setModal('staff', true)} 
                placeholder="เจ้าหน้าที่ผู้โอน..."
                disabled={isReadOnly}
              />
              
              <div className="space-y-4 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2 ml-1">
                  <TbFileDescription className="text-orange-500" size={18} />
                  <label className="text-base font-semibold text-slate-500">หมายเหตุเพิ่มเติม</label>
                </div>
                <textarea 
                  value={formData.remark} 
                  onChange={e => handleInputChange('remark', e.target.value)} 
                  className="w-full px-5 py-4 bg-slate-50/30 border border-slate-200 border-dashed rounded-[2rem] text-base font-semibold text-slate-800 outline-none hover:border-slate-300 focus:border-orange-500 focus:bg-white transition-all min-h-[140px] disabled:bg-slate-50 disabled:text-slate-400" 
                  placeholder="ระบุรายละเอียด..." 
                  disabled={isReadOnly}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarehouseTransferHeaderForm;
