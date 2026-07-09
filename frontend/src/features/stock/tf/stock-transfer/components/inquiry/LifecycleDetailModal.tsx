import { useEffect, useMemo, useState } from 'react';
import {
  TbArrowsTransferDown,
  TbCreditCard,
  TbHistory,
} from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { Button, StatusBadge, DataGrid } from '@/components';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { VoidInformationBanner, RecordCreatorInfo } from '@/features/stock/components';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import { formatDateCE } from '@/regionAPI/shared/formatDate';
import ReceiveViewModal from '@/features/stock/pd/stock-receive/components/modals/ReceiveViewModal';
import CostInformationForm from '@/features/stock/pd/stock-cost/components/form/CostInformationForm';
import CostVehicleForm from '@/features/stock/pd/stock-cost/components/form/CostVehicleForm';
import { computeDueDate } from '@/features/stock/pd/stock-cost/lib/costFormDefaults';
import RepairViewModal from '@/features/stock/st/stock-repair/components/modals/RepairViewModal';
import RecallViewModal from '@/features/stock/tf/stock-recall/components/modals/RecallViewModal';
import ApprovalReviewHeader from '../form/ApprovalReviewHeader';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import type { StockCostFormData, StockCostItem, CostVehicleItem } from '@/regionAPI/st/st_stock_cost/types';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import type { StockRepairItem } from '@/regionAPI/st/st_stock_repair/types';
import type { RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';
import type { StockTransferItem } from '@/regionAPI/st/st_stock_transfer/types';
import type { VehicleLifecycleEvent, VehicleLifecycleEventStatus } from '../../lib/vehicleLifecycleTypes';

interface LifecycleDetailModalProps {
  event: VehicleLifecycleEvent | null;
  open: boolean;
  onClose: () => void;
}

const getStatusLabel = (status: VehicleLifecycleEventStatus) => {
  switch (status) {
    case 'completed':
      return 'เสร็จสิ้น';
    case 'pending':
      return 'รอดำเนินการ';
    case 'in_progress':
      return 'กำลังดำเนินการ';
    case 'rejected':
      return 'ปฏิเสธ';
    case 'cancelled':
      return 'ยกเลิก';
    default:
      return 'ข้อมูล';
  }
};

const getBadgeStatus = (status: VehicleLifecycleEventStatus) => {
  if (status === 'completed') return 'completed' as const;
  if (status === 'pending' || status === 'in_progress') return 'pending' as const;
  if (status === 'rejected' || status === 'cancelled') return 'cancelled' as const;
  return 'recorded' as const;
};

const mapTransferStatusToLifecycleStatus = (status?: StockTransferItem['status']): VehicleLifecycleEventStatus => {
  switch (status) {
    case 'completed':
    case 'approved':
    case 'received':
      return 'completed';
    case 'pending':
      return 'pending';
    case 'cancelled':
      return 'cancelled';
    default:
      return 'info';
  }
};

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
      widthClass="max-w-[900px]"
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

const CostLifecycleViewModal = ({
  item,
  event,
  open,
  onClose,
}: {
  item: StockCostItem;
  event: VehicleLifecycleEvent;
  open: boolean;
  onClose: () => void;
}) => {
  const [formData, setFormData] = useState<StockCostFormData>({
    cost_code: item.cost_code,
    receive_ref_no: item.receive_ref_no,
    record_date: item.record_date,
    branch_id: item.branch_id,
    supplier_id: item.supplier_id,
    creditor_name: item.creditor_name,
    receiver_id: item.receiver_id,
    delivery_no: item.delivery_no,
    delivery_date: item.delivery_date,
    payment_type: item.payment_type,
    credit_days: item.credit_days,
    due_date: item.due_date,
    tax_invoice_no: item.tax_invoice_no,
    tax_invoice_date: item.tax_invoice_date,
    tax_received_date: item.tax_received_date,
    vat_rate: item.vat_rate,
    status: item.status,
    note: item.note,
    amount_before_tax: item.amount_before_tax,
    vat_amount: item.vat_amount,
    total_amount_inc_tax: item.total_amount_inc_tax,
    created_by: item.created_by,
    created_date: item.created_date,
    cancel_reason: item.cancel_reason,
    cancelled_by: item.cancelled_by,
    cancelled_date: item.cancelled_date,
    invoice_issuer_name: item.invoice_issuer_name,
  });
  const [vehicleList, setVehicleList] = useState<CostVehicleItem[]>(item.vehicles ?? []);

  useEffect(() => {
    setFormData({
      cost_code: item.cost_code,
      receive_ref_no: item.receive_ref_no,
      record_date: item.record_date,
      branch_id: item.branch_id,
      supplier_id: item.supplier_id,
      creditor_name: item.creditor_name,
      receiver_id: item.receiver_id,
      delivery_no: item.delivery_no,
      delivery_date: item.delivery_date,
      payment_type: item.payment_type,
      credit_days: item.credit_days,
      due_date: item.due_date,
      tax_invoice_no: item.tax_invoice_no,
      tax_invoice_date: item.tax_invoice_date,
      tax_received_date: item.tax_received_date,
      vat_rate: item.vat_rate,
      status: item.status,
      note: item.note,
      amount_before_tax: item.amount_before_tax,
      vat_amount: item.vat_amount,
      total_amount_inc_tax: item.total_amount_inc_tax,
      created_by: item.created_by,
      created_date: item.created_date,
      cancel_reason: item.cancel_reason,
      cancelled_by: item.cancelled_by,
      cancelled_date: item.cancelled_date,
      invoice_issuer_name: item.invoice_issuer_name,
    });
    setVehicleList(item.vehicles ?? []);
  }, [item]);

  const branches = useMemo(
    () => [
      {
        id: item.branch_id,
        branch_code: '',
        branch_name: item.branch_name || '-',
      },
    ],
    [item.branch_id, item.branch_name],
  );
  const employees = useMemo(
    () => [
      {
        employee_code: item.receiver_id,
        display_name: item.receiver_id,
      },
    ],
    [item.receiver_id],
  );
  const creditors = useMemo(
    () => [
      {
        supplier_id: item.supplier_id,
        creditor_name: item.creditor_name,
      },
    ],
    [item.creditor_name, item.supplier_id],
  );

  if (!open) return null;

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="รายละเอียดบันทึกต้นทุนรถ"
      subtitle={`${item.cost_code} · ${getStatusLabel(event.status)}`}
      icon={<TbCreditCard className="h-5 w-5" />}
      widthClass="max-w-[min(1500px,96vw)]"
      compactOverlay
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
        {item.status === 'cancelled' && (
          <VoidInformationBanner
            reason={item.cancel_reason}
            cancelledBy={item.cancelled_by}
            recordDate={item.cancelled_date}
          />
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <CostInformationForm
            formData={formData}
            setFormData={setFormData}
            branches={branches}
            uiEmployees={employees}
            creditorOptions={creditors}
            openReceiveModal={() => undefined}
            setBranchModalOpen={() => undefined}
            setEmployeeModalOpen={() => undefined}
            setCreditorModalOpen={() => undefined}
            dueDate={computeDueDate(formData)}
            isReadOnly
          />
        </div>

        <CostVehicleForm
          vehicleList={vehicleList}
          setVehicleList={setVehicleList}
          vatRate={formData.vat_rate}
          handleVehicleCostChange={() => undefined}
          amountBeforeTaxValue={formData.amount_before_tax}
          vatAmountValue={formData.vat_amount}
          totalAmountIncTaxValue={formData.total_amount_inc_tax}
          isReadOnly
          embedded
        />

        <RecordCreatorInfo
          creatorName={item.created_by || '-'}
          createdDate={item.created_date ? formatDateCE(item.created_date) : '-'}
        />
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

