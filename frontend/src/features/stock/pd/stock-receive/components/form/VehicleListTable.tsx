import { useState, useEffect } from 'react';
import { FaTrash, FaPencil, FaAngleLeft, FaAngleRight, FaCar } from 'react-icons/fa6';
import type { ReceiveVehicleItem } from '@/regionAPI/st/st_stock_receive/types';
import { BodyText } from '@/components/data-display/Typography';
import { DashboardMainTable, type ColumnDefinition } from '@/components';
import InlineCreateSelect from '@/components/forms/InlineCreateSelect';
import { ColumnVisibilitySelector } from '@/components/data-display/ColumnVisibilitySelector';

type Props = {
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  onEditVehicle: (vehicle: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
  isReadOnly?: boolean;
  defaultCondition?: string;
  isModal?: boolean;
};

const getConditionClass = (condition: string | undefined, defaultCondition: string) => {
  const cond = condition || defaultCondition;
  if (cond === 'รถใหม่') return 'bg-primary-50 text-primary-600 border border-primary-100';
  if (cond === 'รถมือสอง') return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
  return 'bg-gray-50 text-gray-400 border border-gray-200';
};

const getStatusClass = (status: string | undefined) => {
  if (status === 'พร้อมขาย') return 'bg-primary-50 text-primary-600 border-primary-100';
  if (status === 'จองแล้ว') return 'bg-amber-50 text-amber-600 border-amber-100';
  return 'bg-gray-50 text-gray-500 border-gray-100';
};

const VehicleListTable = ({
  vehicleList = [],
  editingVehicleId,
  onEditVehicle,
  onDeleteVehicle,
  isReadOnly = false,
  defaultCondition = 'รถใหม่',
  isModal = false
}: Props) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const defaultVisibleColumns = {
    index: true, brand: true, model: true, color: true, chassis_no: true, engine_no: true, engine_size: true,
    invoice: true, tax_invoice: true, invoice_date: true, invoice_issuer: true, year: true, location: true, mileage: true, condition: true, status: true, aging_days: true, receive_condition: true, current_status: true, price: true, actions: true
  };

  const [rememberPreference, setRememberPreference] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('stock:receive:rememberPreference');
        return saved ? JSON.parse(saved) : true;
      } catch {
        return true;
      }
    }
    return true;
  });

  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const remember = window.localStorage.getItem('stock:receive:rememberPreference');
        const shouldRemember = remember ? JSON.parse(remember) : true;
        if (shouldRemember) {
          const saved = window.localStorage.getItem('stock:receive:visibleColumns');
          if (saved) {
            return { ...defaultVisibleColumns, ...JSON.parse(saved) };
          }
        }
      } catch (e) {
        console.error('Error loading visibleColumns from localStorage', e);
      }
    }
    return defaultVisibleColumns;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaxInvoice, setSelectedTaxInvoice] = useState('');
  
  const [columnOrder, setColumnOrder] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const remember = window.localStorage.getItem('stock:receive:rememberPreference');
        const shouldRemember = remember ? JSON.parse(remember) : true;
        if (shouldRemember) {
          const saved = window.localStorage.getItem('stock:receive:columnOrder');
          if (saved) {
            return JSON.parse(saved);
          }
        }
      } catch (e) {
        console.error('Error loading columnOrder from localStorage', e);
      }
    }
    return [];
  });

  // Handle rememberPreference side effects
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('stock:receive:rememberPreference', JSON.stringify(rememberPreference));
        if (!rememberPreference) {
          window.localStorage.removeItem('stock:receive:visibleColumns');
          window.localStorage.removeItem('stock:receive:columnOrder');
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [rememberPreference]);

  // Persist visibleColumns changes
  useEffect(() => {
    if (rememberPreference && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('stock:receive:visibleColumns', JSON.stringify(visibleColumns));
      } catch (e) {
        console.error('Error saving visibleColumns to localStorage', e);
      }
    }
  }, [visibleColumns, rememberPreference]);

  // Persist columnOrder changes
  useEffect(() => {
    if (rememberPreference && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('stock:receive:columnOrder', JSON.stringify(columnOrder));
      } catch (e) {
        console.error('Error saving columnOrder to localStorage', e);
      }
    }
  }, [columnOrder, rememberPreference]);

  // Extract unique tax invoice numbers
  const uniqueTaxInvoices = Array.from(
    new Set(vehicleList.map(v => v.tax_invoice_no).filter(Boolean))
  ) as string[];

  const taxInvoiceOptions = [
    { value: '', label: 'ทั้งหมด (ทุกใบกำกับภาษี)' },
    ...uniqueTaxInvoices.map((inv) => ({
      value: inv,
      label: `ใบกำกับภาษี: ${inv}`,
    })),
  ];

  const filteredVehicles = vehicleList.filter(v => {
    // 1. Filter by Tax Invoice Dropdown
    const inv = v.tax_invoice_no;
    if (selectedTaxInvoice && inv !== selectedTaxInvoice) return false;

    // 2. Filter by Search Query
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      v.chassis_no?.toLowerCase().includes(q) ||
      v.engine_no?.toLowerCase().includes(q) ||
      v.tax_invoice_no?.toLowerCase().includes(q) ||
      v.invoice_no?.toLowerCase().includes(q) ||
      v.model_desc?.toLowerCase().includes(q) ||
      v.brand?.toLowerCase().includes(q)
    );
  });

  // Reset to page 1 if list length significantly changes or becomes shorter than current range
  useEffect(() => {
    const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [filteredVehicles.length, currentPage]);

  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredVehicles.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => setCurrentPage(p => Math.max(1, p - 1));
  const handleNextPage = () => setCurrentPage(p => Math.min(totalPages, p + 1));

  const allColumns: ColumnDefinition<ReceiveVehicleItem>[] = [
    {
      id: 'index',
      header: 'อันดับ',
      className: 'text-center w-12',
      accessor: (_item, index) => <span className="text-xs text-slate-400 font-semibold">{startIndex + index + 1}</span>,
    },
    {
      id: 'brand',
      header: 'ยี่ห้อ',
      accessor: (item) => <BodyText as="span" className="font-medium text-slate-900 text-xs">{item.brand}</BodyText>,
    },
    {
      id: 'model',
      header: 'รุ่นสินค้าย่อย',
      accessor: (item) => <BodyText as="span" className="text-[11px] font-medium text-slate-600 leading-tight">{item.model_desc} {item.sub_model}</BodyText>,
    },
    {
      id: 'color',
      header: 'สีรถ',
      className: 'text-center',
      accessor: (item) => <BodyText as="span" className="text-slate-600 text-[11px] font-medium">{item.color}</BodyText>,
    },
    {
      id: 'chassis_no',
      header: 'เลขถัง',
      accessor: (item) => <BodyText as="span" className="font-medium text-blue-600 text-[11px] tracking-tight">{item.chassis_no}</BodyText>,
    },
    {
      id: 'engine_no',
      header: 'เลขเครื่อง',
      accessor: (item) => <BodyText as="span" className="text-[11px] font-medium text-slate-500">{item.engine_no}</BodyText>,
    },
    {
      id: 'engine_size',
      header: 'CC',
      className: 'text-center',
      accessor: (item) => <BodyText as="span" className="font-medium text-slate-600 text-[11px]">{item.engine_size ? `${item.engine_size}` : '-'}</BodyText>,
    },
    {
      id: 'invoice',
      header: 'เลขที่ใบกำกับภาษี',
      accessor: (item) => (
        <BodyText as="span" className="px-2 py-1 bg-amber-50 text-amber-700 rounded-md text-[11px] font-medium border border-amber-200">
          {item.invoice_no || '-'}
        </BodyText>
      ),
    },
    {
      id: 'tax_invoice',
      header: 'เลขที่ใบกำกับภาษี',
      accessor: (item) => (
        <BodyText as="span" className="px-2 py-1 bg-slate-50 text-slate-600 rounded-md text-[11px] font-medium border border-slate-200">
          {item.tax_invoice_no || '-'}
        </BodyText>
      ),
    },
    {
      id: 'invoice_date',
      header: 'วันที่ใบกำกับ',
      accessor: (item) => (
        <BodyText as="span" className="text-[11px] font-medium text-slate-500 italic">
          {(() => {
            const dateStr = item.tax_invoice_date || item.invoice_date;
            if (!dateStr) return 'วว/ดด/ปปปป';
            const onlyDate = typeof dateStr === 'string' ? (dateStr.split('T')[0] || '') : '';
            const parts = onlyDate.split('-');
            if (parts.length === 3) {
              const y = Number.parseInt(parts[0] || '0', 10);
              const m = Number.parseInt(parts[1] || '0', 10);
              const d = Number.parseInt(parts[2] || '0', 10);
              return `${d}/${m}/${y + 543}`;
            }
            try { return new Date(dateStr).toLocaleDateString('th-TH'); } catch { return String(dateStr); }
          })()}
        </BodyText>
      ),
    },
    {
      id: 'invoice_issuer',
      header: 'ผู้ออกใบกำกับ',
      accessor: (item) => <BodyText as="span" className="text-[11px] font-medium text-slate-600">{item.invoice_issuer_name || '-'}</BodyText>,
    },
    {
      id: 'year',
      header: 'ปีผลิต',
      className: 'text-center',
      accessor: (item) => <BodyText as="span" className="text-[11px] font-medium text-indigo-600">{item.manufacture_year || '-'}</BodyText>,
    },
    {
      id: 'location',
      header: 'สถานที่เก็บ',
      className: 'text-center',
      accessor: (item) => <BodyText as="span" className="px-2 py-0.5 bg-slate-100 text-[11px] font-medium text-slate-600 rounded-md border border-slate-200">{item.location || '-'}</BodyText>,
    },
    {
      id: 'mileage',
      header: 'เลขไมล์',
      className: 'text-center',
      accessor: (item) => <BodyText as="span" className="text-[11px] font-medium text-slate-500 tabular-nums">{item.mileage?.toLocaleString() || 0} กม.</BodyText>,
    },
    {
      id: 'condition',
      header: 'สภาพรถ',
      className: 'text-center',
      accessor: (item) => (
        <BodyText as="span" className={`px-2 py-1 rounded-md text-[10px] font-medium uppercase tracking-widest ${getConditionClass(item.condition, defaultCondition)}`}>
          {item.condition || defaultCondition}
        </BodyText>
      ),
    },
    {
      id: 'status',
      header: 'สถานะ',
      className: 'text-center',
      accessor: (item) => (
        <BodyText as="span" className={`px-2 py-1 rounded-full text-[10px] font-medium border uppercase tracking-widest ${getStatusClass(item.stock_status)}`}>
          {item.stock_status || 'พร้อมขาย'}
        </BodyText>
      ),
    },
    {
      id: 'aging_days',
      header: 'อายุสต็อก',
      className: 'text-center',
      accessor: (item) => <BodyText as="span" className="text-[11px] font-medium text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md">{item.aging_days || 0} วัน</BodyText>,
    },
    {
      id: 'receive_condition',
      header: 'เกรด (In)',
      className: 'text-center',
      accessor: (item) => (
        <div className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200 text-[11px] font-semibold justify-center min-w-[50px]">
          <BodyText as="span" className="text-slate-600">{item.receive_condition || '-'}</BodyText>
        </div>
      ),
    },
    {
      id: 'current_status',
      header: 'เกรด (Out)',
      className: 'text-center',
      accessor: (item) => (
        <div className="flex items-center gap-1 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200 text-[11px] font-semibold justify-center min-w-[50px]">
          <BodyText as="span" className="text-indigo-600">{item.current_status || '-'}</BodyText>
        </div>
      ),
    },
    {
      id: 'price',
      header: 'ราคาขาย',
      className: 'text-right font-semibold text-primary-600 text-xs tabular-nums tracking-tight',
      accessor: (item) => ((item.sale_price_vat ?? 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 }),
    },
  ];

  if (!isReadOnly) {
    allColumns.push({
      id: 'actions',
      header: 'จัดการ',
      className: 'text-center w-16',
      accessor: (item) => (
        <div className="flex justify-center gap-1.5">
          <button onClick={(e) => { e.stopPropagation(); onEditVehicle(item); }} className="w-6 h-6 flex items-center justify-center rounded-md text-indigo-500 hover:text-indigo-700 hover:bg-indigo-100 transition-all " title="แก้ไข"><FaPencil size={11} /></button>
          <button onClick={(e) => { e.stopPropagation(); onDeleteVehicle(item.id); }} className="w-6 h-6 flex items-center justify-center rounded-md text-rose-500 hover:text-rose-700 hover:bg-rose-100 transition-all " title="ลบ"><FaTrash size={11} /></button>
        </div>
      ),
    });
  }

  const columns = allColumns.filter(col => visibleColumns[col.id!]);

  // Sort columns according to columnOrder if populated
  const orderedColumns = [...columns].sort((a, b) => {
    const aId = a.id as string;
    const bId = b.id as string;
    const aIndex = columnOrder.indexOf(aId);
    const bIndex = columnOrder.indexOf(bId);
    if (aIndex === -1 && bIndex === -1) return 0;
    if (aIndex === -1) return 1;
    if (bIndex === -1) return -1;
    return aIndex - bIndex;
  });

  return (
    <div className={`flex flex-col gap-4 mt-6 ${isModal ? 'flex-1 min-h-0' : ''}`}>
      <div className="flex justify-between items-center relative gap-3 shrink-0">
        <div className="flex items-center gap-3 flex-1 max-w-2xl">
          {uniqueTaxInvoices.length > 0 && (
            <div className="min-w-[220px]">
              <InlineCreateSelect
                options={taxInvoiceOptions}
                value={selectedTaxInvoice}
                onChange={(val) => {
                  setSelectedTaxInvoice(val || '');
                  setCurrentPage(1);
                }}
                noCreate={true}
                placeholder="ค้นหาใบกำกับภาษี..."
                triggerClassName="!h-[38px] !py-0 !text-sm border border-slate-200 rounded-lg shadow-sm font-medium text-slate-700 bg-white focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500"
              />
            </div>
          )}
          <input
            type="text"
            placeholder="ค้นหา เลขถัง, เลขเครื่อง, ใบแจ้งหนี้, ใบกำกับภาษี, รุ่น..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all placeholder:text-slate-400 shadow-sm h-[38px]"
          />
        </div>
        <div>
          <ColumnVisibilitySelector
            columns={allColumns.map(col => ({ key: col.id as string, header: col.header }))}
            visibleKeys={allColumns.filter(col => visibleColumns[col.id!]).map(col => col.id as string)}
            onChange={(keys) => {
              const nextVisible: Record<string, boolean> = {};
              allColumns.forEach(col => {
                if (col.id) {
                  nextVisible[col.id] = keys.includes(col.id as string);
                }
              });
              setVisibleColumns(nextVisible);
            }}
            layout="triple"
            buttonClassName="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm h-[38px]"
            rememberOptions={{
              enabled: rememberPreference,
              onChange: (next) => setRememberPreference(next),
              label: 'จำค่า',
            }}
          />
        </div>
      </div>

      <DashboardMainTable
        title={isModal ? '' : `รายการรับรถรวม (${filteredVehicles.length} รายการ)`}
        icon={isModal ? (undefined as any) : FaCar}
        isWhiteHeader={true}
        columns={orderedColumns}
        data={currentItems}
        emptyMessage="ยังไม่มีข้อมูลรถในรายการ"
        rowClassName={(item: ReceiveVehicleItem) => editingVehicleId === item.id ? 'bg-amber-50/50' : ''}
        containerClassName={isModal ? 'bg-transparent flex-1 flex flex-col min-h-0' : 'bg-white rounded-xl border border-slate-200 shadow-sm'}
        enableColumnReorder={true}
        onColumnOrderChange={(newOrder) => setColumnOrder(newOrder)}
      />

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between rounded-b-xl border border-x-slate-200 -mt-5">
          <div className="text-sm text-gray-500 font-semibold">
            แสดง {startIndex + 1} ถึง {Math.min(startIndex + itemsPerPage, filteredVehicles.length)} จากทั้งหมด {filteredVehicles.length} รายการ
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <FaAngleLeft size={14} />
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                // Show only current, first, last and 1 near current
                if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)) {
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-sm font-semibold transition-all ${
                        currentPage === pageNum
                          ? 'bg-primary-500 text-white'
                          : 'bg-white border border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-600'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
                if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                  return <BodyText as="span" key={pageNum} className="text-gray-400">...</BodyText>;
                }
                return null;
              })}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <FaAngleRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleListTable;
