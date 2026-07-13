import type { RefObject } from 'react';
import { FaCheck } from 'react-icons/fa6';
import type { ColumnDefinition } from '@/components';
import { BodyText } from '@/components/data-display/Typography';
import type { StockTableColumnDef } from '@/features/stock/components/dashboard';
import type { StockTransferItem, TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';
import { TbShieldCheck, TbX, TbPrinter } from 'react-icons/tb';

export const ALL_COLUMN_KEYS = [
  'select',
  'approval_no',
  'transfer_no',
  'transfer_date',
  'receive_date',
  'from_location',
  'to_location',
  'vehicle_count',
  'transfer_staff_id',
  'details',
  'approval_action',
  'print',
];

export const DEFAULT_VISIBLE_KEYS = [
  'select',
  'approval_no',
  'transfer_no',
  'transfer_date',
  'from_location',
  'to_location',
  'vehicle_count',
  'transfer_staff_id',
  'details',
  'approval_action',
];

export const DETAIL_ALL_COLUMN_KEYS = [
  'row_number',
  'brand',
  'model_desc',
  'type_code',
  'engine_size',
  'chassis_no',
  'engine_no',
  'transfer_status',
];

export const getColumns = (
  branches: any[],
  warehouses: any[],
  selectedIds: Set<number>,
  selectAllRef: RefObject<HTMLInputElement>,
  allVisiblePendingSelected: boolean,
  visiblePendingCount: number,
  onToggleSelectAll: () => void,
  onToggleItem: (item: StockTransferItem) => void,
  onViewDetails: (item: StockTransferItem) => void,
  onApprove: (item: StockTransferItem) => void,
  onReject: (item: StockTransferItem) => void,
): StockTableColumnDef<StockTransferItem>[] => [
  {
    key: 'select',
    header: (
      <input
        ref={selectAllRef}
        type="checkbox"
        checked={allVisiblePendingSelected}
        disabled={visiblePendingCount === 0}
        onChange={(event) => {
          event.stopPropagation();
          onToggleSelectAll();
        }}
        onClick={(event) => event.stopPropagation()}
        className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 disabled:opacity-40"
        aria-label="เลือกทั้งหมด"
      />
    ),
    align: 'center',
    width: '52px',
    sortable: false,
    render: (item) => {
      if (item.status !== 'pending') {
        return <span className="text-slate-300">-</span>;
      }

      const isSelected = selectedIds.has(item.id);
      return (
        <div
          role="checkbox"
          aria-checked={isSelected}
          onClick={(event) => {
            event.stopPropagation();
            onToggleItem(item);
          }}
          className={`w-5 h-5 mx-auto rounded border flex items-center justify-center transition-all cursor-pointer ${
            isSelected
              ? 'bg-primary-500 border-primary-500 text-white shadow-sm'
              : 'border-zinc-300 bg-white hover:border-primary-400'
          }`}
        >
          {isSelected && <FaCheck size={8} />}
        </div>
      );
    },
  },
  {
    key: 'approval_no',
    header: 'เลขที่การอนุมัติ',
    render: (item) => (
      <BodyText as="span" className="font-medium text-slate-700 tracking-tight text-sm">
        {(item as { approval_no?: string }).approval_no || '-'}
      </BodyText>
    ),
  },
  {
    key: 'transfer_no',
    header: 'เลขที่ใบโอนย้าย',
    render: (item) => <BodyText as="span" className="font-medium text-primary-600 tracking-tight text-sm">{item.transfer_no}</BodyText>,
  },
  {
    key: 'transfer_date',
    header: 'วันที่โอนย้าย',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-500 tabular-nums">{item.transfer_date}</BodyText>,
  },
  {
    key: 'receive_date',
    header: 'วันที่รับโอนย้าย',
    align: 'center',
    render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-500 tabular-nums">{item.receive_date || '-'}</BodyText>,
  },
  {
    key: 'from_location',
    header: 'จากสาขา/คลัง',
    render: (item) => {
      const fromBranch = branches.find(b => b.branch_id === item.from_branch_id || b.id === item.from_branch_id);
      const fromWH = warehouses.find(w => w.id === item.from_warehouse_id);
      const fromBranchName = fromBranch?.branch_name || item.from_branch_name || '-';
      const fromWarehouseName = fromWH?.warehouse_name || item.from_warehouse_name || '-';
      return (
        <div className="flex flex-col">
          <BodyText as="div" className="text-sm font-medium text-gray-800">สาขา: <BodyText as="span" className="font-medium">{fromBranchName}</BodyText></BodyText>
          <BodyText as="div" className="text-xs font-medium text-gray-500 mt-1">คลัง: <BodyText as="span" className="font-medium">{fromWarehouseName}</BodyText></BodyText>
        </div>
      );
    },
  },
  {
    key: 'to_location',
    header: 'ไปสาขา/คลัง',
    render: (item) => {
      const toBranch = branches.find(b => b.branch_id === item.to_branch_id || b.id === item.to_branch_id);
      const toWH = warehouses.find(w => w.id === item.to_warehouse_id);
      const toBranchName = toBranch?.branch_name || item.to_branch_name || '-';
      const toWarehouseName = toWH?.warehouse_name || item.to_warehouse_name || '-';
      return (
        <div className="flex flex-col">
          <BodyText as="div" className="text-sm font-medium text-gray-800">สาขา: <BodyText as="span" className="font-medium">{toBranchName}</BodyText></BodyText>
          <BodyText as="div" className="text-xs font-medium text-gray-500 mt-1">คลัง: <BodyText as="span" className="font-medium">{toWarehouseName}</BodyText></BodyText>
        </div>
      );
    },
  },
  {
    key: 'vehicle_count',
    header: 'จำนวนรถ',
    align: 'center',
    render: (item) => <BodyText as="span" className="font-medium text-gray-950 text-sm bg-gray-50/50 px-3 py-1.5 rounded-lg">{item.vehicles?.length || 0} คัน</BodyText>,
  },
  {
    key: 'transfer_staff_id',
    header: 'รหัสพนักงานที่โอน',
    align: 'center',
    render: (item) => (
      <BodyText as="span" className="text-sm font-medium text-gray-700">
        {item.transfer_staff_id || (item as { sender_staff_id?: string }).sender_staff_id || '-'}
      </BodyText>
    ),
  },
  {
    key: 'details',
    header: 'รายละเอียด',
    sortable: false,
    align: 'center',
    render: (item) => (
      <button
        onClick={(e) => { e.stopPropagation(); onViewDetails(item); }}
        className="px-4 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200 text-xs font-medium"
      >
        ดูรายละเอียด
      </button>
    ),
  },
  {
    key: 'approval_action',
    header: 'ผลการอนุมัติ',
    sortable: false,
    align: 'center',
    render: (item) => (
      item.status === 'pending' ? (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onApprove(item);
            }}
            className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700 shadow-sm shadow-primary-200"
          >
            อนุมัติ
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReject(item);
            }}
            className="px-3 py-1.5 bg-white text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-50 shadow-sm shadow-red-100"
          >
            ปฏิเสธ
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2">
          <div className={`p-2.5 rounded-xl border shadow-sm transition-all ${item.status === 'cancelled' ? 'bg-red-50 border-red-100 text-red-500' : 'bg-primary-50 border-primary-100 text-primary-500'}`}>
            {item.status === 'cancelled' ? <TbX size={20} /> : <TbShieldCheck size={20} />}
          </div>
          <BodyText as="span" className={`text-xs font-medium uppercase tracking-widest ${item.status === 'cancelled' ? 'text-red-600' : 'text-primary-600'}`}>
            {item.status === 'cancelled' ? 'ปฏิเสธ' : 'อนุมัติแล้ว'}
          </BodyText>
        </div>
      )
    ),
  },
  {
    key: 'print',
    header: 'ปริ้น',
    sortable: false,
    align: 'center',
    render: (item) => (
      item.status === 'approved' ? (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); }}
          className="p-1.5 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors border border-purple-200"
          title="พิมพ์ใบโอน"
        >
          <TbPrinter size={18} />
        </button>
      ) : <span className="text-gray-300">-</span>
    ),
  },
];

