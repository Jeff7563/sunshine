import { TbPackageImport, TbFileDescription } from 'react-icons/tb';
import { FormInput, LookupInput } from '../../components/FormElements';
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
  userName
}: ReceivingHeaderFormProps) => {
  const sideLabel = "w-[130px] xl:w-[150px] shrink-0 text-right text-base font-semibold text-gray-700 leading-tight uppercase tracking-wide";
  const classicInput = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm";
  const lookupInput = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-l-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer";
  const lookupBtn = "px-5 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20";

  return (
    <div className="p-8">
      <div className="bg-white rounded-[40px] p-12 border border-gray-100 relative overflow-hidden group/container shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm">
            <TbPackageImport size={36} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดการรับเข้าสินค้าจากการโอนย้าย</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-12 gap-y-8 relative z-10">
          <div className="space-y-7">
            <FormInput 
              label="วันที่โอนย้าย" 
              type="date" 
              value={formData.transfer_date} 
              onChange={e => handleInputChange('transfer_date', e.target.value)} 
              orientation="horizontal" 
            />
            <FormInput 
              label="เลขที่ใบโอนย้าย" 
              value={formData.transfer_no} 
              onChange={e => handleInputChange('transfer_no', e.target.value)} 
              required 
              orientation="horizontal" 
              placeholder="เอกสารอ้างอิงต้นทาง..."
              className="tracking-tight bg-gray-50/50"
            />
            <FormInput 
              label="วันที่รับโอนย้าย" 
              type="date" 
              value={formData.receive_date} 
              onChange={e => handleInputChange('receive_date', e.target.value)} 
              required 
              orientation="horizontal" 
              className="bg-orange-50/20 border-orange-100"
            />
            <div className="pt-4 border-t border-gray-50 space-y-7">
              <LookupInput 
                label="สาขาต้นทาง" 
                value={activeBranches.find(b => b.id === formData.dispatch_branch_id)?.branch_name ?? ''} 
                onClick={() => setModal('dispatchBranch', true)} 
                orientation="horizontal" 
                placeholder="สาขาต้นทาง..."
              />
              <LookupInput 
                label="สาขาปลายทาง" 
                value={activeBranches.find(b => b.id === formData.receiving_branch_id)?.branch_name ?? ''} 
                onClick={() => setModal('receiveBranch', true)} 
                orientation="horizontal" 
                placeholder="สาขาปลายทาง..."
              />
            </div>
          </div>
          <div className="space-y-7">
            <LookupInput 
              label="โอนให้คลัง" 
              value={activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} 
              onClick={() => setModal('warehouse', true)} 
              orientation="horizontal" 
              placeholder="เลือกคลังรับเข้า..."
              className="bg-orange-50/20 border-orange-100"
            />
            <LookupInput 
              label="พนักงานผู้โอน" 
              value={formData.sender_staff_id} 
              onClick={() => setModal('sender', true)} 
              orientation="horizontal" 
              placeholder="เจ้าหน้าที่ต้นทาง..."
            />
            <LookupInput 
              label="พนักงานรับโอน" 
              value={formData.receiver_staff_id} 
              onClick={() => setModal('receiver', true)} 
              orientation="horizontal" 
              placeholder="เจ้าหน้าที่ปลายทาง..."
              className="bg-orange-50/20 border-orange-100"
            />
            <FormInput 
              label="ผู้อนุมัติโอน" 
              value={formData.approver_id} 
              onChange={e => handleInputChange('approver_id', e.target.value)} 
              orientation="horizontal" 
              placeholder="ชื่อผู้อนุมัติ (ถ้ามี)..."
            />
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-50 relative z-10">
          <div className="flex flex-col gap-4 group/field">
            <div className="flex items-center gap-2 mb-2">
              <TbFileDescription className="text-slate-400" size={18} />
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest">หมายเหตุการรับ</label>
            </div>
            <textarea 
              value={formData.remark} 
              onChange={e => handleInputChange('remark', e.target.value)} 
              className="w-full px-5 py-4 bg-slate-50/30 border border-slate-200 border-dashed rounded-[2rem] text-base font-semibold text-slate-800 outline-none hover:border-slate-300 focus:border-orange-500 focus:bg-white transition-all min-h-[120px]" 
              placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับการตรวจรับสินค้า (เช่น รถมีรอย, อุปกรณ์ไม่ครบ)..." 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceivingHeaderForm;
