import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbFileText, TbTrash, TbFiles, TbClockHour4, TbCategory } from 'react-icons/tb';
import { Button } from '@/components';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { StockFilterPanel, StockColumnPicker, StockHistoryTable, useStockTableColumns } from '@/features/stock/components/dashboard';
import type { StockTableColumnDef } from '@/regionAPI/hooks';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { useLocalStorageState, useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import {
  useDraftStorage,
  formatDraftOwnerName,
  DRAFT_STATUS_PENDING,
  DRAFT_STATUS_CANCELLED,
} from '@/regionAPI/shared/useDraftStorage';
import ConfirmSubmitModal from '@/components/modals/ConfirmSubmitModal';
import { useAuth } from '@/regionAPI/auth/useAuth';
import {
  STOCK_COST_DRAFT_STORAGE_KEY,
  type StockCostDraftPayload,
} from '@/features/stock/pd/stock-cost/components/containers/CostFormContainer';
import {
  STOCK_RECALL_DRAFT_STORAGE_KEY,
  type StockRecallDraftPayload,
} from '@/features/stock/tf/stock-recall/components/containers/RecallFormContainer';
import {
  RETROACTIVE_TAX_INVOICE_DRAFT_STORAGE_KEY,
  type RetroactiveTaxInvoiceDraftPayload,
} from '@/features/stock/pd/stock-receive/components/containers/RetroactiveTaxInvoiceContainer';
import {
  VEHICLE_EDIT_DETAIL_DRAFT_STORAGE_KEY,
  type VehicleEditDetailDraftPayload,
} from '@/features/stock/pd/stock-extras/components/containers/VehicleEditDetailContainer';
import {
  VEHICLE_EDIT_CHASSIS_DRAFT_STORAGE_KEY,
  type VehicleEditChassisDraftPayload,
} from '@/features/stock/pd/stock-extras/components/containers/VehicleEditChassisContainer';
import {
  STOCK_RECEIVE_DRAFT_STORAGE_KEY,
  type StockReceiveDraftPayload,
} from '@/features/stock/pd/stock-receive/components/containers/ReceiveFormContainer';
import {
  STOCK_REPAIR_DRAFT_STORAGE_KEY,
  type StockRepairDraftPayload,
} from '@/features/stock/st/stock-repair/pages/StockRepairPage';
import {
  BRANCH_TRANSFER_DRAFT_STORAGE_KEY,
  type BranchTransferDraftPayload,
} from '@/features/stock/tf/stock-transfer/components/containers/BranchTransferFormContainer';
import {
  TRANSFER_RECEIVING_DRAFT_STORAGE_KEY,
  type TransferReceivingDraftPayload,
} from '@/features/stock/tf/stock-transfer/components/containers/TransferReceivingFormContainer';
import {
  VEHICLE_SHIFT_DRAFT_STORAGE_KEY,
  type VehicleShiftDraftPayload,
} from '@/features/stock/tf/stock-transfer/components/containers/VehicleShiftFormContainer';
import {
  WAREHOUSE_TRANSFER_DRAFT_STORAGE_KEY,
  type WarehouseTransferDraftPayload,
} from '@/features/stock/tf/stock-transfer/components/containers/WarehouseTransferFormContainer';

interface DraftModuleSource {
  moduleLabel: string;
  resumeRoute: string;
  drafts: { id: string; draftName: string; savedAt: string; ownerName?: string; status?: string }[];
  deleteDraft: (id: string) => void;
}

interface DraftRow {
  id: string;
  draftName: string;
  savedAt: string;
  ownerName?: string;
  status?: string;
  moduleLabel: string;
  resumeRoute: string;
  deleteDraft: (id: string) => void;
}

const MODULE_BADGE_COLORS = [
  'bg-primary-50 text-primary-600 border-primary-100',
  'bg-blue-50 text-blue-600 border-blue-100',
  'bg-emerald-50 text-emerald-600 border-emerald-100',
  'bg-amber-50 text-amber-600 border-amber-100',
  'bg-violet-50 text-violet-600 border-violet-100',
  'bg-rose-50 text-rose-600 border-rose-100',
  'bg-cyan-50 text-cyan-600 border-cyan-100',
  'bg-lime-50 text-lime-600 border-lime-100',
  'bg-orange-50 text-orange-600 border-orange-100',
  'bg-indigo-50 text-indigo-600 border-indigo-100',
  'bg-teal-50 text-teal-600 border-teal-100',
];

const ALL_COLUMN_KEYS = ['savedAt', 'moduleLabel', 'draftName', 'ownerName', 'status', 'tools'];
const DEFAULT_VISIBLE_KEYS = ['savedAt', 'moduleLabel', 'draftName', 'ownerName', 'status', 'tools'];

const StockDraftListPage = () => {
  const navigate = useNavigate();
  const { account } = useAuth();
  const currentUserName = formatDraftOwnerName(account);
  const [deleteTarget, setDeleteTarget] = useState<DraftRow | null>(null);

  const stockCost = useDraftStorage<StockCostDraftPayload>(STOCK_COST_DRAFT_STORAGE_KEY);
  const stockRecall = useDraftStorage<StockRecallDraftPayload>(STOCK_RECALL_DRAFT_STORAGE_KEY);
  const retroactiveTaxInvoice = useDraftStorage<RetroactiveTaxInvoiceDraftPayload>(RETROACTIVE_TAX_INVOICE_DRAFT_STORAGE_KEY);
  const vehicleEditDetail = useDraftStorage<VehicleEditDetailDraftPayload>(VEHICLE_EDIT_DETAIL_DRAFT_STORAGE_KEY);
  const vehicleEditChassis = useDraftStorage<VehicleEditChassisDraftPayload>(VEHICLE_EDIT_CHASSIS_DRAFT_STORAGE_KEY);
  const stockReceive = useDraftStorage<StockReceiveDraftPayload>(STOCK_RECEIVE_DRAFT_STORAGE_KEY);
  const stockRepair = useDraftStorage<StockRepairDraftPayload>(STOCK_REPAIR_DRAFT_STORAGE_KEY);
  const branchTransfer = useDraftStorage<BranchTransferDraftPayload>(BRANCH_TRANSFER_DRAFT_STORAGE_KEY);
  const transferReceiving = useDraftStorage<TransferReceivingDraftPayload>(TRANSFER_RECEIVING_DRAFT_STORAGE_KEY);
  const vehicleShift = useDraftStorage<VehicleShiftDraftPayload>(VEHICLE_SHIFT_DRAFT_STORAGE_KEY);
  const warehouseTransfer = useDraftStorage<WarehouseTransferDraftPayload>(WAREHOUSE_TRANSFER_DRAFT_STORAGE_KEY);

  const sources: DraftModuleSource[] = [
    {
      moduleLabel: 'บันทึกต้นทุนสินค้ารับรถ',
      resumeRoute: '/stock/cost',
      drafts: stockCost.drafts,
      deleteDraft: stockCost.deleteDraft,
    },
    {
      moduleLabel: 'เรียกเก็บรถเข้าสำนักงานใหญ่',
      resumeRoute: '/stock/recall',
      drafts: stockRecall.drafts,
      deleteDraft: stockRecall.deleteDraft,
    },
    {
      moduleLabel: 'ใบกำกับภาษีย้อนหลัง',
      resumeRoute: '/stock/receive/tax-invoice',
      drafts: retroactiveTaxInvoice.drafts,
      deleteDraft: retroactiveTaxInvoice.deleteDraft,
    },
    {
      moduleLabel: 'แก้ไขรายละเอียดรถ',
      resumeRoute: '/stock/vehicle-edit/detail',
      drafts: vehicleEditDetail.drafts,
      deleteDraft: vehicleEditDetail.deleteDraft,
    },
    {
      moduleLabel: 'แก้ไขเลขตัวถัง',
      resumeRoute: '/stock/vehicle-edit/chassis',
      drafts: vehicleEditChassis.drafts,
      deleteDraft: vehicleEditChassis.deleteDraft,
    },
    {
      moduleLabel: 'บันทึกรับรถเข้าสต็อก',
      resumeRoute: '/stock/receive',
      drafts: stockReceive.drafts,
      deleteDraft: stockReceive.deleteDraft,
    },
    {
      moduleLabel: 'บันทึกต้นทุนซ่อมรถ',
      resumeRoute: '/stock/repair',
      drafts: stockRepair.drafts,
      deleteDraft: stockRepair.deleteDraft,
    },
    {
      moduleLabel: 'โอนย้ายรถออกจากสาขา',
      resumeRoute: '/stock/transfer',
      drafts: branchTransfer.drafts,
      deleteDraft: branchTransfer.deleteDraft,
    },
    {
      moduleLabel: 'รับเข้าจากการโอนย้ายระหว่างสาขา',
      resumeRoute: '/stock/transfer/receiving',
      drafts: transferReceiving.drafts,
      deleteDraft: transferReceiving.deleteDraft,
    },
    {
      moduleLabel: 'การโยกรถ',
      resumeRoute: '/stock/vehicle-shift',
      drafts: vehicleShift.drafts,
      deleteDraft: vehicleShift.deleteDraft,
    },
    {
      moduleLabel: 'โอนย้ายสินค้าระหว่างคลัง',
      resumeRoute: '/stock/transfer/warehouse',
      drafts: warehouseTransfer.drafts,
      deleteDraft: warehouseTransfer.deleteDraft,
    },
  ];

  const moduleBadgeColor = (moduleLabel: string) => {
    const idx = sources.findIndex((s) => s.moduleLabel === moduleLabel);
    return MODULE_BADGE_COLORS[idx % MODULE_BADGE_COLORS.length];
  };

  const allRows: DraftRow[] = sources
    .flatMap((source) =>
      source.drafts
        .filter((draft) => draft.status !== DRAFT_STATUS_CANCELLED)
        .map((draft) => ({
          moduleLabel: source.moduleLabel,
          resumeRoute: source.resumeRoute,
          deleteDraft: source.deleteDraft,
          ...draft,
        })),
    )
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  const rememberPreferences = useRememberPreference('stock.drafts.remember');

  const [searchTerm, setSearchTerm] = useLocalStorageState('stock.drafts.searchTerm', '', {
    enabled: rememberPreferences.enabled,
  });
  const [moduleFilters, setModuleFilters] = useLocalStorageState<string[]>('stock.drafts.moduleFilters', [], {
    enabled: rememberPreferences.enabled,
  });
  const [ownerScope, setOwnerScope] = useLocalStorageState<'mine' | 'all'>('stock.drafts.ownerScope', 'mine', {
    enabled: rememberPreferences.enabled,
  });

  const moduleOptions = useMemo(
    () => sources.filter((s) => s.drafts.length > 0).map((s) => s.moduleLabel),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allRows],
  );

  const filteredRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return allRows.filter((row) => {
      const matchesSearch =
        !term ||
        row.draftName.toLowerCase().includes(term) ||
        row.moduleLabel.toLowerCase().includes(term) ||
        (row.ownerName || '').toLowerCase().includes(term);
      const matchesModule = moduleFilters.length === 0 || moduleFilters.includes(row.moduleLabel);
      const matchesOwner = ownerScope === 'all' || row.ownerName === currentUserName;
      return matchesSearch && matchesModule && matchesOwner;
    });
  }, [allRows, searchTerm, moduleFilters, ownerScope, currentUserName]);

  const stats = useMemo(() => {
    if (allRows.length === 0) {
      return { total: 0, topModule: '-', topModuleCount: 0, oldest: null as string | null };
    }
    const countByModule = new Map<string, number>();
    allRows.forEach((row) => {
      countByModule.set(row.moduleLabel, (countByModule.get(row.moduleLabel) || 0) + 1);
    });
    const [topModule, topModuleCount] = Array.from(countByModule.entries()).sort((a, b) => b[1] - a[1])[0]!;
    const oldest = allRows.reduce((min, row) => (row.savedAt < min ? row.savedAt : min), allRows[0]!.savedAt);
    return { total: allRows.length, topModule, topModuleCount, oldest };
  }, [allRows]);

  const columnDefs: StockTableColumnDef<DraftRow>[] = [
    {
      key: 'savedAt',
      header: 'วันที่บันทึกร่าง',
      align: 'center',
      render: (row) => (
        <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">
          {new Date(row.savedAt).toLocaleString('th-TH')}
        </BodyText>
      ),
    },
    {
      key: 'moduleLabel',
      header: 'ประเภทฟอร์ม',
      align: 'center',
      render: (row) => (
        <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-bold border whitespace-nowrap ${moduleBadgeColor(row.moduleLabel)}`}>
          {row.moduleLabel}
        </span>
      ),
    },
    {
      key: 'draftName',
      header: 'สรุปข้อมูล',
      align: 'center',
      render: (row) => (
        <BodyText as="span" className="text-sm font-medium text-gray-800">
          {row.draftName}
        </BodyText>
      ),
    },
    {
      key: 'ownerName',
      header: 'ผู้บันทึก',
      align: 'center',
      render: (row) => (
        <BodyText as="span" className="text-sm text-gray-600 whitespace-nowrap">
          {row.ownerName || '-'}
        </BodyText>
      ),
    },
    {
      key: 'status',
      header: 'สถานะ',
      align: 'center',
      render: (row) => (
        <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-bold border whitespace-nowrap bg-amber-50 text-amber-600 border-amber-100">
          {row.status || DRAFT_STATUS_PENDING}
        </span>
      ),
    },
    {
      key: 'tools',
      header: 'การกระทำ',
      align: 'center',
      render: (row) => (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="dark"
            onClick={() => navigate(`${row.resumeRoute}?draftId=${encodeURIComponent(row.id)}`)}
          >
            ทำต่อ
          </Button>
          <Button
            variant="danger"
            icon={TbTrash}
            title="ลบฉบับร่าง"
            aria-label="ลบฉบับร่าง"
            onClick={() => setDeleteTarget(row)}
          />
        </div>
      ),
    },
  ];

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(columnDefs, {
    allKeys: ALL_COLUMN_KEYS,
    defaultVisibleKeys: DEFAULT_VISIBLE_KEYS,
    pinnedKeys: ['tools'],
    storageKey: 'stock.drafts.columns',
    persistenceEnabled: rememberPreferences.enabled,
  });

  return (
    <div className="space-y-4 p-6 md:p-8 relative min-h-0 bg-white">
      <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="shrink-0 min-w-0">
          <SectionTitle as="h1" className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <TbFileText className="text-primary-500" />
            ฉบับร่าง — งานสต็อก
          </SectionTitle>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            {filteredRows.length.toLocaleString('th-TH')} รายการ
          </BodyText>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
          <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setOwnerScope('mine')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                ownerScope === 'mine'
                  ? 'bg-white text-primary-600 shadow-sm border border-slate-100'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              ของฉัน
            </button>
            <button
              type="button"
              onClick={() => setOwnerScope('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                ownerScope === 'all'
                  ? 'bg-white text-primary-600 shadow-sm border border-slate-100'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              ทั้งหมด
            </button>
          </div>
          <StockFilterPanel
            variant="inline"
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="ค้นหาชื่อร่าง, ประเภทฟอร์ม, เจ้าของ..."
            dateFrom=""
            dateTo=""
            onDateFromChange={() => undefined}
            onDateToChange={() => undefined}
            showDateInToolbar={false}
            showDateInDropdown={false}
            onReset={() => {
              setSearchTerm('');
              setModuleFilters([]);
              setOwnerScope('mine');
            }}
            checkboxSections={[
              {
                key: 'modules',
                label: 'ประเภทฟอร์ม',
                options: moduleOptions,
                selected: moduleFilters,
                onChange: setModuleFilters,
                alwaysShow: true,
              },
            ]}
            rememberOptions={{
              enabled: rememberPreferences.enabled,
              onChange: rememberPreferences.setEnabled,
              label: 'จำค่าตัวกรอง/คอลัมน์',
            }}
            extraActions={
              <StockColumnPicker
                {...columnPickerProps}
                rememberOptions={{
                  enabled: rememberPreferences.enabled,
                  onChange: rememberPreferences.setEnabled,
                  label: 'จำค่าคอลัมน์ของหน้านี้',
                }}
              />
            }
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          icon={<TbFiles size={20} />}
          title="ฉบับร่างทั้งหมด"
          value={`${stats.total} รายการ`}
          trend="บันทึกในเครื่องนี้"
          trendUp
        />
        <MetricCard
          icon={<TbCategory size={20} />}
          title="ประเภทที่พบบ่อยสุด"
          value={stats.topModule}
          trend={stats.total > 0 ? `${stats.topModuleCount} รายการ` : 'ยังไม่มีข้อมูล'}
          trendUp
        />
        <MetricCard
          icon={<TbClockHour4 size={20} />}
          title="ค้างงานสุด"
          value={stats.oldest ? new Date(stats.oldest).toLocaleDateString('th-TH') : '-'}
          trend="ยังไม่ถูกกลับมาทำต่อ"
          trendUp={false}
        />
      </div>

      <StockHistoryTable
        title="รายการฉบับร่าง"
        subtitle={`${filteredRows.length} รายการ`}
        icon={TbFileText}
        data={filteredRows}
        visibleColumns={visibleColumns}
        onColumnOrderChange={handleColumnOrderChange}
        emptyMessage={
          <div className="py-16 text-center text-gray-500">ยังไม่มีฉบับร่างที่บันทึกไว้</div>
        }
      />

      {deleteTarget && (
        <ConfirmSubmitModal
          isOpen
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => {
            deleteTarget.deleteDraft(deleteTarget.id);
            setDeleteTarget(null);
          }}
          data={{
            ประเภทฟอร์ม: deleteTarget.moduleLabel,
            สรุปข้อมูล: deleteTarget.draftName,
            วันที่บันทึกร่าง: new Date(deleteTarget.savedAt).toLocaleString('th-TH'),
            ผู้บันทึก: deleteTarget.ownerName || '-',
          }}
          title="ยืนยันการลบฉบับร่าง"
          description="กรุณาตรวจสอบข้อมูลก่อนยืนยันลบ — ลบแล้วรายการนี้จะหายไปจากลิสต์และกู้คืนไม่ได้"
          confirmLabel="ยืนยันการลบ"
          confirmIcon={TbTrash}
          danger
        />
      )}
    </div>
  );
};

export default StockDraftListPage;
