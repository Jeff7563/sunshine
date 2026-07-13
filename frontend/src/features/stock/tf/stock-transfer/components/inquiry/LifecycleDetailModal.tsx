import { TbHistory } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { Button, StatusBadge } from '@/components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { formatDateCE } from '@/regionAPI/shared/formatDate';
import ReceiveViewModal from '@/features/stock/pd/stock-receive/components/modals/ReceiveViewModal';
import RepairViewModal from '@/features/stock/st/stock-repair/components/modals/RepairViewModal';
import RecallViewModal from '@/features/stock/tf/stock-recall/components/modals/RecallViewModal';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import type { StockRepairItem } from '@/regionAPI/st/st_stock_repair/types';
import type { RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import type { StockCostItem } from '@/regionAPI/st/st_stock_cost/types';
import type { VehicleLifecycleEvent } from '@/regionAPI/st/st_vehicle_lifecycle/types';
import { getLifecycleEventStatusLabel as getStatusLabel } from '@/regionAPI/st/st_stock_transfer/utils/transferStatusLabels';
import { getBadgeStatus } from './lifecycleDetailStatus';
import { TransferDocumentViewModal } from './TransferDocumentViewModal';
import CostLifecycleViewModal from './CostLifecycleViewModal';

export { TransferDocumentViewModal } from './TransferDocumentViewModal';

interface LifecycleDetailModalProps {
  event: VehicleLifecycleEvent | null;
  open: boolean;
  onClose: () => void;
}

const GenericLifecycleDetailModal = ({
  event,
  open,
  onClose,
}: LifecycleDetailModalProps) => {
  if (!open || !event) return null;

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title={event.title}
      subtitle={event.documentNo || 'รายละเอียดเหตุการณ์'}
      icon={<TbHistory className="h-5 w-5" />}
      widthClass="max-w-[min(900px,95vw)]"
      compactChrome
      footer={
        <>
          <StatusBadge status={getBadgeStatus(event.status)} label={getStatusLabel(event.status)} />
          <div className="ml-auto flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              ปิด
            </Button>
          </div>
        </>
      }
    >
      <div className="space-y-4">
        {event.description && (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <BodyText as="p" className="text-sm text-slate-700">
              {event.description}
            </BodyText>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <BodyText as="p" className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              วันที่รายการ
            </BodyText>
            <BodyText as="p" className="mt-1 text-sm font-semibold text-slate-900">
              {event.date ? formatDateCE(event.date) : '-'}
            </BodyText>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <BodyText as="p" className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              ผู้ดำเนินการ
            </BodyText>
            <BodyText as="p" className="mt-1 text-sm font-semibold text-slate-900">
              {event.actor || '-'}
            </BodyText>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
          <SectionTitle as="h4" className="text-sm font-bold text-slate-900">
            ข้อมูลในเหตุการณ์
          </SectionTitle>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {event.details.map((detail) => (
              <div
                key={`${event.id}-${detail.label}`}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <BodyText as="p" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {detail.label}
                </BodyText>
                <BodyText as="p" className="mt-1 text-sm font-medium text-slate-800">
                  {detail.value}
                </BodyText>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DetailModalShell>
  );
};

export default function LifecycleDetailModal({
  event,
  open,
  onClose,
}: LifecycleDetailModalProps) {
  const detailRef = event?.detailRef;

  if (!open || !event) return null;

  if (detailRef?.type === 'receive' && detailRef.payload) {
    return (
      <ReceiveViewModal
        open={open}
        item={detailRef.payload as StockReceiveItem}
        onClose={onClose}
      />
    );
  }

  if (detailRef?.type === 'repair' && detailRef.payload) {
    return (
      <RepairViewModal
        open={open}
        item={detailRef.payload as StockRepairItem}
        onClose={onClose}
      />
    );
  }

  if (detailRef?.type === 'recall' && detailRef.payload) {
    return (
      <RecallViewModal
        open={open}
        item={detailRef.payload as RecallHistoryItem}
        onClose={onClose}
      />
    );
  }

  if (detailRef?.type === 'transfer' && detailRef.payload) {
    return (
      <TransferDocumentViewModal
        item={detailRef.payload as StockTransferItem}
        open={open}
        onClose={onClose}
      />
    );
  }

  if (detailRef?.type === 'cost' && detailRef.payload) {
    return (
      <CostLifecycleViewModal
        item={detailRef.payload as StockCostItem}
        event={event}
        open={open}
        onClose={onClose}
      />
    );
  }

  return <GenericLifecycleDetailModal event={event} open={open} onClose={onClose} />;
}
