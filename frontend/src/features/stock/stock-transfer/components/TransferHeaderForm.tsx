import { TbBuildingWarehouse, TbShieldCheck, TbFileDescription } from 'react-icons/tb';
import { FormInput, LookupInput } from '../../components/FormElements';
import type { TransferBranchFormData } from '../types';

import type { BranchItem } from '../../stock-branch/types';
import type { WarehouseItem } from '../../stock-warehouse/types';

interface TransferHeaderFormProps {
  formData: any; // Using any to bridge transition between Omit types and full StockTransferItem
  handleInputChange: (key: any, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: BranchItem[];
  fromWarehouses: WarehouseItem[];
  toWarehouses: WarehouseItem[];
  userName?: string;
}

const TransferHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  fromWarehouses,
  toWarehouses,
  userName,
}: TransferHeaderFormProps) => {

  return (
    <div className="max-w-full space-y-10">
      <div className="bg-white rounded-[2.5rem] p-12 border border-gray-100 shadow-sm relative overflow-hidden group/container">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/20 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

        {/* Title Section */}
        <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center border border-orange-100 shadow-sm">
            <TbBuildingWarehouse size={36} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดใบโอนย้ายรถยนต์</h2>
          </div>
          <div className="ml-auto">
            <span className={`px-4 py-1.5 rounded-xl text-sm font-semibold border transition-all ${formData.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-200 shadow-sm shadow-amber-100' :
                formData.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 shadow-sm shadow-emerald-100' :
                  'bg-gray-50 text-gray-500 border-gray-200'
              }`}>
              {formData.status === 'pending' ? 'รอดำเนินการ' : formData.status === 'approved' ? 'อนุมัติแล้ว' : formData.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-8 mt-6 relative z-10">
          {/* Left Side: Document Metadata & Staff */}
          <div className="space-y-6">
            <FormInput 
              label="เลขที่โอนย้าย" 
              value={formData.transfer_no || 'SYSTEM GENERATED'} 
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
              label="พนักงานโอน" 
              value={formData.transfer_staff_id} 
              onClick={() => setModal('staff', true)} 
              orientation="horizontal" 
              placeholder="คลิกเพื่อเลือก..."
            />
            <LookupInput 
              label="พนักงานรับโอน" 
              value={formData.receiver_staff_id} 
              onClick={() => setModal('receiver', true)} 
              orientation="horizontal" 
              placeholder="พนักงานปลายทาง..."
            />
            <LookupInput 
              label="ใบอ้างอิง Recall" 
              value={formData.recall_no} 
              onChange={e => handleInputChange('recall_no', e.target.value)} 
              onClick={() => setModal('recall', true)} 
              orientation="horizontal" 
              placeholder="ถ้ามี..."
            />
          </div>

          {/* Right Side: Logistics & Routing */}
          <div className="space-y-6">
            <LookupInput 
              label="โอนจากสาขา" 
              value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} 
              onClick={() => setModal('fromBranch', true)} 
              required 
              orientation="horizontal" 
              placeholder="ต้นทาง..."
            />
            <LookupInput 
              label="คลังที่ส่งออก" 
              value={fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} 
              onClick={() => setModal('fromWarehouse', true)} 
              orientation="horizontal" 
              placeholder="เลือกคลัง..."
            />
            <LookupInput 
              label="โอนไปสาขา" 
              value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''} 
              onClick={() => setModal('toBranch', true)} 
              required 
              orientation="horizontal" 
              placeholder="ปลายทาง..."
            />
            <LookupInput 
              label="คลังที่รับรถ" 
              value={toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} 
              onClick={() => setModal('toWarehouse', true)} 
              orientation="horizontal" 
              placeholder="เลือกคลัง..."
            />
            <div className="flex items-center gap-4 group/field">
              <label className="w-[140px] shrink-0 text-right text-base font-semibold text-slate-700 leading-tight uppercase tracking-wide">ผู้ขนส่งสินค้า</label>
              <div className="flex-1 flex gap-3">
                <FormInput 
                  label="" 
                  value={formData.carrier_id1} 
                  onChange={e => handleInputChange('carrier_id1', e.target.value)} 
                  placeholder="ผู้ขนส่งสินค้า 1"
                  className="flex-1"
                />
                <FormInput 
                  label="" 
                  value={formData.carrier_id2} 
                  onChange={e => handleInputChange('carrier_id2', e.target.value)} 
                  placeholder="ผู้ขนส่งสินค้า 2"
                  className="flex-1"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Approval & Remark Section */}
        <div className="mt-10 pt-8 border-t border-gray-100 grid grid-cols-1 lg:grid-cols-2 gap-10 relative z-10">
          <div className="bg-orange-50/50 p-8 rounded-[2.5rem] border border-orange-100 relative overflow-hidden group/approval">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <TbShieldCheck size={80} className="text-orange-600" />
            </div>
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl shadow-inner border border-orange-200">
                <TbShieldCheck size={20} />
              </div>
              <h5 className="text-base font-semibold text-orange-900 uppercase tracking-widest">การอนุมัติโอนย้าย</h5>
            </div>
            <div className="grid grid-cols-2 gap-6 relative z-10">
              <LookupInput 
                label="ผู้อนุมัติโอนย้าย" 
                value={formData.approver_id} 
                onClick={() => setModal('approver', true)} 
                placeholder="คลิกเพื่อเลือก..."
              />
              <FormInput 
                label="วันที่อนุมัติ" 
                type="date"
                value={formData.approved_date} 
                readOnly
                className="bg-gray-50 border-orange-100 text-orange-600 tracking-tighter cursor-not-allowed"
              />
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-4 ml-1">
              <TbFileDescription className="text-slate-400" size={18} />
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest">หมายเหตุการโอนย้าย</label>
            </div>
            <textarea
              value={formData.remark}
              onChange={e => handleInputChange('remark', e.target.value)}
              className="w-full px-5 py-4 bg-slate-50/30 border border-slate-200 border-dashed rounded-[2rem] text-base font-semibold text-slate-800 outline-none hover:border-slate-300 focus:border-orange-500 focus:bg-white transition-all min-h-[140px]"
              placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้าย..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferHeaderForm;
