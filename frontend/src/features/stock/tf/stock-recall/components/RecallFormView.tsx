import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { TbArrowBackUp, TbBan, TbClockBolt } from 'react-icons/tb';
import { LookupModal, ScrollToTop, StepFormLayout } from '@/components';
import StockStickyFormHeader from '@/features/stock/components/StockStickyFormHeader';
import { AuditLogTimeline } from '@/features/stock/components';
import { VoidModal, ActionSpeedDial, VoidInformationBanner } from '../../../components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import RecallFormHeader from './RecallFormHeader';
import RecallStockTable from './RecallStockTable';
import type { RecallFormData, RecallVehicle } from '../types';
import { Alert } from '@/utils/sweetalert';
import NotifySave from '@/components/notifysave/NotifySave';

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
  myPresenceId?: string;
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
  
  handleSave,
  handleVoid,
  handleSelectDeadStock,
  userName,
  activeUsers,
  myPresenceId,
  scrollRef,
  formatMetaDate
}) => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [activeTab, setActiveTab] = React.useState<'form' | 'history'>('form');

  const isAdminUser = auth?.isAdmin?.() || false;

  const tabs = [
    { id: 'form', label: 'ข้อมูลใบเรียกเก็บและรายการรถ', icon: TbArrowBackUp },
    { id: 'history', label: 'ประวัติ/ไทม์ไลน์ดำเนินงาน', icon: TbClockBolt }
  ];

  const mockAuditLogs: any[] = [
    { id: 1, action: 'สร้างเอกสารเรียกเก็บ', created_by: form.created_by || userName, created_at: form.recall_date || new Date().toISOString(), details: 'ระบบสร้างเอกสารใบเรียกเก็บรถ', ip_address: '192.168.1.1' },
    { id: 2, action: 'อัปเดตรายการรถ', created_by: form.created_by || userName, created_at: form.recall_date || new Date().toISOString(), details: 'เพิ่มรถเข้ารายการเรียกเก็บจำนวน ' + selectedIds.size + ' คัน', ip_address: '192.168.1.1' }
  ];



  return (
    <div className="relative min-h-0 bg-slate-50/50">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0" 
            onCancel={() => navigate('/stock/recall/history')} 
            activeUsers={activeUsers} myPresenceId={myPresenceId} 
            newLabel="เพิ่มรายการใหม่" 
            onNew={() => window.location.reload()}
            title="เรียกเก็บรถเข้าสำนักงานใหญ่"
            icon={TbArrowBackUp}
            onBack={() => navigate('/stock/recall/history')} 
            onSave={isCancelled ? undefined : () => document.getElementById('notifysave-submit-btn')?.click()} 
            onVoid={(!isNew && !isCancelled) ? () => setModal('void', true) : undefined}
            voidLabel="ปิดใบเรียกเก็บ"
            isNew={isNew}
            recorderName={form.created_by || userName || '-'}
            recordDate={formatMetaDate(form.recall_date) || '-'}
            docNo={form.recall_no || '--'}
            docLabel="Recall No."
            saveLabel="บันทึกใบเรียกเก็บ"
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
          <div className="px-6 border-b border-zinc-200 flex flex-col xl:flex-row xl:items-end justify-between gap-4 bg-white pt-4">
            <div className="flex gap-6 self-start">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 pb-3 border-b-2 transition-all cursor-pointer ${
                      isActive 
                        ? 'border-primary-500 text-primary-600' 
                        : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <Icon size={18} className={isActive ? 'text-primary-600' : 'text-slate-400'} />
                    <BodyText as="span" className={`font-semibold text-[13px] ${isActive ? 'text-primary-700' : 'text-slate-600'}`}>
                      {tab.label}
                    </BodyText>
                  </button>
                );
              })}
            </div>
            
            <div className="pb-3 flex items-center gap-2">
              <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
                {editingId ? `View Mode / ${form.recall_no}` : 'รายการใหม่'}
              </BodyText>
            </div>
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

            {activeTab === 'form' ? (
              <div className="space-y-6">
              <RecallFormHeader
                form={form}
                setForm={setForm}
                branches={branches}
                selectedIdsSize={selectedIds.size}
                isReadOnly={isCancelled}
                disableLookups={!isAdminUser}
                onOpenBranchModal={() => setModal('branch', true)}
                onOpenStaffModal={() => setModal('staff', true)}
              />
              
              <div className="border-t border-slate-100 pt-6">
                <div className="flex flex-wrap items-center justify-between mb-4">
                  <SectionTitle as="h3" className="text-gray-800 font-bold">เลือกรายการรถที่ต้องการเรียกเก็บ</SectionTitle>
                  
                  {!isCancelled && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSelectDeadStock}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-100"
                      >
                        <TbClockBolt size={16} /> เลือก Dead Stock (180+ วัน)
                      </button>
                      
                      {selectedIds.size > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedIds(new Set())}
                          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors border border-amber-100"
                        >
                          <TbBan size={16} /> ล้างการเลือก
                        </button>
                      )}
                    </div>
                  )}
                </div>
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
                
                {!isCancelled && (
                   <NotifySave 
                      hideButtons={true}
                      editingId={editingId} 
                      onCancel={() => navigate('/stock/recall/history')} 
                      onSubmit={handleSave} 
                      onBeforeSubmit={() => ({
                        'เลขที่ใบเรียกเก็บ': form.recall_no || 'สร้างใหม่อัตโนมัติ',
                        'วันที่เรียกเก็บ': form.recall_date,
                        'สาขาต้นทาง': branches.find((b: any) => String(b.branch_id) === String(form.from_branch_id) || String(b.id) === String(form.from_branch_id))?.branch_name || '-',
                        'ผู้ทำรายการ (พนักงาน)': form.created_by || '-',
                        'พนักงานผู้ขอเรียกเก็บ': form.requested_by || '-',
                        'หมายเหตุ': form.remark || '-',
                        'จำนวนรถที่เรียกเก็บ': `${selectedIds.size} คัน`
                      })}
                      formData={form} 
                   />
                )}
              </div>
              </div>
            ) : (
              <div className="space-y-6 animate-fadeIn">
                <AuditLogTimeline logs={mockAuditLogs} />
              </div>
            )}
          </div>
        </div>
      </StepFormLayout>

      <LookupModal
        open={modals.staff}
        onClose={() => setModal('staff', false)}
        onSelect={(item: any) => {
          setForm(prev => ({ ...prev, requested_by: item.name }));
          setModal('staff', false);
        }}
        title="เลือกพนักงานผู้เรียกเก็บ"
        data={activeUsers}
        columns={[
          { label: 'รหัสพนักงาน', key: 'id' },
          { label: 'ชื่อ-นามสกุล', key: 'name' },
          { label: 'ตำแหน่ง', key: 'role' }
        ]}
      />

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
