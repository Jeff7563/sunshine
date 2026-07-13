import { StatusBadge } from '@/components';
import { BodyText } from '@/components/data-display/Typography';
import { formatDate } from '@/utils/core/format';
import type { TransferReceivingVehicle } from '@/regionAPI/st/st_stock_transfer/types';

export type TransferReceivingVehicleRow = TransferReceivingVehicle & {
  transfer_no: string;
  transfer_date: string;
  from_branch_name?: string;
  from_warehouse_name?: string;
  to_branch_name?: string;
  to_warehouse_name?: string;
};

const agingBadge = (days: number) => {
  if (days > 180) return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-gray-50 text-gray-400 border border-gray-200 uppercase tracking-widest leading-none">DEAD STOCK ({days} วัน)</BodyText>;
  if (days > 90) return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-primary-50 text-primary-600 border border-primary-200 uppercase tracking-widest leading-none">{days} วัน</BodyText>;
  return <BodyText as="span" className="px-3 py-1 rounded-full text-[10px] font-medium bg-gray-50 text-gray-500 border border-gray-100 uppercase tracking-widest leading-none">{days} วัน</BodyText>;
};

export const transferReceivingColumnDefs = [
  {
    key: 'transfer_no',
    header: 'เลขที่ใบโอนย้าย',
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm font-medium text-primary-600 whitespace-nowrap">
        {row.transfer_no || '-'}
      </BodyText>
    ),
  },
  {
    key: 'transfer_date',
    header: 'วันที่โอนย้าย',
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm text-gray-950 tabular-nums whitespace-nowrap">
        {formatDate(row.transfer_date)}
      </BodyText>
    ),
  },
  {
    key: 'chassis_no',
    header: 'เลขตัวถัง',
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm font-medium text-slate-800 uppercase whitespace-nowrap">
        {row.chassis_no || '-'}
      </BodyText>
    ),
  },
  {
    key: 'brand',
    header: 'ยี่ห้อ',
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
        {row.brand || '-'}
      </BodyText>
    ),
  },
  {
    key: 'model_desc',
    header: 'รุ่นสินค้าย่อย',
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
        {row.model_desc || row.model_name || '-'}
      </BodyText>
    ),
  },
  {
    key: 'color',
    header: 'สีรถ',
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
        {row.color || '-'}
      </BodyText>
    ),
  },
  {
    key: 'condition',
    header: 'สภาพรถ',
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm text-gray-700 whitespace-nowrap">
        {row.condition || '-'}
      </BodyText>
    ),
  },
  {
    key: 'from_route',
    header: 'ต้นทาง',
    render: (row: TransferReceivingVehicleRow) => (
      <div className="flex flex-col">
        <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
          {row.from_branch_name || '-'}
        </BodyText>
        <BodyText as="span" className="text-xs text-slate-500 whitespace-nowrap">
          {row.from_warehouse_name || '-'}
        </BodyText>
      </div>
    ),
  },
  {
    key: 'to_route',
    header: 'ปลายทาง',
    render: (row: TransferReceivingVehicleRow) => (
      <div className="flex flex-col">
        <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
          {row.to_branch_name || '-'}
        </BodyText>
        <BodyText as="span" className="text-xs text-slate-500 whitespace-nowrap">
          {row.to_warehouse_name || '-'}
        </BodyText>
      </div>
    ),
  },
  {
    key: 'transfer_status',
    header: 'สถานะ',
    render: (row: TransferReceivingVehicleRow) => (
      <StatusBadge
        status={row.transfer_status === 'Pending' || row.transfer_status === 'รอโอนย้าย' ? 'pending' : 'completed'}
        label={row.transfer_status === 'Pending' || row.transfer_status === 'รอโอนย้าย' ? 'รอโอนย้าย' : 'พร้อมขาย'}
      />
    ),
  },
  {
    key: 'engine_size',
    header: 'CC',
    align: 'center' as const,
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm font-medium text-slate-500 tabular-nums">
        {row.engine_size ? `${row.engine_size} CC` : '-'}
      </BodyText>
    ),
  },
  {
    key: 'engine_no',
    header: 'เลขเครื่อง',
    render: (row: TransferReceivingVehicleRow) => (
      <BodyText as="span" className="text-sm text-gray-950 whitespace-nowrap">
        {row.engine_no || '-'}
      </BodyText>
    ),
  },
  {
    key: 'aging_days',
    header: 'จำนวนวันที่อยู่ในสต๊อค',
    align: 'center' as const,
    render: (row: TransferReceivingVehicleRow) => agingBadge(row.aging_days || 0),
  },
];
