import { useState } from 'react';
import DatePicker from '@/components/forms/DatePicker';
import { DataGrid, Pagination } from '@/components';
import { FaCar } from 'react-icons/fa6';
import { BodyText } from '@/components/data-display/Typography';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import type { StockTableColumnDef } from '@/features/stock/components/dashboard';

const RETROACTIVE_ALL_COLUMN_KEYS = ['select', 'chassis_no', 'model_name', 'invoice_no', 'invoice_date', 'invoice_issuer_name'];
const RETROACTIVE_DEFAULT_VISIBLE_KEYS = [...RETROACTIVE_ALL_COLUMN_KEYS];

export interface InvoiceVehicle {
  id: number;
  chassis_no: string;
  model_name: string;
  invoice_no: string;
  invoice_date: string;
  invoice_issuer_name: string;
  selected: boolean;
  isSold?: boolean;
  error?: string;
}

interface RetroactiveVehicleTableProps {
  vehicles: InvoiceVehicle[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: (checked: boolean) => void;
  onUpdateField: (id: number, field: keyof InvoiceVehicle, value: string) => void;
  onCheckDuplicate?: (id: number, invoiceNo: string) => void;
  allSelected: boolean;
  onApplyAll?: () => void;
  onApplySelected?: () => void;
  someSelected?: boolean;
  selectedCount?: number;
}

const RetroactiveVehicleTable = ({
  vehicles,
  onToggleSelect,
  onToggleSelectAll,
  onUpdateField,
  onCheckDuplicate,
  allSelected,
  onApplyAll: _onApplyAll,
  onApplySelected: _onApplySelected,
  someSelected: _someSelected,
  selectedCount: _selectedCount
}: RetroactiveVehicleTableProps) => {

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Pagination Logic
  const totalItems = vehicles.length;
  // If the user deletes rows, ensure currentPage is still valid
  const validCurrentPage = Math.min(currentPage, Math.max(1, Math.ceil(totalItems / pageSize)));
  const startIndex = (validCurrentPage - 1) * pageSize;
  const pagedVehicles = vehicles.slice(startIndex, startIndex + pageSize);

  const columnDefs: StockTableColumnDef<InvoiceVehicle>[] = [
    {
      key: 'select',
      sortable: false,
      header: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={(e) => onToggleSelectAll(e.target.checked)}
          className="w-5 h-5 rounded-lg accent-primary-500 cursor-pointer disabled:opacity-50"
          disabled={vehicles.every(v => v.isSold)}
        />
      ),
      width: '60px',
      align: 'center',
      render: (v) => (
        <input
          type="checkbox"
          checked={v.selected}
          onChange={() => onToggleSelect(v.id)}
          className="w-5 h-5 rounded-lg accent-primary-500 cursor-pointer disabled:opacity-50"
          disabled={v.isSold}
        />
      )
    },
    {
      key: 'chassis_no',
      header: 'เลขตัวถัง',
      render: (v) => <BodyText as="span" className="font-medium text-gray-800 tracking-tight">{v.chassis_no}</BodyText>
    },
    {
      key: 'model_name',
      header: 'รุ่นสินค้าย่อย',
      render: (v) => (
        <div className="flex items-center gap-2">
          <BodyText as="span" className="font-medium text-gray-600">{v.model_name}</BodyText>
          {v.isSold && <BodyText as="span" className="px-2 py-0.5 rounded text-sm font-medium bg-gray-100 text-gray-500">ขายแล้ว</BodyText>}
        </div>
      )
    },
    {
      key: 'invoice_no',
      header: 'เลขที่ใบกำกับภาษี',
      width: '200px',
      render: (v) => (
        <div className="py-1">
          <input
            value={v.invoice_no}
            onChange={(e) => onUpdateField(v.id, 'invoice_no', e.target.value)}
            onBlur={() => onCheckDuplicate?.(v.id, v.invoice_no)}
            className={`w-full px-4 py-2.5 rounded-xl border ${v.error ? 'border-rose-300 bg-red-50 focus:border-rose-500 focus:ring-rose-500/10' : 'border-gray-200 bg-white hover:border-primary-500 focus:border-primary-500 focus:ring-primary-500/10'} text-sm font-normal text-gray-800 outline-none transition-all shadow-sm disabled:bg-gray-50/50 disabled:text-gray-400 disabled:cursor-not-allowed`}
            placeholder="ระบุเลขที่..."
            disabled={v.isSold}
          />
          {v.error && <BodyText as="p" className="text-sm text-red-500 font-medium mt-1.5 tracking-widest uppercase">{v.error}</BodyText>}
        </div>
      )
    },
    {
      key: 'invoice_date',
      header: 'วันที่ใบกำกับ',
      width: '180px',
      render: (v) => (
        <div className="py-1">
          <DatePicker
            value={v.invoice_date}
            onChange={(val) => onUpdateField(v.id, 'invoice_date', val)}
            disabled={v.isSold}
          />
        </div>
      )
    },
    {
      key: 'invoice_issuer_name',
      header: 'ผู้ออกใบกำกับ',
      width: '250px',
      render: (v) => (
        <div className="py-1">
          <input
            value={v.invoice_issuer_name}
            onChange={(e) => onUpdateField(v.id, 'invoice_issuer_name', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-normal text-gray-800 outline-none bg-white transition-all hover:border-primary-500 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-sm disabled:bg-gray-50/50 disabled:text-gray-400 disabled:cursor-not-allowed"
            placeholder="ระบุชื่อผู้ออก..."
            disabled={v.isSold}
          />
        </div>
      )
    }
  ];

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: RETROACTIVE_ALL_COLUMN_KEYS,
      defaultVisibleKeys: RETROACTIVE_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['select'],
      storageKey: 'stock.receive.retroactive.columns',
    },
  );

