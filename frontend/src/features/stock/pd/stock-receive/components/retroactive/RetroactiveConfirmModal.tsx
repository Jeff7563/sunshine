import { createPortal } from 'react-dom';
import { TbX, TbFileInvoice } from 'react-icons/tb';
import { DataGrid } from '@/components';
import { formatDateBuddhist as formatDate } from '@/utils/core/format';
import type { InvoiceVehicle } from './RetroactiveVehicleTable';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import type { StockTableColumnDef } from '@/features/stock/components/dashboard';

const CONFIRM_ALL_COLUMN_KEYS = ['index', 'chassis_no', 'invoice_no', 'invoice_date', 'invoice_issuer_name'];
const CONFIRM_DEFAULT_VISIBLE_KEYS = [...CONFIRM_ALL_COLUMN_KEYS];

interface RetroactiveConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  vehicles: InvoiceVehicle[];
  totalToSave: number;
}

const RetroactiveConfirmModal: React.FC<RetroactiveConfirmModalProps> = ({
  open,
  onClose,
  onConfirm,
  vehicles,
  totalToSave
}) => {
  const columnDefs: StockTableColumnDef<InvoiceVehicle>[] = [
    {
      key: 'index',
      header: 'ลำดับ',
      align: 'center',
      width: '64px',
      sortable: false,
      render: (_v, index) => <span className="text-gray-500 font-semibold">{(index ?? 0) + 1}</span>,
    },
    {
      key: 'chassis_no',
      header: 'เลขตัวถัง',
      render: (v) => (
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-800">{v.chassis_no}</span>
          {v.isSold && <BodyText as="span" className="px-2 py-0.5 rounded text-[10px] font-medium bg-gray-200 text-gray-600">ขายแล้ว</BodyText>}
        </div>
      ),
    },
    {
      key: 'invoice_no',
      header: 'เลขที่ใบกำกับ',
      render: (v) => <span className={`font-bold ${v.isSold ? 'text-gray-500' : 'text-primary-600'}`}>{v.invoice_no}</span>,
    },
    {
      key: 'invoice_date',
      header: 'วันที่ใบกำกับ',
      render: (v) => <span className="font-medium text-gray-700">{formatDate(v.invoice_date)}</span>,
    },
    {
      key: 'invoice_issuer_name',
      header: 'ผู้ออกใบกำกับ',
      render: (v) => (
        <span className="font-medium text-gray-700 truncate max-w-[200px] block" title={v.invoice_issuer_name}>
          {v.invoice_issuer_name}
        </span>
      ),
    },
  ];

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: CONFIRM_ALL_COLUMN_KEYS,
      defaultVisibleKeys: CONFIRM_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['index'],
      storageKey: 'stock.receive.retroactiveConfirm.columns',
    },
  );

  if (!open) return null;
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
              <TbFileInvoice size={24} />
            </div>
            <div>
              <SectionTitle as="h2" className="text-xl font-bold text-gray-800">ยืนยันการบันทึกข้อมูลใบกำกับภาษี</SectionTitle>
              <BodyText as="p" className="text-sm font-medium text-gray-500">กรุณาตรวจสอบความถูกต้องของข้อมูลก่อนยืนยัน (จำนวน {totalToSave} คัน)</BodyText>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StockColumnPicker {...columnPickerProps} />
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 transition-colors"
            >
              <TbX size={20} />
            </button>
          </div>
        </div>

        {/* Content (Scrollable) */}
        <div className="flex-1 overflow-auto p-6 bg-gray-50/50">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <DataGrid<InvoiceVehicle>
              columns={visibleColumns}
              data={vehicles}
              enableColumnReorder
              onColumnOrderChange={handleColumnOrderChange}
              rowClassName={(v) => (v.isSold ? 'bg-gray-50/50' : '')}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-white rounded-b-2xl shrink-0">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-100 transition-colors"
          >
            ยกเลิก
          </button>
          <button 
            onClick={onConfirm}
            className="px-8 py-2.5 rounded-xl font-bold text-sm bg-primary-500 hover:bg-primary-600 text-primary-text shadow-md shadow-primary-500/20 transition-all active:scale-95"
          >
            ยืนยันการบันทึก
          </button>
        </div>
      </div>
    </div>,
    document.getElementById('root') || document.body || document.createElement('div')
  );
};

export default RetroactiveConfirmModal;
