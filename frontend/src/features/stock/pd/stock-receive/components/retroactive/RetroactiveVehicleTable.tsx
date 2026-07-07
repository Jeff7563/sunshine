import { useState } from 'react';
import DatePicker from '@/components/forms/DatePicker';
import { FormTable, Pagination } from '@/components';
import type { FormColumnDefinition } from '@/components';
import { FaCar } from 'react-icons/fa6';
import { BodyText } from '@/components/data-display/Typography';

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

  const columns: FormColumnDefinition<InvoiceVehicle>[] = [
    {
      header: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={(e) => onToggleSelectAll(e.target.checked)}
          className="w-5 h-5 rounded-lg accent-primary-500 cursor-pointer disabled:opacity-50"
          disabled={vehicles.every(v => v.isSold)}
        />
      ),
      headerClassName: 'bg-white',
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
      header: 'เลขตัวถัง',
      headerClassName: 'bg-white',
      render: (v) => <BodyText as="span" className="font-medium text-gray-800 tracking-tight">{v.chassis_no}</BodyText>
    },
    {
      header: 'รุ่นสินค้าย่อย',
      headerClassName: 'bg-white',
      render: (v) => (
        <div className="flex items-center gap-2">
          <BodyText as="span" className="font-medium text-gray-600">{v.model_name}</BodyText>
          {v.isSold && <BodyText as="span" className="px-2 py-0.5 rounded text-sm font-medium bg-gray-100 text-gray-500">ขายแล้ว</BodyText>}
        </div>
      )
    },
    {
      header: 'เลขที่ใบกำกับภาษี',
      headerClassName: 'bg-white',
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
      header: 'วันที่ใบกำกับ',
      headerClassName: 'bg-white',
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
      header: 'ผู้ออกใบกำกับ',
      headerClassName: 'bg-white',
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

  return (
    <div className="mt-8 transition-all group/container">
      <FormTable
        title={`รายการรถ (${vehicles.length} คัน)`}
        icon={FaCar}
        columns={columns}
        data={pagedVehicles}
        isWhiteHeader={true}
        headerRight={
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
        }
        footer={
          vehicles.length > 0 && (
            <Pagination
              currentPage={validCurrentPage}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[5, 10, 20, 30]}
            />
          )
        }
      />
    </div>
  );
};

export default RetroactiveVehicleTable;
