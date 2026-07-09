import { useMemo, useState, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { TbBuildingWarehouse, TbList, TbPencil } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { LineTabs } from '@/components/navigation/LineTabs';
import { Button, StatusBadge } from '@/components';
import { VoidInformationBanner, RecordCreatorInfo } from '@/features/stock/components';
import ReceiveTabContent from '../form/ReceiveTabContent';
import VehicleListTable from '../form/VehicleListTable';
import { mapStockReceiveItemToFormData } from '../../lib/receiveFormDefaults';
import type { StockReceiveItem, StockReceiveFormData } from '@/regionAPI/st/st_stock_receive/types';
import { useOgBranch } from '@/regionAPI/og/og_branch/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductTypeVehicle } from '@/regionAPI/pd/pd_product_type_vehicle/hook';
import { usePdVehicleSource } from '@/regionAPI/pd/pd_product_vehicle_source/hook';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { BodyText } from '@/components/data-display/Typography';

type ViewTab = 'receive' | 'vehicles';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const statusLabel = (status: StockReceiveItem['status']) => {
  if (status === 'pending') return 'รอดำเนินการ';
  if (status === 'received') return 'รับเข้าสต็อกแล้ว';
  if (status === 'cancelled') return 'ยกเลิก';
  return status;
};

const statusBadgeType = (status: StockReceiveItem['status']) => {
  if (status === 'received') return 'completed' as const;
  if (status === 'pending') return 'pending' as const;
  return 'cancelled' as const;
};

interface ReceiveViewModalProps {
  open: boolean;
  item: StockReceiveItem | null;
  onClose: () => void;
  onEdit?: (item: StockReceiveItem) => void;
}

export default function ReceiveViewModal({ open, item, onClose, onEdit }: ReceiveViewModalProps) {
  const [activeTab, setActiveTab] = useState<ViewTab>('receive');
  const [formData, setFormData] = useState<StockReceiveFormData | null>(null);

  const { data: branches = [] } = useOgBranch();
  const { data: warehouses = [] } = useStWarehouses();
  const { data: productTypes = [] } = usePdProductTypeVehicle();
  const { data: vehicleSources = [] } = usePdVehicleSource();
  const { account } = useAuth();

  useEffect(() => {
    if (open && item) {
      setFormData(mapStockReceiveItemToFormData(item));
      setActiveTab('receive');
    }
    if (!open) {
      setFormData(null);
    }
  }, [open, item]);

  const vehicleList = item?.vehicles ?? [];

  const productTypeOptions = useMemo(
    () =>
      productTypes
        .filter((pt) => pt.is_active)
        .map((pt) => ({
          value: pt.code || '',
          label: pt.code ? `${pt.code} - ${pt.name}` : pt.name,
        })),
    [productTypes],
  );

  const vehicleSourceOptions = useMemo(
    () =>
      vehicleSources
        .filter((s) => s.is_active)
        .map((s) => ({
          value: s.code,
          label: s.code ? `${s.code} - ${s.name}` : s.name,
        })),
    [vehicleSources],
  );

  const activeBranches = useMemo(
    () =>
      branches
        .map((b) => ({
          id: b.og_branch_id,
          branch_code: b.og_branch_code,
          branch_name: b.og_branch_name,
          is_active: (b as { is_active?: boolean }).is_active ?? true,
        }))
        .filter((b) => b.is_active !== false),
    [branches],
  );

  const activeWarehouses = useMemo(
    () =>
      warehouses
        .map((w) => ({
          id: w.st_warehouses_id,
          warehouse_code: w.warehouse_code,
          warehouse_name: w.warehouse_name,
          branch_id: branches.find((b) => b.og_branch_code === w.branch_code)?.og_branch_id ?? 0,
          is_active: w.is_active,
        }))
        .filter((w) => w.is_active && (!formData?.branch_id || w.branch_id === formData.branch_id)),
    [warehouses, branches, formData?.branch_id],
  );

  const userBranchLabel =
    account?.branch_code && account?.branch_name
      ? `[${account.branch_code}] ${account.branch_name}`
      : account?.branch_name || '';

  const noopSetFormData = (() => undefined) as Dispatch<SetStateAction<StockReceiveFormData>>;

  if (!open || !item || !formData) return null;

  const canEdit = item.status === 'pending' && !!onEdit;

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="รายละเอียดใบรับรถเข้าสต็อก"
      subtitle={`${item.receive_id} · ${vehicleList.length} คัน · ${statusLabel(item.status)}`}
      icon={<TbBuildingWarehouse className="w-5 h-5" />}
      widthClass="max-w-[min(1200px,96vw)]"
      footer={
        <>
          <StatusBadge status={statusBadgeType(item.status)} label={statusLabel(item.status)} />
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
      {item.status === 'cancelled' && (
        <div className="mb-4">
          <VoidInformationBanner
            reason={item.cancel_reason}
            cancelledBy={item.cancelled_by}
            recordDate={item.cancelled_date}
          />
        </div>
      )}

      <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden flex flex-col min-w-0">
        <div className="px-4 sm:px-5 bg-white border-b border-zinc-100 flex flex-wrap items-center justify-between gap-3">
          <LineTabs
            tabs={[
              { id: 'receive', label: 'ข้อมูลบิลรับสินค้า' },
              { id: 'vehicles', label: 'รายการรถ', badge: vehicleList.length || undefined },
            ]}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as ViewTab)}
            className="!z-10 !static !border-none !px-0 !pt-0"
          />
          <div className="flex items-center gap-2 py-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-600">
              <TbList size={14} />
              รายการรับรถ ({vehicleList.length})
            </span>
            <BodyText
              as="span"
              className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 whitespace-nowrap"
            >
              {item.receive_id}
            </BodyText>
          </div>
        </div>

        <div className="p-4 min-h-[380px] bg-white">
          {activeTab === 'receive' ? (
            <ReceiveTabContent
              formData={formData}
              setFormData={noopSetFormData}
              activeBranches={activeBranches}
              activeWarehouses={activeWarehouses}
              creditorOptions={[]}
              productGroupOptions={productTypeOptions}
              vehicleSourceOptions={vehicleSourceOptions}
              isBranchLocked
              canEditReceiveDate={false}
              isWarehouseLocked
              userBranchLabel={userBranchLabel}
              onOpenBranchModal={() => undefined}
              onOpenCreditorModal={() => undefined}
              onOpenInvoiceIssuerModal={() => undefined}
              onOpenWarehouseModal={() => undefined}
              errors={{}}
              onClearError={() => undefined}
              isReadOnly
              onOpenNewCreditor={() => undefined}
            />
          ) : (
            <VehicleListTable
              vehicleList={vehicleList}
              editingVehicleId={null}
              onEditVehicle={() => undefined}
              onDeleteVehicle={() => undefined}
              isReadOnly
              defaultCondition={formData.condition}
              isModal
            />
          )}
        </div>
      </div>

      <RecordCreatorInfo
        creatorName={formData.created_by || '-'}
        createdDate={formatMetaDate(formData.created_date) || '-'}
      />
    </DetailModalShell>
  );
}