  return (
    <div className="mt-8 transition-all group/container">
      <section className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-xl shadow-gray-200/40 transition-all flex flex-col">
        <div className="bg-white border-b border-gray-100 px-5 py-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border shadow-inner flex items-center justify-center bg-primary-50 border-primary-100 text-primary-500 w-9 h-9">
              <FaCar size={18} />
            </div>
            <BodyText as="h3" className="font-semibold tracking-tight text-[15px] text-gray-900">
              {`รายการรถ (${vehicles.length} คัน)`}
            </BodyText>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-4 text-sm font-semibold bg-white px-5 py-2.5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-baseline gap-2">
                 <BodyText as="span" className="text-gray-500 text-xs font-medium">ทั้งหมด</BodyText>
                 <BodyText as="span" className="text-gray-900 font-medium text-base">{vehicles.length} <BodyText as="span" className="text-xs font-normal text-gray-500">คัน</BodyText></BodyText>
              </div>
              <div className="w-[1px] h-5 bg-gray-200"></div>
              <div className="flex items-baseline gap-2">
                 <BodyText as="span" className="text-gray-500 text-xs font-medium">มีใบกำกับแล้ว</BodyText>
                 <BodyText as="span" className="text-primary-600 font-medium text-base">{vehicles.filter((v) => v.invoice_no && !v.isSold).length} <BodyText as="span" className="text-xs font-normal text-gray-500">คัน</BodyText></BodyText>
              </div>
              <div className="w-[1px] h-5 bg-gray-200"></div>
              <div className="flex items-baseline gap-2">
                 <BodyText as="span" className="text-gray-500 text-xs font-medium">ยังไม่มีข้อมูล</BodyText>
                 <BodyText as="span" className="text-red-500 font-medium text-base">{vehicles.filter((v) => !v.invoice_no && !v.isSold).length} <BodyText as="span" className="text-xs font-normal text-gray-500">คัน</BodyText></BodyText>
              </div>
              <div className="w-[1px] h-5 bg-gray-200"></div>
              <div className="flex items-baseline gap-2">
                 <BodyText as="span" className="text-gray-500 text-xs font-medium">ขายแล้ว</BodyText>
                 <BodyText as="span" className="text-gray-500 font-medium text-base">{vehicles.filter((v) => v.isSold).length} <BodyText as="span" className="text-xs font-normal text-gray-500">คัน</BodyText></BodyText>
              </div>
            </div>
            <StockColumnPicker {...columnPickerProps} />
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col relative">
          <DataGrid<InvoiceVehicle>
            columns={visibleColumns}
            data={pagedVehicles}
            enableColumnReorder
            onColumnOrderChange={handleColumnOrderChange}
          />
        </div>

        {vehicles.length > 0 && (
          <div className="border-t border-gray-100 bg-gray-50/40">
            <Pagination
              currentPage={validCurrentPage}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[5, 10, 20, 30]}
            />
          </div>
        )}
      </section>
    </div>
  );
};

export default RetroactiveVehicleTable;
