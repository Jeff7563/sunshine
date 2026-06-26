import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa6';
import { TbArrowBackUp, TbBan, TbClockBolt } from 'react-icons/tb';
import { LookupModal, ScrollToTop, StickyFormHeader, StepFormLayout, PageTitle } from '@/components';
import { VoidModal, ActionSpeedDial, VoidInformationBanner } from '../../../components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import RecallFormHeader from './RecallFormHeader';
import RecallStockTable from './RecallStockTable';
import type { RecallFormData, RecallVehicle } from '../types';
import { Alert } from '@/utils/sweetalert';

interface RecallFormViewProps {
  form: RecallFormData;
  setForm: React.Dispatch<React.SetStateAction<RecallFormData>>;
  branches: any[];
  vehicles: RecallVehicle[];
  filteredVehicles: RecallVehicle[];
  paginatedVehicles: RecallVehicle[];
  selectedIds: Set<number>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<number>>>;
  selectionSummary: { count: number; avgAging: number; warehouses: string[] } | null;
  whFilter: string;
  setWhFilter: (value: string) => void;
  vehicleSearch: string;
  setVehicleSearch: (value: string) => void;
  agingSort: 'asc' | 'desc' | 'none';
  setAgingSort: (value: 'asc' | 'desc' | 'none') => void;
  dateSort: 'asc' | 'desc' | 'none';
  setDateSort: (value: 'asc' | 'desc' | 'none') => void;
  vehiclePage: number;
  setVehiclePage: (page: number) => void;
  vehiclePageSize: number;
  setVehiclePageSize: (size: number) => void;
  isNew: boolean;
  editingId: number | null;
  isCancelled: boolean;
  isSaving: boolean;
  modals: { branch: boolean; staff: boolean; void: boolean };
  setModal: (key: 'branch' | 'staff' | 'void', open: boolean) => void;
  handleNewRecall: () => void;
  handleSave: () => void;
  handleVoid: (remark: string) => void;
  handleSelectDeadStock: () => void;
  userName: string;
  activeUsers: any[];
  scrollRef: React.RefObject<HTMLDivElement>;
  formatMetaDate: (dateStr?: string) => string;
}

