import React from 'react';
import { TbShieldCheck } from 'react-icons/tb';

interface ApprovalReviewHeaderProps {
  formData: any;
}

const ApprovalReviewHeader = ({ formData }: ApprovalReviewHeaderProps) => {
  const sideLabel = "w-[140px] shrink-0 text-right text-[13px] font-bold text-gray-500 leading-tight uppercase tracking-wide";
  const readOnlyValue = "flex-1 px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 text-sm font-bold text-gray-800 shadow-inner group-hover/field:border-orange-200";

  return (
    <div className="bg-white rounded-[3rem] p-12 border border-gray-100 shadow-sm relative overflow-hidden group/container max-w-[1600px] mx-auto">
      <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/20 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
        <div className="p-4 bg-orange-50 text-orange-500 rounded-2xl border border-orange-100 shadow-sm"><TbShieldCheck size={36} /></div>
        <div>
          <h4 className="text-2xl font-bold text-gray-950 tracking-tight">รายละเอียดเอกสารขออนุมัติ</h4>
          <p className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-[0.2em] opacity-80">Transfer Approval Transaction Review</p>
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-20 gap-y-7 relative z-10">
        <div className="space-y-6">
          <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่อนุมัติ</label><div className={`${readOnlyValue} bg-orange-50/30 text-orange-600 border-orange-100`}>{formData.approval_no || '-'}</div></div>
          <div className="flex items-center gap-4 group/field"><label className={sideLabel}>เลขที่ใบโอนย้าย</label><div className={`${readOnlyValue} tracking-tight`}>{formData.transfer_no || '-'}</div></div>
          <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่โอนย้าย</label><div className={readOnlyValue}>{formData.transfer_date || '-'}</div></div>
          <div className="flex items-center gap-4 group/field"><label className={sideLabel}>วันที่รับโอน</label><div className={readOnlyValue}>{formData.receive_date || 'รอยันยืนวันที่รับจากปลายทาง'}</div></div>
          <div className="flex items-center gap-4 group/field"><label className={sideLabel}>พนักงานผู้ส่งโอน</label><div className={readOnlyValue}>{formData.sender_staff_id || '-'}</div></div>
          <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สถานะรวม</label><div className={`${readOnlyValue} italic text-orange-500 uppercase tracking-widest`}>Awaiting Final Approval</div></div>
        </div>
        <div className="space-y-6 flex flex-col justify-center">
          <div className="p-8 bg-gray-50/50 rounded-3xl border border-gray-100 space-y-5 group/source hover:border-gray-300 transition-all shadow-inner">
             <div className="flex items-center gap-2 mb-2">
                <div className="w-1.5 h-4 bg-gray-400 rounded-full" />
                <h5 className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em]">ต้นทางที่โอน (Source)</h5>
             </div>
             <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สาขาต้นทาง</label><div className={readOnlyValue}>Branch {formData.dispatch_branch_id}</div></div>
             <div className="flex items-center gap-4 group/field"><label className={sideLabel}>คลังสินค้า</label><div className={readOnlyValue}>WH {formData.from_warehouse_id}</div></div>
          </div>
          <div className="p-8 bg-orange-50/30 rounded-3xl border border-orange-100 space-y-5 group/dest hover:border-orange-300 transition-all shadow-inner">
             <div className="flex items-center gap-2 mb-2">
                <div className="w-1.5 h-4 bg-orange-500 rounded-full" />
                <h5 className="text-[11px] font-bold text-orange-500 uppercase tracking-[0.2em]">ปลายทางที่รับ (Destination)</h5>
             </div>
             <div className="flex items-center gap-4 group/field"><label className={sideLabel}>สาขาปลายทาง</label><div className={readOnlyValue}>Branch {formData.receiving_branch_id}</div></div>
             <div className="flex items-center gap-4 group/field"><label className={sideLabel}>คลังสินค้า</label><div className={readOnlyValue}>WH {formData.to_warehouse_id}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovalReviewHeader;
