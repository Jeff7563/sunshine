import { useMemo } from 'react';
import { TbArrowBackUp, TbPencil } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { Button, StatusBadge } from '@/components';
import { RecordCreatorInfo, VoidInformationBanner } from '@/features/stock/components';
import RecallFormHeader from '../form/RecallFormHeader';
import RecallStockTable from '../form/RecallStockTable';
import type { RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { formatDateCE } from '@/features/stock/utils/formatDate';
import { canEditRecallItem, recallStatusBadgeType, recallStatusLabel } from '../../lib/recallHistoryUtils';

interface RecallViewModalProps {
  open: boolean;
  item: RecallHistoryItem | null;
  onClose: () => void;
  onEdit?: (item: RecallHistoryItem) => void;
}

export default function RecallViewModal({ open, item, onClose, onEdit }: RecallViewModalProps) {
  const { items: branches = [] } = useSetupBranch();

  const vehicles = useMemo(() => item?.vehicles ?? [], [item]);
  const selectedSet = useMemo(
    () => new Set(vehicles.map((v) => v.id)),
    [vehicles],
  );

  if (!open || !item) return null;

  const formData = {
    recall_no: item.recall_no,
    recall_date: item.recall_date,
    from_branch_id: String(item.from_branch_id ?? ''),
    created_by: item.created_by,
    requested_by: item.created_by,
    remark: item.remark ?? '',
    status: item.status,
    cancelled_by: item.cancelled_by,
    cancelled_date: item.cancelled_date,
  };

  const badgeStatus = recallStatusBadgeType(item.status);

  const canEdit = canEditRecallItem(item.status) && !!onEdit;

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="รายละเอียดใบเรียกเก็บรถ"
      subtitle={`${item.recall_no} · ${recallStatusLabel(item.status)}`}
      icon={<TbArrowBackUp className="w-5 h-5" />}
      widthClass="max-w-[min(1400px,95vw)]"
      compactOverlay
      footer={
        <>
          <StatusBadge status={badgeStatus} label={recallStatusLabel(item.status)} />
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors"
            >
              ปิด
            </button>
            {canEdit && (
              <Button
                variant="primary"
                icon={TbPencil}
                onClick={() => {
                  onEdit!(item);
                  onClose();
                }}
              >
                แก้ไขรายการ
              </Button>
            )}
          </div>
        </>
      }
    >
      <div className="space-y-6">
        {item.status === 'cancelled' && (
          <VoidInformationBanner
            reason={item.remark}
            cancelledBy={item.cancelled_by || '-'}
            recordDate={item.cancelled_date}
          />
        )}

        <RecallFormHeader
          form={formData}
          setForm={() => {}}
          branches={branches}
          selectedIdsSize={vehicles.length}
          isReadOnly
          onOpenBranchModal={() => {}}
        />

        {item.processed_date && (
          <p className="text-sm text-zinc-600">
            วันที่ดำเนินการ:{' '}
            <span className="font-semibold text-zinc-900">{formatDateCE(item.processed_date)}</span>
          </p>
        )}

        <RecallStockTable
          vehicles={vehicles}
          filteredVehicles={vehicles}
          paginatedVehicles={vehicles}
          selectedIds={selectedSet}
          setSelectedIds={() => {}}
          selectionSummary={null}
          vehicleSearch=""
          setVehicleSearch={() => {}}
          agingSort="none"
          setAgingSort={() => {}}
          dateSort="none"
          setDateSort={() => {}}
          vehiclePage={1}
          setVehiclePage={() => {}}
          vehiclePageSize={vehicles.length || 10}
          setVehiclePageSize={() => {}}
          onConfirmSelection={() => {}}
          isReadOnly
        />

        <RecordCreatorInfo creatorName={item.created_by} createdDate={formatDateCE(item.recall_date)} />
      </div>
    </DetailModalShell>
  );
}
