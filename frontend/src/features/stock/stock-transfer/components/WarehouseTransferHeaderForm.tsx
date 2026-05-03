import React from 'react';
import { FaBoxOpen } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription } from 'react-icons/tb';

interface WarehouseTransferHeaderFormProps {
  formData: any;
  handleInputChange: (key: string, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: any[];
  branchWarehouses: any[];
}

const WarehouseTransferHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  branchWarehouses
}: WarehouseTransferHeaderFormProps) => {
  const sideLabel = "w-[130px] shrink-0 text-right text-[13px] font-bold text-gray-500 leading-tight uppercase tracking-wide";
  const classicInput = "w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white shadow-sm";
  const lookupBtn = "px-4 bg-gray-950 text-orange-500 border border-gray-800 rounded-xl hover:bg-orange-50 hover:text-white flex items-center justify-center shadow-lg shadow-gray-900/10 transition-all";

  return (
    <div className="p-8">
      <div className="bg-white rounded-[2.5rem] p-12 border border-gray-100 relative overflow-hidden group/container shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/20 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gray-950 text-orange-500 flex items-center justify-center border border-gray-800 shadow-xl">
            <TbBuildingWarehouse size={36} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-950 tracking-tight">บันทึกการโอนย้ายสินค้าระหว่างคลังสินค้า</h2>
            <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80 font-mono leading-none">Internal Warehouse Stock Movement</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-20 gap-y-8 relative z-10">
          <div className="space-y-7">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>เลขที่โอนย้าย <span className="text-orange-500 font-black">*</span></label>
              <div className="flex-1 bg-gray-50 border-2 border-gray-100 px-5 py-3 rounded-xl text-[15px] font-bold text-gray-400 tracking-tight shadow-inner font-mono">
                {formData.transfer_no || 'SYSTEM GENERATED'}
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>วันที่โอนย้าย</label>
              <input type="date" value={formData.transfer_date} onChange={e => handleInputChange('transfer_date', e.target.value)} className={`${classicInput} group-hover/field:border-orange-500`} />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>สาขาที่โอน <span className="text-orange-500 font-black">*</span></label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('branch', true)} placeholder="คลิกเพื่อเลือกสาขา..." />
                <button onClick={() => setModal('branch', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
          </div>
          
          <div className="space-y-7">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>จากคลังต้นทาง</label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={branchWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('fromWarehouse', true)} placeholder="เลือกคลังส่งออก..." />
                <button onClick={() => setModal('fromWarehouse', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ไปยังคลังปลายทาง <span className="text-orange-500 font-black">*</span></label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={branchWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 bg-orange-50/20 border-orange-100 placeholder:text-gray-300 font-bold`} onClick={() => setModal('toWarehouse', true)} placeholder="เลือกคลังรับเข้า..." />
                <button onClick={() => setModal('toWarehouse', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>พนักงานที่โอน</label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={formData.transfer_staff_id} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('staff', true)} placeholder="เจ้าหน้าที่ผู้โอน..." />
                <button onClick={() => setModal('staff', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-50 relative z-10">
          <div className="flex items-start gap-4 group/field">
            <label className={`${sideLabel} pt-4`}>หมายเหตุการโอน</label>
            <textarea value={formData.remark} onChange={e => handleInputChange('remark', e.target.value)} rows={3} className={`${classicInput} resize-none group-hover/field:border-orange-500 font-bold`} placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้ายสินค้าระหว่างคลัง..." />
          </div>
        </div>
      </div>
    </div>
  );
};

export default WarehouseTransferHeaderForm;
