import { TbArrowsTransferDown } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { Button, StatusBadge, DataGrid } from '@/components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { RecordCreatorInfo } from '@/features/stock/components';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { formatDateCE } from '@/regionAPI/shared/formatDate';
import ApprovalReviewHeader from '../form/ApprovalReviewHeader';
import { useOgBranch } from '@/regionAPI/og/og_branch/queries';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/queries';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import { getLifecycleEventStatusLabel as getStatusLabel } from '@/regionAPI/st/st_stock_transfer/utils/transferStatusLabels';
import { getBadgeStatus, mapTransferStatusToLifecycleStatus } from './lifecycleDetailStatus';

type TransferDocumentVehicle = StockTransferItem['vehicles'][number];

const TRANSFER_DOC_ALL_COLUMN_KEYS = ['chassis_no', 'vehicle_detail', 'color_engine', 'approval_status'];
const TRANSFER_DOC_DEFAULT_VISIBLE_KEYS = [...TRANSFER_DOC_ALL_COLUMN_KEYS];

interface TransferDocumentViewModalProps {
  item: StockTransferItem;
  open: boolean;
  onClose: () => void;
}

export const TransferDocumentViewModal = ({
  item,
  open,
  onClose,
}: TransferDocumentViewModalProps) => {
  const { data: branches = [] } = useOgBranch();
  const { data: warehouses = [] } = useStWarehouses();
  const lifecycleStatus = mapTransferStatusToLifecycleStatus(item.status);

  const columnDefs = [
    {
      key: 'chassis_no',
      header: 'เลขตัวถัง',
      render: (vehicle: TransferDocumentVehicle) => (
        <span className="font-mono text-xs font-semibold text-slate-800">{vehicle.chassis_no}</span>
      ),
    },
    {
      key: 'vehicle_detail',
      header: 'รายละเอียดรถ',
      render: (vehicle: TransferDocumentVehicle) => (
        <div>
          <BodyText as="p" className="text-sm font-semibold text-slate-900">
            {vehicle.brand} {vehicle.model_desc || vehicle.model_name}
          </BodyText>
          <BodyText as="p" className="text-xs text-slate-500">
            {vehicle.model || '-'}
          </BodyText>
        </div>
      ),
    },
    {
      key: 'color_engine',
      header: 'สี / เครื่องยนต์',
      render: (vehicle: TransferDocumentVehicle) => (
        <span className="text-slate-600">{vehicle.color || '-'} / {vehicle.engine_no || '-'}</span>
      ),
    },
    {
      key: 'approval_status',
      header: 'สถานะอนุมัติ',
      render: (vehicle: TransferDocumentVehicle) => (
        <span className="text-slate-600">{vehicle.approved_status || vehicle.transfer_status || '-'}</span>
      ),
    },
  ];

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: TRANSFER_DOC_ALL_COLUMN_KEYS,
      defaultVisibleKeys: TRANSFER_DOC_DEFAULT_VISIBLE_KEYS,
      storageKey: 'stock.transfer.lifecycleDocView.columns',
    },
  );

  if (!open) return null;

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="รายละเอียดใบโอนย้าย"
      subtitle={`${item.transfer_no} · ${getStatusLabel(lifecycleStatus)}`}
      icon={<TbArrowsTransferDown className="h-5 w-5" />}
      widthClass="max-w-[min(1320px,96vw)]"
      compactOverlay
      compactChrome
      footer={
        <>
          <StatusBadge status={getBadgeStatus(lifecycleStatus)} label={getStatusLabel(lifecycleStatus)} />
          <div className="ml-auto flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              ปิด
            </Button>
          </div>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <ApprovalReviewHeader formData={item} branches={branches} warehouses={warehouses} />
        </div>

        {item.remark && (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <BodyText as="p" className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              หมายเหตุ
            </BodyText>
            <BodyText as="p" className="mt-1 text-sm text-slate-700">
              {item.remark}
            </BodyText>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-4 py-3 flex items-center justify-between gap-2">
            <SectionTitle as="h4" className="text-sm font-bold text-slate-900">
              รายการรถในใบโอนย้าย ({item.vehicles.length})
            </SectionTitle>
            <StockColumnPicker {...columnPickerProps} />
          </div>
          <div className="overflow-x-auto">
            <DataGrid<TransferDocumentVehicle>
              columns={visibleColumns}
              data={item.vehicles}
              enableColumnReorder
              onColumnOrderChange={handleColumnOrderChange}
            />
          </div>
        </div>

        <RecordCreatorInfo
          creatorName={item.created_by || '-'}
          createdDate={item.created_date ? formatDateCE(item.created_date) : '-'}
        />
      </div>
    </DetailModalShell>
  );
};
