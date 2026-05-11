import React from 'react';
import { TbShieldCheck } from 'react-icons/tb';

import type { TransferApprovalItem } from '../types';

interface ApprovalReviewHeaderProps {
  formData: TransferApprovalItem;
  userName: string;
  branches: any[];
  warehouses: any[];
}

const ApprovalReviewHeader = ({ formData, branches, warehouses }: ApprovalReviewHeaderProps) => {
  const fromBranch = branches.find(b => b.id === formData.from_branch_id || b.branch_id === formData.from_branch_id);
  const toBranch = branches.find(b => b.id === formData.to_branch_id || b.branch_id === formData.to_branch_id);
  const fromWH = warehouses.find(w => w.id === formData.from_warehouse_id);
  const toWH = warehouses.find(w => w.id === formData.to_warehouse_id);

  return (
    <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30 relative overflow-hidden group/container max-w-[1600px] mx-auto">
      <div className="absolute top-0 right-0 w-96 h-96 bg-orange-50/20 rounded-full blur-[100px] opacity-40 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <div className="flex items-center gap-5 mb-10 border-b border-gray-50 pb-8 relative z-10">
        <div className="p-4 bg-orange-50 text-orange-500 rounded-2xl border border-orange-100 shadow-sm"><TbShieldCheck size={36} /></div>
        <div>
          <h4 className="text-2xl font-bold text-gray-950 tracking-tight">ตรวจสอบรายละเอียดเอกสารขออนุมัติ</h4>
        </div>
        <div className="ml-auto">
          {formData.status === 'approved' || formData.status === 'completed' || formData.status === 'received' ? (
            <span className="px-5 py-2 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-xl text-sm font-bold shadow-sm">
              อนุมัติแล้ว
            </span>
          ) : formData.status === 'cancelled' ? (
            <span className="px-5 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-bold shadow-sm">
              ปฏิเสธรายการ
            </span>
          ) : (
            <span className="px-5 py-2 bg-amber-50 text-amber-600 border border-amber-200 rounded-xl text-sm font-bold shadow-sm">
              รออนุมัติ
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 relative z-10">
        {/* Left Column: Document Details */}
        <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-2">
            <label className="text-base font-semibold text-slate-500 ml-1">เลขที่อนุมัติ</label>
            <div className="w-full px-5 py-3 rounded-xl border border-orange-100 bg-orange-50/30 text-base font-bold text-orange-600 shadow-inner">{formData.approval_no || '-'}</div>
          </div>
          <div className="space-y-2">
            <label className="text-base font-semibold text-slate-500 ml-1">เลขที่ใบโอนย้าย</label>
            <div className="w-full px-5 py-3 rounded-xl border border-slate-100 bg-slate-50/50 text-base font-bold text-slate-900 shadow-sm">{formData.transfer_no || '-'}</div>
          </div>
          <div className="space-y-2">
            <label className="text-base font-semibold text-slate-500 ml-1">วันที่โอนย้าย</label>
            <div className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-white text-base font-semibold text-slate-800 shadow-sm">{formData.transfer_date || '-'}</div>
          </div>
          <div className="space-y-2">
            <label className="text-base font-semibold text-slate-500 ml-1">วันที่รับโอน</label>
            <div className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-white text-base font-semibold text-slate-400 italic shadow-sm">{formData.receive_date || 'รอยันยืนวันที่รับจากปลายทาง'}</div>
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-base font-semibold text-slate-500 ml-1">พนักงานผู้ส่งโอน</label>
            <div className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-white text-base font-bold text-slate-900 shadow-sm">{(formData as any).transfer_staff_id || '-'}</div>
          </div>
        </div>

        {/* Right Column: Routing Visualization */}
        <div className="xl:col-span-5 grid grid-cols-1 gap-6">
          <div className="bg-slate-50/30 p-8 rounded-[2rem] border border-slate-100/50 flex flex-col gap-6 relative">
            <div className="flex items-center gap-6">
              <div className="space-y-6 flex-1">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-orange-400 rounded-full" />
                  <span className="text-base font-semibold text-slate-500">ต้นทาง</span>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">สาขา</label>
                  <div className="w-full px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-800">{fromBranch?.branch_name || '-'}</div>
                </div>
              </div>
              <div className="flex items-center justify-center pt-8">
                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-300 shadow-sm">
                  <span className="text-lg font-black">→</span>
                </div>
              </div>
              <div className="space-y-6 flex-1">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-emerald-400 rounded-full" />
                  <span className="text-base font-semibold text-slate-500">ปลายทาง</span>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">สาขา</label>
                  <div className="w-full px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-800">{toBranch?.branch_name || '-'}</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-100/50">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">คลังต้นทาง</label>
                <div className="text-base font-bold text-slate-600">{fromWH?.warehouse_name || '-'}</div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">คลังปลายทาง</label>
                <div className="text-base font-bold text-emerald-600">{toWH?.warehouse_name || '-'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovalReviewHeader;