const RecallFormView: React.FC<RecallFormViewProps> = ({
  form,
  setForm,
  branches,
  vehicles,
  filteredVehicles,
  paginatedVehicles,
  selectedIds,
  setSelectedIds,
  selectionSummary,
  whFilter,
  setWhFilter,
  vehicleSearch,
  setVehicleSearch,
  agingSort,
  setAgingSort,
  dateSort,
  setDateSort,
  vehiclePage,
  setVehiclePage,
  vehiclePageSize,
  setVehiclePageSize,
  isNew,
  editingId,
  isCancelled,
  modals,
  setModal,
  handleNewRecall,
  handleSave,
  handleVoid,
  handleSelectDeadStock,
  userName,
  activeUsers,
  scrollRef,
  formatMetaDate
}) => {
  const navigate = useNavigate();

  const stepItems = [
    {
      id: 'info',
      title: 'ข้อมูลเอกสารและรถที่เรียกเก็บ',
      subtitle: `เรียกเก็บ ${selectedIds.size} คัน`,
      isActive: true,
    }
  ];

  const tools = (
    <div className="space-y-3">
      {!isCancelled && (
        <button
          type="button"
          onClick={handleNewRecall}
          className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-primary-text transition-colors">
              <FaPlus size={16} />
            </div>
            <div>
              <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700">เพิ่มรายการใหม่</BodyText>
              <BodyText as="p" className="text-[11px] text-zinc-500">สร้างใบเรียกเก็บใหม่</BodyText>
            </div>
          </div>
        </button>
      )}

      {!isCancelled && (
        <button
          type="button"
          onClick={handleSelectDeadStock}
          className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-red-500 hover:bg-red-50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center group-hover:bg-red-500 group-hover:text-white transition-colors">
              <TbClockBolt size={18} />
            </div>
            <div>
              <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-red-700">เลือก Dead Stock</BodyText>
              <BodyText as="p" className="text-[11px] text-zinc-500">เลือกที่มีอายุ 180+ วัน</BodyText>
            </div>
          </div>
        </button>
      )}

      {selectedIds.size > 0 && !isCancelled && (
        <button
          type="button"
          onClick={() => setSelectedIds(new Set())}
          className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-amber-500 hover:bg-amber-50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <TbBan size={18} />
            </div>
            <div>
              <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-amber-700">ล้างการเลือก</BodyText>
              <BodyText as="p" className="text-[11px] text-zinc-500">ยกเลิกการเลือกรถทั้งหมด</BodyText>
            </div>
          </div>
        </button>
      )}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-white">
      <StepFormLayout
        header={
          <StickyFormHeader 
            onCancel={() => navigate('/stock/recall/history')} 
            activeUsers={activeUsers} 
            newLabel="เพิ่มรายการใหม่" 
            onNew={() => window.location.reload()}
            title="เรียกเก็บรถเข้าสำนักงานใหญ่"
            icon={TbArrowBackUp}
            onBack={() => navigate('/stock/recall/history')} 
            onSave={isCancelled ? undefined : handleSave} 
            onVoid={(!isNew && !isCancelled) ? () => setModal('void', true) : undefined}
            voidLabel="ปิดใบเรียกเก็บ"
            isNew={isNew}
            recorderName={form.created_by || userName || '-'}
            recordDate={formatMetaDate(form.recall_date) || '-'}
            docNo={form.recall_no || '--'}
            docLabel="Recall No."
            saveLabel="บันทึกใบเรียกเก็บ"
            topOffset="top-20"
          />
        }
        steps={stepItems}
        tools={tools}
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-zinc-800">
              <TbArrowBackUp className="text-primary-500 w-6 h-6" /> 
              <PageTitle>ข้อมูลใบเรียกเก็บและรายการรถ</PageTitle>
            </div>
            <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
              {editingId ? `View Mode / ${form.recall_no}` : 'รายการใหม่'}
            </BodyText>
          </div>

          <div className="p-6">
            {isCancelled && (
              <div className="mb-6">
                <VoidInformationBanner 
                  reason={form.remark} 
                  cancelledBy={form.cancelled_by || 'System'} 
                  recordDate={form.cancelled_date} 
                />
              </div>
            )}

            <div className="space-y-6">
              <RecallFormHeader
                form={form}
                setForm={setForm}
                branches={branches}
                selectedIdsSize={selectedIds.size}
                isReadOnly={isCancelled}
                onOpenBranchModal={() => setModal('branch', true)}
                onOpenStaffModal={() => setModal('staff', true)}
              />
              
              <div className="border-t border-slate-100 pt-6">
                <SectionTitle as="h3" className="text-gray-800 font-bold mb-4">เลือกรายการรถที่ต้องการเรียกเก็บ</SectionTitle>
                <RecallStockTable
                  vehicles={vehicles}
                  filteredVehicles={filteredVehicles}
                  paginatedVehicles={paginatedVehicles}
                  selectedIds={selectedIds}
                  setSelectedIds={setSelectedIds}
                  selectionSummary={selectionSummary}
                  whFilter={whFilter}
                  setWhFilter={setWhFilter}
                  vehicleSearch={vehicleSearch}
                  setVehicleSearch={setVehicleSearch}
                  agingSort={agingSort}
                  setAgingSort={setAgingSort}
                  dateSort={dateSort}
                  setDateSort={setDateSort}
                  vehiclePage={vehiclePage}
                  setVehiclePage={setVehiclePage}
                  vehiclePageSize={vehiclePageSize}
                  setVehiclePageSize={setVehiclePageSize}
                  isReadOnly={isCancelled}
                  onConfirmSelection={handleSave}
                />
              </div>
            </div>
          </div>
        </div>
      </StepFormLayout>

      <LookupModal 
        open={modals.branch} 
        title="เลือกสาขา" 
        data={branches.map((b: any) => ({ ...b, label: `${b.branch_code} - ${b.branch_name}` }))} 
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} 
        onSelect={(b: any) => { setForm(p => ({ ...p, from_branch_id: String(b.branch_id) })); setModal('branch', false); }} 
        onClose={() => setModal('branch', false)} 
      />
      <VoidModal 
        open={modals.void} 
        onClose={() => setModal('void', false)} 
        onConfirm={handleVoid} 
        docNo={form.recall_no} 
        docType="ใบเรียกเก็บรถ" 
        title="ปิดใบเรียกเก็บ" 
        requestedBy={userName} 
        voidDate={new Date().toISOString().split('T')[0] ?? ''} 
      />
      <ScrollToTop containerRef={scrollRef} />
      <ActionSpeedDial onAction={(action) => Alert.info(`กำลังดำเนินการ: ${action}`, 'ระบบกำลังเตรียมข้อมูลและดาวน์โหลดไฟล์')} />
    </div>
  );
};

export default RecallFormView;
