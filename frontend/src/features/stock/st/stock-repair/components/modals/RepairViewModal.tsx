import { useEffect, useState } from 'react';
import { TbPencil, TbTools } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { Button, StatusBadge } from '@/components';
import { VoidInformationBanner, RecordCreatorInfo } from '@/features/stock/components';
import RepairInfoForm from '../form/RepairInfoForm';
import RepairPartsTable from '../form/RepairPartsTable';
import type { StockRepairItem } from '@/regionAPI/st/st_stock_repair/types';
import type { RepairLineFormData } from '@/regionAPI/st/st_stock_repair/types';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

const statusLabel = (status: StockRepairItem['current_status']) => {
  if (status === 'pending') return 'รอดำเนินการ';
  if (status === 'completed') return 'บันทึกแล้ว';
  if (status === 'cancelled') return 'ยกเลิก';
  if (status === 'repairing') return 'กำลังซ่อม';
  return status;
};

const statusBadgeType = (status: StockRepairItem['current_status']) => {
  if (status === 'completed') return 'completed' as const;
  if (status === 'pending' || status === 'repairing') return 'pending' as const;
  return 'cancelled' as const;
};

interface RepairViewModalProps {
  open: boolean;
  item: StockRepairItem | null;
  onClose: () => void;
  onEdit?: (item: StockRepairItem) => void;
}

export default function RepairViewModal({ open, item, onClose, onEdit }: RepairViewModalProps) {
  const { items: branches = [] } = useSetupBranch();
  const [formData, setFormData] = useState<Omit<StockRepairItem, 'repair_items'> | null>(null);
  const [repairLines, setRepairLines] = useState<RepairLineFormData[]>([]);

  useEffect(() => {
    if (open && item) {
      const { repair_items, ...header } = item;
      setFormData(header);
      setRepairLines((repair_items || []).map((l) => ({ ...l })));
    }
    if (!open) {
      setFormData(null);
      setRepairLines([]);
    }
  }, [open, item]);

  if (!open || !item || !formData) return null;

  const canEdit = item.current_status === 'pending' && !!onEdit;
  const vehicleContext = {
    chassis_no: formData.chassis_no,
    engine_no: formData.engine_no,
    brand: formData.brand,
    model_desc: formData.model_desc,
    sub_model: formData.sub_model,
    color: formData.color,
    engine_size: formData.engine_size,
  };

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="รายละเอียดบันทึกต้นทุนค่าซ่อม"
      subtitle={`${item.job_no} · ${statusLabel(item.current_status)}`}
      icon={<TbTools className="w-5 h-5" />}
      widthClass="max-w-[min(1680px,95vw)]"
      compactOverlay
      footer={
        <>
          <StatusBadge status={statusBadgeType(item.current_status)} label={statusLabel(item.current_status)} />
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
      {item.current_status === 'cancelled' && (
        <div className="mb-4">
          <VoidInformationBanner
            reason={item.cancel_reason}
            cancelledBy={item.cancelled_by}
            recordDate={item.cancelled_date}
          />
        </div>
      )}

      <div className="flex flex-col gap-6 min-h-[380px]">
        <RepairInfoForm
          formData={formData}
          setFormData={setFormData}
          branches={branches}
          setChassisModalOpen={() => undefined}
          isReadOnly
        />
        <RepairPartsTable
          embedded
          repairLines={repairLines}
          setRepairLines={setRepairLines}
          vatRate={formData.vat_rate}
          isReadOnly
          jobNo={formData.job_no}
          showVehicleColumns
          vehicleContext={vehicleContext}
          hideAddButton
        />
      </div>

      <RecordCreatorInfo
        creatorName={formData.created_by || '-'}
        createdDate={formatMetaDate(formData.created_date)}
      />
    </DetailModalShell>
  );
}
