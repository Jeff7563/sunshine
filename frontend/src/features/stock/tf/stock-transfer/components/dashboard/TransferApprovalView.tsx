import { ScrollToTop, ColumnVisibilitySelector } from '@/components';
import React from 'react';
import { createPortal } from 'react-dom';
import { TbShieldCheck, TbX, TbClipboardList, TbPrinter, TbRefresh, TbBuildingWarehouse, TbCalendarSearch, TbBan } from 'react-icons/tb';
import NotifySave from '@/components/notifysave/NotifySave';
import { DashboardMainTable } from '@/components/data-display';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import type { SalesDashboardFilters } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';
import type { ColumnDefinition } from '@/components';
import { VoidModal } from '@/features/stock/components';
import type { TransferVehicle } from '@/regionAPI/st/pageHooks/tf_stock-transfer/types';
import ApprovalReviewHeader from '../form/ApprovalReviewHeader';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const StatusBadge = ({ status }: { status: string }) => {
  if (['approved', 'completed', 'received'].includes(status)) {
    return (
      <BodyText as="span" className="px-5 py-2 bg-primary-50 text-primary-600 border border-primary-200 rounded-xl text-sm font-medium shadow-sm">
        อนุมัติแล้ว
      </BodyText>
    );
  }
  if (status === 'cancelled') {
    return (
      <BodyText as="span" className="px-5 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium shadow-sm">
        ปฏิเสธรายการ
      </BodyText>
    );
  }
  return (
    <BodyText as="span" className="px-5 py-2 bg-amber-50 text-amber-600 border border-amber-200 rounded-xl text-sm font-medium shadow-sm">
      รออนุมัติ
    </BodyText>
  );
};

const getColumns = (
  branches: any[],
  warehouses: any[],
  onViewDetails: (item: any) => void,
  onApprove: (item: any) => void,
  onReject: (item: any) => void,
): ColumnDefinition<any>[] => [
  {
    header: 'เลขที่การอนุมัติ',
    render: (item) => <BodyText as="span" className="font-medium text-slate-700 tracking-tight text-sm">{item.approval_no || '-'}</BodyText>,
  },
  {
    header: 'เลขที่ใบโอนย้าย',
    render: (item) => <BodyText as="span" className="font-medium text-primary-600 tracking-tight text-sm">{item.transfer_no}</BodyText>,
  },
  {
    header: 'วันที่โอนย้าย',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-500 tabular-nums">{item.transfer_date}</BodyText>,
  },
  {
    header: 'วันที่รับโอนย้าย',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-500 tabular-nums">{item.receive_date || '-'}</BodyText>,
  },
  {
    header: 'จากสาขา/คลัง',
    render: (item) => {
      const fromBranch = branches.find(b => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
      const fromWH = warehouses.find(w => w.id === item.from_warehouse_id);
      return (
        <div className="flex flex-col">
          <BodyText as="div" className="text-sm font-medium text-gray-800">สาขา: <BodyText as="span" className="font-medium">{fromBranch?.branch_name || '-'}</BodyText></BodyText>
          <BodyText as="div" className="text-xs font-medium text-gray-500 mt-1">คลัง: <BodyText as="span" className="font-medium">{fromWH?.warehouse_name || '-'}</BodyText></BodyText>
        </div>
      );
    },
  },
  {
    header: 'ไปสาขา/คลัง',
    render: (item) => {
      const toBranch = branches.find(b => b.branch_id === item.to_branch_id || b.id === item.to_branch_id);
      const toWH = warehouses.find(w => w.id === item.to_warehouse_id);
      return (
        <div className="flex flex-col">
          <BodyText as="div" className="text-sm font-medium text-gray-800">สาขา: <BodyText as="span" className="font-medium">{toBranch?.branch_name || '-'}</BodyText></BodyText>
          <BodyText as="div" className="text-xs font-medium text-gray-500 mt-1">คลัง: <BodyText as="span" className="font-medium">{toWH?.warehouse_name || '-'}</BodyText></BodyText>
        </div>
      );
    },
  },
  {
    header: 'จำนวนรถ',
    align: 'center',
    render: (item) => <BodyText as="span" className="font-medium text-gray-950 text-sm bg-gray-50/50 px-3 py-1.5 rounded-lg">{item.vehicles?.length || 0} คัน</BodyText>,
  },
  {
    header: 'รหัสพนักงานที่โอน',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-700">{item.sender_staff_id || '-'}</BodyText>,
  },
  {
    header: 'รายละเอียด',
    align: 'center',
    render: (item) => (
      <button
        onClick={(e) => { e.stopPropagation(); onViewDetails(item); }}
        className="px-4 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200 text-xs font-medium"
      >
        ดูรายละเอียด
      </button>
    ),
  },
  {
    header: 'ผลการอนุมัติ',
    align: 'center',
    render: (item) => (
      item.status === 'pending' ? (
        <div className="flex items-center justify-center gap-2" onClickCapture={(e) => e.stopPropagation()}>
          <button onClick={() => onApprove(item)} className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700 shadow-sm shadow-primary-200">
            อนุมัติ
          </button>
          <button onClick={() => onReject(item)} className="px-3 py-1.5 bg-white text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-50 shadow-sm shadow-red-100">
            ปฏิเสธ
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <div className={`p-2.5 rounded-xl border shadow-sm transition-all ${item.status === 'cancelled' ? 'bg-red-50 border-red-100 text-red-500' : 'bg-primary-50 border-primary-100 text-primary-500'}`}>
            {item.status === 'cancelled' ? <TbX size={20} /> : <TbShieldCheck size={20} />}
          </div>
          <BodyText as="span" className={`text-xs font-medium uppercase tracking-widest ${item.status === 'cancelled' ? 'text-red-600' : 'text-primary-600'}`}>
            {item.status === 'cancelled' ? 'ปฏิเสธ' : 'อนุมัติแล้ว'}
          </BodyText>
        </div>
      )
    ),
  },
  {
    header: 'ปริ้น',
    align: 'center',
    render: (item) => (
      item.status === 'approved' ? (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); }}
          className="p-1.5 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors border border-purple-200"
          title="พิมพ์ใบโอน"
        >
          <TbPrinter size={18} />
        </button>
      ) : <span className="text-gray-300">-</span>
    ),
  },
];

