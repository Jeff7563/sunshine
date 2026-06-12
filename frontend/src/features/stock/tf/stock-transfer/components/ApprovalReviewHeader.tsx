

import { FormField } from '@/components';
import type { TransferApprovalItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface ApprovalReviewHeaderProps {
  formData: TransferApprovalItem;
  branches: any[];
  warehouses: any[];
}

const ApprovalReviewHeader = ({ formData, branches, warehouses }: ApprovalReviewHeaderProps) => {
  const fromBranch = branches.find(b => b.id === Number(formData.dispatch_branch_id) || b.branch_id === Number(formData.dispatch_branch_id));
  const toBranch = branches.find(b => b.id === Number(formData.receiving_branch_id) || b.branch_id === Number(formData.receiving_branch_id));
  const fromWH = warehouses.find(w => w.id === Number(formData.to_warehouse_id));
  const toWH = warehouses.find(w => w.id === Number(formData.to_warehouse_id));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 relative z-10">
      {/* Left Column: Document Details */}
      <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <FormField label="เลขที่อนุมัติ">
          <div className="w-full px-5 py-3 rounded-xl border border-orange-100 bg-orange-50/30 font-bold text-orange-600 shadow-inner">
            <BodyText>{formData.approval_no || '-'}</BodyText>
          </div>
        </FormField>
        <FormField label="เลขที่ใบโอนย้าย">
          <div className="w-full px-5 py-3 rounded-xl border border-slate-100 bg-slate-50/50 font-bold text-slate-900 shadow-sm">
            <BodyText>{formData.transfer_no || '-'}</BodyText>
          </div>
        </FormField>
        <FormField label="วันที่โอนย้าย">
          <div className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 shadow-sm">
            <BodyText>{formData.transfer_date || '-'}</BodyText>
          </div>
        </FormField>
        <FormField label="วันที่รับโอน">
          <div className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-400 italic shadow-sm">
            <BodyText>{formData.receive_date || 'รอการยืนยันวันที่รับจากปลายทาง'}</BodyText>
          </div>
        </FormField>
        <FormField label="พนักงานผู้ส่งโอน" colSpan={2}>
          <div className="w-full px-5 py-3 rounded-xl border border-slate-200 bg-white font-bold text-slate-900 shadow-sm">
            <BodyText>{(formData as any).transfer_staff_id || '-'}</BodyText>
          </div>
        </FormField>
      </div>

      {/* Right Column: Routing Visualization */}
      <div className="xl:col-span-5 grid grid-cols-1 gap-6">
        <div className="bg-slate-50/30 p-8 rounded-[2rem] border border-slate-100/50 flex flex-col gap-6 relative">
          <div className="flex items-center gap-6">
            <div className="space-y-6 flex-1">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-orange-400 rounded-full" />
                <BodyText className="text-base font-semibold text-slate-500">ต้นทาง</BodyText>
              </div>
              <FormField label="สาขา">
                <div className="w-full px-5 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-slate-800">
                  <BodyText>{fromBranch?.branch_name || '-'}</BodyText>
                </div>
              </FormField>
            </div>
            <div className="flex items-center justify-center pt-8">
              <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-300 shadow-sm">
                <BodyText as="span" className="text-lg font-black">→</BodyText>
              </div>
            </div>
            <div className="space-y-6 flex-1">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-emerald-400 rounded-full" />
                <BodyText className="text-base font-semibold text-slate-500">ปลายทาง</BodyText>
              </div>
              <FormField label="สาขา">
                <div className="w-full px-5 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-slate-800">
                  <BodyText>{toBranch?.branch_name || '-'}</BodyText>
                </div>
              </FormField>
            </div>
          </div>

          <div className="flex items-start gap-6 pt-4 border-t border-slate-100/50">
            <div className="flex-1">
              <FormField label="คลังต้นทาง">
                <BodyText className="font-bold text-slate-600">{fromWH?.warehouse_name || '-'}</BodyText>
              </FormField>
            </div>
            <div className="w-10 h-0 flex-shrink-0" />
            <div className="flex-1">
              <FormField label="คลังปลายทาง">
                <BodyText className="font-bold text-emerald-600">{toWH?.warehouse_name || '-'}</BodyText>
              </FormField>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovalReviewHeader;
