import { BodyText } from '@/components/data-display/Typography';
import { TbFileCheck, TbCalendar, TbUser, TbBuildingWarehouse, TbArrowRight, TbMapPin } from 'react-icons/tb';
import { formatDateCE } from '@/features/stock/utils/formatDate';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import type { TransferApprovalItem } from '@/regionAPI/st/st_stock_transfer/types';

interface ApprovalReviewHeaderProps {
  formData: TransferApprovalItem | StockTransferItem | any;
  branches: any[];
  warehouses: any[];
}

const InfoCard = ({ icon: Icon, label, value, highlight = false, valueClassName = '' }: any) => (
  <div className={`px-4 py-3 rounded-2xl flex items-center gap-3 transition-all duration-300 ${highlight ? 'bg-primary-50/50 border border-primary-100/50' : 'bg-slate-50/50 border border-slate-100/50 hover:bg-slate-50'}`}>
    <div className={`w-8 h-8 shrink-0 rounded-xl flex items-center justify-center shadow-sm ${highlight ? 'bg-primary-500 text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>
      <Icon size={16} />
    </div>
    <div className="flex-1 min-w-0">
      <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-0.5">{label}</BodyText>
      <BodyText className={`text-xs font-medium truncate ${valueClassName || 'text-slate-800'}`}>{value}</BodyText>
    </div>
  </div>
);

const ApprovalReviewHeader = ({ formData, branches, warehouses }: ApprovalReviewHeaderProps) => {
  const fromBranchId = Number(
    (formData as any).from_branch_id ?? (formData as any).dispatch_branch_id,
  );
  const toBranchId = Number(
    (formData as any).to_branch_id ?? (formData as any).receiving_branch_id,
  );
  const fromWarehouseId = Number((formData as any).from_warehouse_id);
  const toWarehouseId = Number((formData as any).to_warehouse_id);
  const transferStaffId =
    (formData as any).transfer_staff_id || (formData as any).sender_staff_id || '-';

  const fromBranch = branches.find(
    (branch) => branch.id === fromBranchId || branch.branch_id === fromBranchId,
  );
  const toBranch = branches.find(
    (branch) => branch.id === toBranchId || branch.branch_id === toBranchId,
  );
  const fromWH = warehouses.find((warehouse) => warehouse.id === fromWarehouseId);
  const toWH = warehouses.find((warehouse) => warehouse.id === toWarehouseId);
  const fromBranchName = fromBranch?.branch_name || (formData as any).from_branch_name || (formData as any).dispatch_branch_name || '-';
  const toBranchName = toBranch?.branch_name || (formData as any).to_branch_name || (formData as any).receiving_branch_name || '-';
  const fromWarehouseName = fromWH?.warehouse_name || (formData as any).from_warehouse_name || '-';
  const toWarehouseName = toWH?.warehouse_name || (formData as any).to_warehouse_name || '-';
  const transferDateDisplay = (formData as any).transfer_date
    ? formatDateCE((formData as any).transfer_date)
    : '-';

  return (
    <div className="flex flex-col gap-6 relative z-10">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-200/60">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center shadow-sm border border-slate-200">
            <TbBuildingWarehouse size={24} />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-slate-800 text-white rounded text-[10px] font-bold tracking-widest uppercase shadow-sm">ต้นทาง</span>
              <BodyText className="text-xs font-medium text-slate-500">{fromBranchName}</BodyText>
            </div>
            <div className="flex items-center gap-1.5">
              <TbMapPin className="text-primary-500" size={16} />
              <BodyText className="text-base font-medium text-slate-800">{fromWarehouseName}</BodyText>
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-[200px] flex items-center justify-center relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t-2 border-dashed border-slate-200"></div>
          </div>
          <div className="relative w-10 h-10 rounded-full bg-primary-50 border border-primary-100 flex items-center justify-center text-primary-500 z-10 shadow-sm">
            <TbArrowRight size={20} />
          </div>
        </div>

        <div className="flex items-center gap-4 text-right">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2 mb-1">
              <BodyText className="text-xs font-medium text-slate-500">{toBranchName}</BodyText>
              <span className="px-2 py-0.5 bg-primary-500 text-primary-text rounded text-[10px] font-bold tracking-widest uppercase shadow-sm">ปลายทาง</span>
            </div>
            <div className="flex items-center gap-1.5">
              <BodyText className="text-base font-medium text-slate-800">{toWarehouseName}</BodyText>
              <TbMapPin className="text-primary-500" size={16} />
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center shadow-sm border border-primary-100">
            <TbBuildingWarehouse size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <InfoCard icon={TbFileCheck} label="เลขที่อนุมัติ" value={formData.approval_no || '-'} highlight valueClassName="text-primary-600 text-sm" />
        <InfoCard icon={TbFileCheck} label="เลขที่ใบโอนย้าย" value={formData.transfer_no || '-'} />
        <InfoCard icon={TbCalendar} label="วันที่โอนย้าย" value={transferDateDisplay} />
        <InfoCard icon={TbUser} label="พนักงานผู้ส่งโอน" value={transferStaffId} />
      </div>
    </div>
  );
};

export default ApprovalReviewHeader;