const getVehiclesColumns = (): ColumnDefinition<TransferVehicle>[] => [
  { key: 'row_number', header: 'ลำดับ', align: 'center', width: '50px', render: (_, i) => <BodyText className="text-xs font-medium text-slate-400">{i + 1}</BodyText> },
  { key: 'brand', header: 'ยี่ห้อ', render: (v) => <BodyText className="text-sm font-medium text-slate-800 uppercase tracking-tight leading-none">{v.brand}</BodyText> },
  {
    key: 'model_desc', header: 'รุ่น',
    render: (v) => (
      <div className="flex flex-col">
        <BodyText className="text-sm font-medium text-slate-800 mb-0.5">{v.model_desc}</BodyText>
        <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{v.color}</BodyText>
      </div>
    ),
  },
  { key: 'type_code', header: 'แบบ', render: (v) => <BodyText className="text-sm font-medium text-primary-600 uppercase tracking-widest">{(v as { type_code?: string }).type_code || '-'}</BodyText> },
  { key: 'engine_size', header: 'CC', align: 'center', render: (v) => <BodyText className="text-sm font-medium text-slate-500 tabular-nums">{v.engine_size ? `${v.engine_size} CC` : '-'}</BodyText> },
  { key: 'chassis_no', header: 'เลขตัวถัง', render: (v) => <BodyText className="text-sm font-medium text-slate-700 tracking-tight">{v.chassis_no}</BodyText> },
  { key: 'engine_no', header: 'เลขเครื่อง', render: (v) => <BodyText className="text-sm font-medium text-slate-500 tracking-tight">{v.engine_no || '-'}</BodyText> },
  {
    header: 'สถานะโอนย้าย',
    align: 'center',
    render: (v) => (
      (v.transfer_status === 'รอโอนย้าย' || v.transfer_status === 'Pending') ? (
        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-bold uppercase tracking-widest shadow-sm">รอโอนย้าย</span>
      ) : (
        <span className="px-2.5 py-1 rounded-md bg-primary-50 text-primary-600 border border-primary-100 text-[10px] font-bold uppercase tracking-widest shadow-sm">พร้อมขาย</span>
      )
    ),
  },
];

export interface TransferApprovalViewProps {
  branches: any[];
  warehouses: any[];
  savedItems: any[];
  pendingApprovals: any[];
  historyApprovals: any[];
  tableData: any[];
  approvedToday: number;
  rejectedToday: number;
  searchTerm: string;
  statusFilter: string;
  dateFrom: string;
  dateTo: string;
  formData: any;
  vehicles: any[];
  filteredVehicles: any[];
  vehicleFilters: Partial<SalesDashboardFilters>;
  visibleColumnKeys: string[];
  detailsModalOpen: boolean;
  voidModalOpen: boolean;
  userName: string;
  formatMetaDate: (dateStr?: string) => string;
  onRefresh: () => void;
  onSearchChange: (changes: Partial<SalesDashboardFilters>) => void;
  onResetFilters: () => void;
  onStatusFilterChange: (status: string) => void;
  onViewDetails: (item: any) => void;
  onDirectApprove: (item: any) => void;
  onReject: (item?: any) => void;
  onApprove: () => void;
  onCloseDetails: () => void;
  onVehicleFilterChange: (changes: Partial<SalesDashboardFilters>) => void;
  onVehicleFilterReset: () => void;
  onVisibleColumnKeysChange: (keys: string[]) => void;
  onVoidClose: () => void;
  onVoidConfirm: (reason: string) => void;
  onBeforeApproveSubmit: () => Record<string, unknown> | false;
  onPerformApprove: () => void;
}