export const getVehiclesColumns = (): ColumnDefinition<TransferVehicle>[] => [
  { key: 'row_number', header: 'ลำดับ', align: 'center', width: '50px', render: (_, i) => <BodyText className="text-xs font-medium text-slate-400">{i + 1}</BodyText> },
  { key: 'brand', header: 'ยี่ห้อ', render: (v) => <BodyText className="text-sm font-medium text-slate-800 uppercase tracking-tight leading-none">{v.brand}</BodyText> },
  {
    key: 'model_desc', header: 'รุ่นสินค้าย่อย',
    render: (v) => (
      <div className="flex flex-col">
        <BodyText className="text-sm font-medium text-slate-800 mb-0.5">{v.model_desc}</BodyText>
        <BodyText className="text-[11px] font-medium text-slate-500 uppercase tracking-widest">{v.color}</BodyText>
      </div>
    ),
  },
  { key: 'type_code', header: 'แบบ', render: (v) => <BodyText className="text-sm font-medium text-primary-600 uppercase tracking-widest">{(v as { type_code?: string }).type_code || '-'}</BodyText> },
  { key: 'engine_size', header: 'CC', align: 'center', render: (v) => <BodyText className="text-sm font-medium text-slate-500 tabular-nums">{v.engine_size ? `${v.engine_size} CC` : '-'}</BodyText> },
  { key: 'chassis_no', header: 'เลขตัวถัง', render: (v) => <BodyText className="text-sm font-medium text-slate-700 tracking-tight">{v.chassis_no}</BodyText> },
  { key: 'engine_no', header: 'เลขเครื่อง', render: (v) => <BodyText className="text-sm font-medium text-slate-500 tracking-tight">{v.engine_no || '-'}</BodyText> },
  {
    key: 'transfer_status',
    header: 'สถานะโอนย้าย',
    align: 'center',
    render: (v) => (
      (v.transfer_status === 'รอโอนย้าย' || v.transfer_status === 'Pending') ? (
        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-500 border border-slate-200 text-[10px] font-bold uppercase tracking-widest shadow-sm">รอโอนย้าย</span>
      ) : (
        <span className="px-2.5 py-1 rounded-md bg-primary-50 text-primary-600 border border-primary-100 text-[10px] font-bold uppercase tracking-widest shadow-sm">พร้อมขาย</span>
      )
    ),
  },
];
