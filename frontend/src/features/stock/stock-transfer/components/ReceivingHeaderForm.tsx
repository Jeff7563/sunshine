import React from 'react';
import { FaBoxOpen } from 'react-icons/fa6';
import { TbPackageImport } from 'react-icons/tb';

interface ReceivingHeaderFormProps {
  formData: any;
  handleInputChange: (key: string, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: any[];
  activeWarehouses: any[];
}

const ReceivingHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  activeWarehouses
}: ReceivingHeaderFormProps) => {
  const sideLabel = "w-[130px] xl:w-[150px] shrink-0 text-right text-[13px] font-bold text-gray-500 leading-tight uppercase tracking-wide";
  const classicInput = "w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white shadow-sm";
  const lookupBtn = "px-4 bg-gray-950 text-orange-500 border border-gray-800 rounded-xl hover:bg-orange-50 hover:text-white flex items-center justify-center shadow-lg shadow-gray-900/10 transition-all";

  return (
    <div className="p-8">
      <div className="bg-white rounded-[40px] p-12 border border-gray-100 relative overflow-hidden group/container shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/50 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gray-950 text-orange-500 flex items-center justify-center border border-gray-800 shadow-xl">
            <TbPackageImport size={36} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดการรับเข้าสินค้าจากการโอนย้าย</h2>
            <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80 font-mono leading-none">Inter-Branch Stock Receiving Entry</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-12 gap-y-8 relative z-10">
          <div className="space-y-7">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>วันที่โอนย้าย</label>
              <input type="date" value={formData.transfer_date} onChange={e => handleInputChange('transfer_date', e.target.value)} className={classicInput} />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>เลขที่ใบโอนย้าย <span className="text-orange-500 font-black">*</span></label>
              <input value={formData.transfer_no} onChange={e => handleInputChange('transfer_no', e.target.value)} className={`${classicInput} font-mono tracking-tight bg-gray-50/50 group-hover/field:border-orange-500`} placeholder="เอกสารอ้างอิงต้นทาง..." />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>วันที่รับโอนย้าย <span className="text-orange-500 font-black">*</span></label>
              <input type="date" value={formData.receive_date} onChange={e => handleInputChange('receive_date', e.target.value)} className={`${classicInput} bg-orange-50/20 border-orange-100 group-hover/field:border-orange-500`} />
            </div>
            <div className="flex items-center gap-4 group/field pt-4 border-t border-gray-50">
              <label className={sideLabel}>สาขาต้นทาง</label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={activeBranches.find(b => b.id === formData.dispatch_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('dispatchBranch', true)} placeholder="สาขาต้นทาง..." />
                <button onClick={() => setModal('dispatchBranch', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>สาขาปลายทาง</label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={activeBranches.find(b => b.id === formData.receiving_branch_id)?.branch_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('receiveBranch', true)} placeholder="สาขาปลายทาง..." />
                <button onClick={() => setModal('receiveBranch', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
          </div>
          <div className="space-y-7">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>โอนให้คลัง</label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={activeWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 bg-orange-50/20 border-orange-100 placeholder:text-gray-300 font-bold`} onClick={() => setModal('warehouse', true)} placeholder="เลือกคลังรับเข้า..." />
                <button onClick={() => setModal('warehouse', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>พนักงานผู้โอน</label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={formData.sender_staff_id} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 placeholder:text-gray-300 font-bold`} onClick={() => setModal('sender', true)} placeholder="เจ้าหน้าที่ต้นทาง..." />
                <button onClick={() => setModal('sender', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>พนักงานรับโอน</label>
              <div className="flex-1 flex gap-2">
                <input readOnly value={formData.receiver_staff_id} className={`${classicInput} cursor-pointer group-hover/field:border-orange-500 bg-orange-50/20 border-orange-100 placeholder:text-gray-300 font-bold`} onClick={() => setModal('receiver', true)} placeholder="เจ้าหน้าที่ปลายทาง..." />
                <button onClick={() => setModal('receiver', true)} className={lookupBtn}><FaBoxOpen size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ผู้อนุมัติโอน</label>
              <input value={formData.approver_id} onChange={e => handleInputChange('approver_id', e.target.value)} className={`${classicInput} group-hover/field:border-orange-500`} placeholder="ชื่อผู้อนุมัติ (ถ้ามี)..." />
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-50 relative z-10">
          <div className="flex items-start gap-4 group/field">
            <label className={`${sideLabel} pt-4`}>หมายเหตุการรับ</label>
            <textarea value={formData.remark} onChange={e => handleInputChange('remark', e.target.value)} rows={3} className={`${classicInput} resize-none group-hover/field:border-orange-500 font-bold`} placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับการตรวจรับสินค้า (เช่น รถมีรอย, อุปกรณ์ไม่ครบ)..." />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceivingHeaderForm;