export default function TransferApprovalView({
  branches,
  warehouses,
  savedItems,
  pendingApprovals,
  historyApprovals,
  tableData,
  approvedToday,
  rejectedToday,
  searchTerm,
  statusFilter,
  dateFrom,
  dateTo,
  formData,
  vehicles,
  filteredVehicles,
  vehicleFilters,
  visibleColumnKeys,
  detailsModalOpen,
  voidModalOpen,
  userName,
  formatMetaDate,
  onRefresh,
  onSearchChange,
  onResetFilters,
  onStatusFilterChange,
  onViewDetails,
  onDirectApprove,
  onReject,
  onApprove,
  onCloseDetails,
  onVehicleFilterChange,
  onVehicleFilterReset,
  onVisibleColumnKeysChange,
  onVoidClose,
  onVoidConfirm,
  onBeforeApproveSubmit,
  onPerformApprove,
}: TransferApprovalViewProps) {
  const isPending = formData.status === 'pending';

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <div className="flex-1 p-4 sm:p-6 lg:p-8 w-full mx-auto">
        <div className="flex flex-col gap-6 pb-10 min-h-0 w-full relative z-10">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2 px-2">
            <div>
              <div className="flex items-center gap-2">
                <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">เลือกรายการอนุมัติโอนย้าย</SectionTitle>
                <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Transfer Approval</BodyText>
              </div>
              <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองเอกสารโอนย้ายทั้งหมดเพื่อดำเนินการอนุมัติ</BodyText>
            </div>
            <div className="flex items-center">
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
              >
                <TbRefresh className="h-4 w-4" />
                <BodyText as="span">รีเฟรชข้อมูล</BodyText>
              </button>
            </div>
          </header>

          <section aria-labelledby="approval-summary-heading" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <div onClick={() => onStatusFilterChange('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbBuildingWarehouse size={20} />} title="รายการโอนย้ายทั้งหมด" value={`${savedItems.length + 1} รายการ`} trend="รวมประวัติและคิวรอ" trendUp={true} />
              </div>
              <div onClick={() => onStatusFilterChange('pending')} className={`cursor-pointer transition-all ${statusFilter === 'pending' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbShieldCheck size={20} />} title="รายการรออนุมัติ" value={`${pendingApprovals.length} รายการ`} trend="รอตรวจสอบการโอนย้าย" trendUp={false} />
              </div>
              <div onClick={() => onStatusFilterChange('approved')} className={`cursor-pointer transition-all ${statusFilter === 'approved' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbCalendarSearch size={20} />} title="อนุมัติแล้ว" value={`${approvedToday} รายการ`} trend="โอนย้ายสำเร็จ" trendUp={true} />
              </div>
              <div onClick={() => onStatusFilterChange('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                <MetricCard icon={<TbBan size={20} />} title="ปฏิเสธ/ยกเลิก" value={`${rejectedToday} รายการ`} trend="รายการที่ไม่ผ่านอนุมัติ" trendUp={false} />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4">
            <FilterPanel
              filters={{ searchTerm, dateFrom, dateTo, branch: 'all', documentType: 'all', vehicleType: 'all', vehicleCondition: 'all', source: 'all', status: statusFilter as SalesDashboardFilters['status'], openForSale: 'all' }}
              onChange={onSearchChange}
              onReset={onResetFilters}
              hideSource={true}
              hideOpenForSale={true}
              hideVehicleCondition={true}
              hideVehicleType={true}
              customDocumentOptions={['ใบโอนย้ายสต็อก']}
              customStatusOptions={[
                { value: 'all', label: 'ทั้งหมด' },
                { value: 'pending', label: 'รออนุมัติ' },
                { value: 'approved', label: 'อนุมัติแล้ว' },
                { value: 'cancelled', label: 'ปฏิเสธ/ยกเลิก' },
              ]}
              searchPlaceholder="ค้นหาเลขที่เอกสาร, รหัสสาขา..."
            />

            <div className="w-full">
              <DashboardMainTable<any>
                title="รายการประวัติโอนย้ายสต็อก"
                subtitle={`Total: ${statusFilter === 'all' ? savedItems.length + 1 : statusFilter === 'pending' ? pendingApprovals.length : historyApprovals.length} Documents`}
                icon={TbClipboardList}
                isWhiteHeader={true}
                columns={getColumns(branches, warehouses, onViewDetails, onDirectApprove, onReject)}
                data={tableData}
                emptyMessage="ไม่มีรายการในขณะนี้"
                onRowClick={onViewDetails}
                rowClassName={() => 'hover:bg-gray-50 cursor-pointer'}
              />
            </div>
          </div>

          <NotifySave
            triggerId="notifysave-submit-btn-approve"
            hideButtons={true}
            editingId={null}
            onCancel={() => {}}
            onSubmit={onPerformApprove}
            onBeforeSubmit={onBeforeApproveSubmit}
          />
        </div>

        {detailsModalOpen && createPortal(
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[2rem] w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
              <div className="bg-white border-b border-slate-100 px-6 py-5 text-slate-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center border border-primary-100 text-primary-600">
                    <TbClipboardList size={22} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">รายละเอียดเอกสารโอนย้าย</h3>
                    <p className="text-xs text-slate-500">เลขที่: {formData.transfer_no || '-'}</p>
                  </div>
                </div>
                <button
                  onClick={onCloseDetails}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 transition-all text-slate-400 hover:text-slate-600"
                >
                  <TbX size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="flex justify-between items-center">
                  <StatusBadge status={formData.status} />
                </div>

                <ApprovalReviewHeader formData={formData} branches={branches} warehouses={warehouses} />

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row gap-4 items-end sm:items-center justify-between">
                    <div className="flex-1 w-full sm:w-auto">
                      <FilterPanel
                        filters={vehicleFilters as SalesDashboardFilters}
                        onChange={onVehicleFilterChange}
                        onReset={onVehicleFilterReset}
                        searchPlaceholder="ค้นหายี่ห้อ, รุ่น, เลขตัวถัง, เลขเครื่อง..."
                        hideSource hideOpenForSale hideVehicleCondition hideVehicleType hideBranch hideDocumentType hideStatus hideDate
                        numericFilterConfig={[
                          { key: 'cc', label: 'CC' },
                          { key: 'year', label: 'ปีผลิต' },
                        ]}
                      />
                    </div>
                    <div className="shrink-0 flex items-center justify-end w-full sm:w-auto">
                      <ColumnVisibilitySelector
                        columns={getVehiclesColumns().filter(c => c.key).map(c => ({ key: c.key as string, header: c.header }))}
                        visibleKeys={visibleColumnKeys}
                        onChange={onVisibleColumnKeysChange}
                      />
                    </div>
                  </div>
                  <DashboardMainTable
                    title="รายการรถที่โอนย้ายในเอกสารฉบับนี้"
                    icon={TbClipboardList}
                    isWhiteHeader={true}
                    columns={getVehiclesColumns().filter(c => !c.key || visibleColumnKeys.includes(c.key as string))}
                    data={filteredVehicles}
                    emptyMessage="ไม่มีรายการรถ"
                    containerClassName="bg-white rounded-xl border border-slate-200 shadow-sm"
                    headerActions={
                      <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 shadow-sm">
                        <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{vehicles.length} Units</BodyText>
                      </div>
                    }
                  />
                </div>
              </div>

              <div className="p-5 border-t border-slate-100 bg-white flex justify-between items-center gap-3 shrink-0 rounded-b-[2rem]">
                <div className="flex flex-col">
                  <BodyText className="text-xs text-slate-500">
                    ผู้อนุมัติ: <span className="font-medium text-slate-700">{formData.approver_id || userName}</span>
                  </BodyText>
                  <BodyText className="text-xs text-slate-500">
                    เวลา: <span className="font-medium text-slate-700">{formatMetaDate(formData.approved_date || new Date().toISOString())}</span>
                  </BodyText>
                </div>

                {isPending && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => { onCloseDetails(); onReject(); }}
                      className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-red-200 bg-white text-red-600 hover:bg-red-50 transition-colors"
                    >
                      ปฏิเสธรายการนี้
                    </button>
                    <button
                      onClick={onApprove}
                      className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-200 transition-all"
                    >
                      ยืนยันอนุมัติทั้งหมด
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}

        <ScrollToTop />

        <VoidModal
          open={voidModalOpen}
          onClose={onVoidClose}
          onConfirm={onVoidConfirm}
          docNo={formData.transfer_no || '-'}
          docType="เอกสารโอนย้ายสต็อก"
          title="แน่ใจหรือไม่ที่จะปฏิเสธ?"
          requestedBy={userName}
          voidDate={formatMetaDate(new Date().toISOString())}
        />
      </div>
    </div>
  );
}
