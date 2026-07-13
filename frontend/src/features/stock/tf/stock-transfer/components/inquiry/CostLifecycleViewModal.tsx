import { useEffect, useMemo, useState } from 'react';
import { TbCreditCard } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { Button, StatusBadge } from '@/components';
import { VoidInformationBanner, RecordCreatorInfo } from '@/features/stock/components';
import { formatDateCE } from '@/regionAPI/shared/formatDate';
import CostInformationForm from '@/features/stock/pd/stock-cost/components/form/CostInformationForm';
import CostVehicleForm from '@/features/stock/pd/stock-cost/components/form/CostVehicleForm';
import { computeDueDate } from '@/regionAPI/st/st_stock_cost/utils/costFormDefaults';
import type { StockCostFormData, StockCostItem, CostVehicleItem } from '@/regionAPI/st/st_stock_cost/types';
import type { VehicleLifecycleEvent } from '@/regionAPI/st/st_vehicle_lifecycle/types';
import { getLifecycleEventStatusLabel as getStatusLabel } from '@/regionAPI/st/st_stock_transfer/utils/transferStatusLabels';
import { getBadgeStatus } from './lifecycleDetailStatus';

interface CostLifecycleViewModalProps {
  item: StockCostItem;
  event: VehicleLifecycleEvent;
  open: boolean;
  onClose: () => void;
}

const CostLifecycleViewModal = ({
  item,
  event,
  open,
  onClose,
}: CostLifecycleViewModalProps) => {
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

export default CostLifecycleViewModal;
