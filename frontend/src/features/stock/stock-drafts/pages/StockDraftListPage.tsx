import { useNavigate } from 'react-router-dom';
import { TbFileText, TbTrash } from 'react-icons/tb';
import PageHeader from '@/components/layout/PageHeader';
import { Button } from '@/components';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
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
  drafts: { id: string; draftName: string; savedAt: string }[];
  deleteDraft: (id: string) => void;
}

const StockDraftListPage = () => {
  const navigate = useNavigate();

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

  const rows = sources
    .flatMap((source) =>
      source.drafts.map((draft) => ({
        moduleLabel: source.moduleLabel,
        resumeRoute: source.resumeRoute,
        deleteDraft: source.deleteDraft,
        ...draft,
      })),
    )
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      <PageHeader icon={TbFileText} title="ฉบับร่าง — งานสต็อก" />

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
          ยังไม่มีฉบับร่างที่บันทึกไว้
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 divide-y divide-gray-100 bg-white">
          {rows.map((row) => (
            <div key={`${row.resumeRoute}-${row.id}`} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-gray-400">{row.moduleLabel}</div>
                <div className="truncate font-medium text-gray-800">{row.draftName}</div>
                <div className="text-xs text-gray-400">
                  บันทึกเมื่อ {new Date(row.savedAt).toLocaleString('th-TH')}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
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
                  onClick={() => row.deleteDraft(row.id)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StockDraftListPage;
