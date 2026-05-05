import { TbBuildingWarehouse, TbFileDescription } from 'react-icons/tb';
import { FormInput, LookupInput } from '../../components/FormElements';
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
}

const WarehouseTransferHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  branchWarehouses,
  userName
}: WarehouseTransferHeaderFormProps) => {

  return (
    <div className="p-8">
      <div className="bg-white rounded-[2.5rem] p-12 border border-gray-100 relative overflow-hidden group/container shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/20 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        
        <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm">
            <TbBuildingWarehouse size={36} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดการโอนย้ายสินค้าระหว่างคลัง</h2>
          </div>
          <div className="ml-auto">
            <span className="px-4 py-1.5 rounded-xl text-sm font-semibold bg-blue-50 text-blue-600 border border-blue-100 shadow-sm">
              โอนย้ายภายในสาขา
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-20 gap-y-8 relative z-10">
          {/* ข้อมูลเอกสารและสาขา */}
          <div className="space-y-7">
            <FormInput 
              label="เลขที่โอนย้าย" 
              value={formData.transfer_no || 'ระบบรัน'} 
              readOnly 
              required 
              orientation="horizontal" 
              className="bg-gray-50 text-gray-400"
            />
            <FormInput 
              label="วันที่โอนย้าย" 
              type="date" 
              value={formData.transfer_date} 
              onChange={e => handleInputChange('transfer_date', e.target.value)} 
              required 
              orientation="horizontal" 
            />
            <LookupInput 
              label="สาขาที่โอน" 
              value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} 
              onClick={() => setModal('branch', true)} 
              required 
              orientation="horizontal" 
              placeholder="คลิกเพื่อเลือกสาขา..."
            />
          </div>

          {/* ข้อมูลคลังสินค้าและพนักงาน */}
          <div className="space-y-7">
            <LookupInput 
              label="จากคลัง" 
              value={branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} 
              onClick={() => setModal('fromWarehouse', true)} 
              required
              orientation="horizontal" 
              placeholder="เลือกคลัง..."
            />
            <LookupInput 
              label="ไปยังคลัง" 
              value={branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} 
              onClick={() => setModal('toWarehouse', true)} 
              required 
              orientation="horizontal" 
              placeholder="เลือกคลัง..."
            />
            <LookupInput 
              label="พนักงานที่โอน" 
              value={formData.transfer_staff_id} 
              onClick={() => setModal('staff', true)} 
              orientation="horizontal" 
              placeholder="เจ้าหน้าที่ผู้โอน..."
            />
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-50 relative z-10">
          <div className="flex flex-col gap-4 group/field">
            <div className="flex items-center gap-2 mb-2 ml-1">
              <TbFileDescription className="text-slate-400" size={18} />
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest">หมายเหตุ</label>
            </div>
            <textarea 
              value={formData.remark} 
              onChange={e => handleInputChange('remark', e.target.value)} 
              className="w-full px-5 py-4 bg-slate-50/30 border border-slate-200 border-dashed rounded-[2rem] text-base font-semibold text-slate-800 outline-none hover:border-slate-300 focus:border-orange-500 focus:bg-white transition-all min-h-[140px]" 
              placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)..." 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarehouseTransferHeaderForm;
