import { TbBuildingWarehouse, TbShieldCheck, TbFileDescription, TbFolder } from 'react-icons/tb';

interface TransferHeaderFormProps {
  formData: any;
  handleInputChange: (key: string, value: any) => void;
  setModal: (key: string, value: boolean) => void;
  activeBranches: any[];
  fromWarehouses: any[];
  toWarehouses: any[];
  userName: string;
}

const TransferHeaderForm = ({
  formData,
  handleInputChange,
  setModal,
  activeBranches,
  fromWarehouses,
  toWarehouses,
  userName
}: TransferHeaderFormProps) => {
  const sideLabel = "w-[140px] shrink-0 text-right text-base font-semibold text-gray-700 leading-tight uppercase tracking-wide";
  const classicInput = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm";
  const lookupInput = "w-full px-4 py-2.5 bg-white border border-gray-200 rounded-l-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer";
  const lookupBtn = "px-5 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20";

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
            <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80 leading-none">Vehicle Transfer Entry Header</p>
          </div>
          <div className="ml-auto">
            <span className={`px-4 py-1.5 rounded-xl text-sm font-bold border transition-all ${
              formData.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-200 shadow-sm shadow-amber-100' :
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
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>เลขที่โอนย้าย <span className="text-orange-500 font-black">*</span></label>
              <div className="flex-1 bg-gray-50 border-2 border-gray-100 px-5 py-2.5 rounded-xl text-[14px] font-bold text-gray-400 tracking-tight shadow-inner">
                {formData.transfer_no || 'SYSTEM GENERATED'}
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>วันที่โอนย้าย <span className="text-orange-500 font-black">*</span></label>
              <input 
                type="date" 
                value={formData.transfer_date} 
                onChange={e => handleInputChange('transfer_date', e.target.value)} 
                className={`${classicInput} group-hover/field:border-orange-500`} 
              />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>พนักงานโอน</label>
              <div className="flex-1 flex">
                <input readOnly value={formData.transfer_staff_id} onClick={() => setModal('staff', true)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer rounded-r-none border-r-0" placeholder="คลิกเพื่อเลือก..." />
                <button onClick={() => setModal('staff', true)} className="w-12 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0"><TbFolder size={20} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>พนักงานรับโอน</label>
              <div className="flex-1 flex">
                <input readOnly value={formData.receiver_staff_id} onClick={() => setModal('receiver', true)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer rounded-r-none border-r-0" placeholder="พนักงานปลายทาง..." />
                <button onClick={() => setModal('receiver', true)} className="w-12 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0"><TbFolder size={20} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ใบอ้างอิง Recall</label>
              <div className="flex-1 flex">
                <input value={formData.recall_no} onChange={e => handleInputChange('recall_no', e.target.value)} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-text rounded-r-none border-r-0" placeholder="ถ้ามี..." />
                <button onClick={() => setModal('recall', true)} className="w-12 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0"><TbFolder size={20} /></button>
              </div>
            </div>
          </div>

          {/* Right Side: Logistics & Routing */}
          <div className="space-y-6">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>โอนจากสาขา <span className="text-orange-500 font-black">*</span></label>
              <div className="flex-1 flex">
                <input readOnly value={activeBranches.find(b => b.id === formData.from_branch_id)?.branch_name ?? ''} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer rounded-r-none border-r-0" onClick={() => setModal('fromBranch', true)} placeholder="ต้นทาง..." />
                <button onClick={() => setModal('fromBranch', true)} className="w-12 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0"><TbFolder size={20} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>คลังที่ส่งออก</label>
              <div className="flex-1 flex">
                <input readOnly value={fromWarehouses.find(w => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer rounded-r-none border-r-0" onClick={() => setModal('fromWarehouse', true)} placeholder="เลือกคลัง..." />
                <button onClick={() => setModal('fromWarehouse', true)} className="w-12 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0"><TbFolder size={20} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>โอนไปสาขา <span className="text-orange-500 font-black">*</span></label>
              <div className="flex-1 flex">
                <input readOnly value={activeBranches.find(b => b.id === formData.to_branch_id)?.branch_name ?? ''} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer rounded-r-none border-r-0" onClick={() => setModal('toBranch', true)} placeholder="ปลายทาง..." />
                <button onClick={() => setModal('toBranch', true)} className="w-12 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0"><TbFolder size={20} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>คลังที่รับรถ</label>
              <div className="flex-1 flex">
                <input readOnly value={toWarehouses.find(w => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer rounded-r-none border-r-0" onClick={() => setModal('toWarehouse', true)} placeholder="เลือกคลัง..." />
                <button onClick={() => setModal('toWarehouse', true)} className="w-12 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0"><TbFolder size={20} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ผู้ขนส่งสินค้า</label>
              <div className="flex-1 flex gap-3">
                <input 
                  value={formData.carrier_id1} 
                  onChange={e => handleInputChange('carrier_id1', e.target.value)} 
                  className={`${classicInput} group-hover/field:border-orange-500`} 
                  placeholder="ผู้ขนส่งสินค้า 1" 
                />
                <input 
                  value={formData.carrier_id2} 
                  onChange={e => handleInputChange('carrier_id2', e.target.value)} 
                  className={`${classicInput} group-hover/field:border-orange-500`} 
                  placeholder="ผู้ขนส่งสินค้า 2" 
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
              <h5 className="text-[13px] font-bold text-orange-900 uppercase tracking-widest">การอนุมัติโอนย้าย</h5>
            </div>
            <div className="grid grid-cols-2 gap-6 relative z-10">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-orange-400 uppercase ml-1 tracking-wider">ผู้อนุมัติโอนย้าย</label>
                <div className="flex">
                  <input readOnly value={formData.approver_id} className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm cursor-pointer rounded-r-none border-r-0" onClick={() => setModal('approver', true)} placeholder="คลิกเพื่อเลือก..." />
                  <button onClick={() => setModal('approver', true)} className="w-12 bg-orange-500 text-white rounded-r-xl hover:bg-orange-600 transition-all flex items-center justify-center border border-orange-500 shadow-lg shadow-orange-200/20 shrink-0"><TbFolder size={14} /></button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-orange-400 uppercase ml-1 tracking-wider">วันที่อนุมัติ</label>
                 <input 
                  type="text" 
                  value={formData.approved_date} 
                  readOnly 
                  className={`${classicInput} bg-white/60 border-orange-100 text-orange-600 cursor-not-allowed tracking-tighter`} 
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-4 ml-1">
              <TbFileDescription className="text-gray-400" size={18} />
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">หมายเหตุการโอนย้าย</label>
            </div>
            <textarea
              value={formData.remark}
              onChange={e => handleInputChange('remark', e.target.value)}
              className={`${classicInput} flex-1 min-h-[140px] py-4 bg-gray-50/30 border-dashed hover:border-gray-300 focus:bg-white`}
              placeholder="ระบุรายละเอียดเพิ่มเติม หรือเหตุผลในการโอนย้าย..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferHeaderForm;
