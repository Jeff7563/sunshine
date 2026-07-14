import { SectionTitle } from '@/components';
import React, { useCallback, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { TbX, TbEye } from 'react-icons/tb';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import DatePicker from "@/components/forms/DatePicker";
import Button from "@/components/forms/Button";
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';

interface PaymentItemRow {
  id: number;
  chassisNo: string;
  productCode: string;
  salePrice: number;
  productValue: number;
  vat: number;
  salePriceIncVat: number;
  vatRate: number;
  remark: string;
  creditNote: string;
}

const PAYMENT_TABLE_ALL_COLUMN_KEYS = [
  'select',
  'chassisNo',
  'productCode',
  'salePrice',
  'productValue',
  'vat',
  'salePriceIncVat',
  'vatRate',
  'remark',
  'creditNote',
];

const PAYMENT_TABLE_DEFAULT_VISIBLE_KEYS = [...PAYMENT_TABLE_ALL_COLUMN_KEYS];

const gridInputCls = "w-full bg-transparent border-0 outline-none focus:ring-2 focus:ring-gray-300 rounded px-2 py-1.5 transition-shadow text-sm";
const gridReadOnlyCls = "w-full bg-transparent px-2 py-1.5 text-sm";

const DetailRow = ({ label, value }: { label: string, value: React.ReactNode }) => (
  <div className="flex flex-col">
    <span className="text-xs font-bold text-gray-500 mb-1">{label}</span>
    <div className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-900">
      {value}
    </div>
  </div>
);

const AssetDetailsModal = ({ open, onClose, data }: any) => {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <SectionTitle as="h3" className="text-lg font-bold text-gray-900">รายละเอียดทรัพย์สิน</SectionTitle>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-xl transition-colors">
            <TbX size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <DetailRow label="เลขตัวถัง" value={data?.chassisNo || '-'} />
            <DetailRow label="เลขเครื่องยนต์" value={data?.engineNo || '-'} />
            
            <DetailRow label="ยี่ห้อ" value={data?.brand || '-'} />
            <DetailRow label="รุ่น" value={data?.model || '-'} />
            
            <DetailRow label="แบบ" value={data?.type || '-'} />
            <DetailRow label="สี" value={data?.color || '-'} />
            
            <DetailRow label="ขนาด(ซีซี)" value={data?.cc || '0'} />
            <DetailRow label="สถานะ(N,O)" value={data?.status || '-'} />
            
            <DetailRow label="เลขอ้างอิง" value={data?.refNo || '-'} />
            <DetailRow label="เลขกุญแจ" value={data?.keyNo || '-'} />
            
            <DetailRow label="สาขา" value={data?.branch || '-'} />
            <DetailRow label="ราคาขาย" value={data?.salePrice ? Number(data.salePrice).toLocaleString('th-TH', {minimumFractionDigits: 2}) : '-'} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex justify-end bg-gray-50/50">
          <button onClick={onClose} className="px-6 py-2.5 bg-gray-900 hover:bg-primary-500 text-primary-text font-bold rounded-xl transition-colors shadow-sm">
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const PaymentTab = ({ formData, setField }: any) => {
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [tableFilterText, setTableFilterText] = useState('');

  const handleAddRow = () => {
    setField('paymentItems', [
      ...(formData.paymentItems || []),
      { id: Date.now(), chassisNo: '', productCode: '', salePrice: 0, productValue: 0, vat: 0, salePriceIncVat: 0, vatRate: formData.vatRate ?? 7, remark: '', creditNote: '' },
    ]);
  };

  const handleRemoveRow = () => {
    if (!selectedRowId) return;
    setField('paymentItems', (formData.paymentItems ?? []).filter((item: any) => item.id !== selectedRowId));
    setSelectedRowId(null);
  };

  const handleViewDetails = () => {
    if (!selectedRowId) return;
    const item = (formData.paymentItems ?? []).find((r: any) => r.id === selectedRowId);
    if (item) setSelectedAsset(item);
  };

  const updateRow = useCallback((id: number, patch: Partial<PaymentItemRow>) => {
    setField('paymentItems', (formData.paymentItems ?? []).map((item: PaymentItemRow) => item.id === id ? { ...item, ...patch } : item));
  }, [formData.paymentItems, setField]);

  const filteredPaymentRows = useMemo(() => {
    const rows: PaymentItemRow[] = formData.paymentItems ?? [];
    if (!tableFilterText) return rows;
    const searchStr = tableFilterText.toLowerCase();
    return rows.filter((r) =>
      (r.chassisNo || '').toLowerCase().includes(searchStr) ||
      (r.productCode || '').toLowerCase().includes(searchStr) ||
      (r.remark || '').toLowerCase().includes(searchStr),
    );
  }, [formData.paymentItems, tableFilterText]);

  const rememberPreferences = useRememberPreference('sales.agents.payment-items.remember', true);

  const paymentColumnDefs = useMemo(
    () => [
      {
        key: 'select',
        header: '',
        width: '40px',
        render: (row: PaymentItemRow) => (
          <div className="text-center">
            <input type="radio" name="selectedRow" className="w-4 h-4 text-blue-600 focus:ring-blue-500 cursor-pointer" checked={selectedRowId === row.id} onChange={() => setSelectedRowId(row.id)} />
          </div>
        ),
      },
      {
        key: 'chassisNo',
        header: 'เลขตัวถัง',
        render: (row: PaymentItemRow) => (
          <input type="text" className={`${gridInputCls} font-normal`} style={{ minWidth: '130px' }} placeholder="-" value={row.chassisNo ?? ''} onChange={(e) => updateRow(row.id, { chassisNo: e.target.value })} />
        ),
      },
      {
        key: 'productCode',
        header: 'รหัสคลังสินค้า',
        render: (row: PaymentItemRow) => (
          <input type="text" className={gridInputCls} style={{ minWidth: '110px' }} placeholder="-" value={row.productCode ?? ''} onChange={(e) => updateRow(row.id, { productCode: e.target.value })} />
        ),
      },
      {
        key: 'salePrice',
        header: 'ราคาขาย',
        render: (row: PaymentItemRow) => (
          <input type="text" className={`${gridInputCls} text-right font-normal text-primary-600`} style={{ minWidth: '110px' }} value={row.salePrice || ''} placeholder="0.00" onChange={(e) => updateRow(row.id, { salePrice: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })} />
        ),
      },
      {
        key: 'productValue',
        header: 'มูลค่าสินค้า',
        render: (row: PaymentItemRow) => {
          const vatRate = row.vatRate ?? formData.vatRate ?? 7;
          const salePrice = Number(row.salePrice) || 0;
          const productValue = formData.vatType === 'include'
            ? Math.round((salePrice / (1 + vatRate / 100)) * 100) / 100
            : salePrice;
          return <div className={`${gridReadOnlyCls} text-right tabular-nums text-gray-500`} style={{ minWidth: '110px' }}>{productValue.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>;
        },
      },
      {
        key: 'vat',
        header: 'ภาษีมูลค่าเพิ่ม',
        render: (row: PaymentItemRow) => {
          const vatRate = row.vatRate ?? formData.vatRate ?? 7;
          const salePrice = Number(row.salePrice) || 0;
          const productValue = formData.vatType === 'include'
            ? Math.round((salePrice / (1 + vatRate / 100)) * 100) / 100
            : salePrice;
          const vat = Math.round((productValue * vatRate) / 100 * 100) / 100;
          return <div className={`${gridReadOnlyCls} text-right tabular-nums text-gray-500`} style={{ minWidth: '100px' }}>{vat.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>;
        },
      },
      {
        key: 'salePriceIncVat',
        header: 'ราคาขายรวมภาษี',
        render: (row: PaymentItemRow) => {
          const vatRate = row.vatRate ?? formData.vatRate ?? 7;
          const salePrice = Number(row.salePrice) || 0;
          const productValue = formData.vatType === 'include'
            ? Math.round((salePrice / (1 + vatRate / 100)) * 100) / 100
            : salePrice;
          const vat = Math.round((productValue * vatRate) / 100 * 100) / 100;
          const salePriceIncVat = formData.vatType === 'include'
            ? salePrice
            : Math.round((salePrice + vat) * 100) / 100;
          return <div className={`${gridReadOnlyCls} text-right tabular-nums font-bold text-gray-900 bg-gray-50/50 rounded`} style={{ minWidth: '120px' }}>{salePriceIncVat.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>;
        },
      },
      {
        key: 'vatRate',
        header: 'อัตราภาษี',
        render: (row: PaymentItemRow) => (
          <input type="text" className={`${gridInputCls} text-right`} style={{ minWidth: '70px' }} value={row.vatRate ?? formData.vatRate ?? 7} onChange={(e) => updateRow(row.id, { vatRate: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })} />
        ),
      },
      {
        key: 'remark',
        header: 'หมายเหตุ',
        render: (row: PaymentItemRow) => (
          <input type="text" className={gridInputCls} style={{ minWidth: '120px' }} placeholder="-" value={row.remark ?? ''} onChange={(e) => updateRow(row.id, { remark: e.target.value })} />
        ),
      },
      {
        key: 'creditNote',
        header: 'ใบลดหนี้',
        render: (row: PaymentItemRow) => (
          <input type="text" className={gridInputCls} style={{ minWidth: '110px' }} placeholder="-" value={row.creditNote ?? ''} onChange={(e) => updateRow(row.id, { creditNote: e.target.value })} />
        ),
      },
    ],
    [selectedRowId, formData.vatRate, formData.vatType, updateRow],
  );

  const { visibleColumns: visiblePaymentColumns, handleColumnOrderChange: handlePaymentColumnOrderChange, columnPickerProps: paymentColumnPickerProps } = useStockTableColumns(
    paymentColumnDefs,
    {
      allKeys: PAYMENT_TABLE_ALL_COLUMN_KEYS,
      defaultVisibleKeys: PAYMENT_TABLE_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['select'],
      storageKey: 'sales.agents.payment-items.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  return (
    <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-2">
        <div>
          <SectionTitle as="h3" className="text-sm font-bold text-gray-900">รายการสินค้า</SectionTitle>
          <p className="text-xs text-gray-500 mt-1">บันทึกตัวเลขตัวถังและราคาขาย</p>
        </div>

        <FilterPanel
          variant="inline"
          searchTerm={tableFilterText}
          onSearchChange={setTableFilterText}
          searchPlaceholder="ค้นหา เลขตัวถัง, รหัสคลังสินค้า, หมายเหตุ..."
          dateFrom=""
          dateTo=""
          onDateFromChange={() => undefined}
          onDateToChange={() => undefined}
          showDateInToolbar={false}
          checkboxSections={[]}
          onReset={() => setTableFilterText('')}
          dropdownId="sales-agent-payment-filter-dropdown"
          rememberOptions={{
            enabled: rememberPreferences.enabled,
            onChange: rememberPreferences.setEnabled,
            label: 'จำค่าคอลัมน์ของหน้านี้',
          }}
          extraActions={
            <>
              <ColumnPicker
                {...paymentColumnPickerProps}
                rememberOptions={{
                  enabled: rememberPreferences.enabled,
                  onChange: rememberPreferences.setEnabled,
                  label: 'จำค่าคอลัมน์ของหน้านี้',
                }}
              />
              <Button
                onClick={handleAddRow}
                variant="dark"
                className="gap-1.5 font-bold !rounded-xl text-xs px-4 py-2"
              >
                <FaPlus className="w-3 h-3" /> เพิ่มรายการ
              </Button>
            </>
          }
        />
      </div>

      {selectedRowId != null && (
        <div className="flex items-center justify-between gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 text-sm">
          <span className="font-bold text-blue-700">เลือกอยู่ 1 รายการ</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleViewDetails}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-blue-200 bg-white text-xs font-bold text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <TbEye className="w-3.5 h-3.5" /> แสดงรายละเอียด
            </button>
            <button
              type="button"
              onClick={handleRemoveRow}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-red-200 bg-white text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
            >
              <FaTrash className="w-3 h-3" /> ลบรายการ
            </button>
          </div>
        </div>
      )}

      <HistoryTable
        data={filteredPaymentRows}
        visibleColumns={visiblePaymentColumns}
        onColumnOrderChange={handlePaymentColumnOrderChange}
        nonSortableKeys={PAYMENT_TABLE_ALL_COLUMN_KEYS}
        onRowClick={(row: PaymentItemRow) => setSelectedRowId(row.id)}
        rowClassName={(row: PaymentItemRow) => selectedRowId === row.id ? 'bg-blue-50/50' : ''}
        emptyMessage={tableFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ยังไม่มีรายการสินค้า'}
      />

      {/* Summary Footer */}
      {(() => {
        const rows: any[] = formData.paymentItems ?? [];
        const totalSalePrice = rows.reduce((s, r) => s + (Number(r.salePrice) || 0), 0);
        const vatRate = formData.vatRate ?? 7;
        const totalProductValue = formData.vatType === 'include'
          ? Math.round((totalSalePrice / (1 + vatRate / 100)) * 100) / 100
          : totalSalePrice;
        const totalVat = Math.round(totalProductValue * vatRate / 100 * 100) / 100;
        const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        const summaryFields = [
          { label: 'เลขที่ใบกำกับ',   field: 'taxInvoiceNo',   type: 'text',   value: formData.taxInvoiceNo ?? '',  isInput: true },
          { label: 'วันที่ใบกำกับ',    field: 'taxInvoiceDate', type: 'date',   value: formData.taxInvoiceDate ?? '', isInput: true },
          { label: 'รวมราคาขาย',       field: '',               type: '',       value: `฿${fmt(totalSalePrice)}`,    isInput: false },
          { label: 'มูลค่าสินค้า',     field: '',               type: '',       value: `฿${fmt(totalProductValue)}`, isInput: false },
          { label: 'ภาษีมูลค่าเพิ่ม',  field: '',               type: '',       value: `฿${fmt(totalVat)}`,          isInput: false },
          { label: 'ชำระแล้ว',         field: 'paidAmount',     type: 'number', value: String(formData.paidAmount ?? 0), isInput: true },
        ];

        return (
          <div className="mt-6 rounded-2xl border border-gray-100 bg-slate-50 px-6 py-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-4">
              {summaryFields.map((sf) => (
                <div key={sf.label}>
                  <p className="text-xs font-bold text-gray-500 mb-1.5">{sf.label}</p>
                  {sf.isInput && sf.type === 'date' && (
                    <DatePicker value={sf.value} onChange={(val) => setField(sf.field as any, val)} />
                  )}
                  {sf.isInput && sf.type !== 'date' && (
                    <input
                      type={sf.type}
                      className={inputCls}
                      value={sf.value}
                      placeholder={sf.label}
                      onChange={(e) => setField(sf.field as any, sf.type === 'number' ? Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 : e.target.value)}
                    />
                  )}
                  {!sf.isInput && (
                    <div className={`${readOnlyCls} text-right tabular-nums font-bold text-gray-900 bg-white`}>{sf.value}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      <AssetDetailsModal open={!!selectedAsset} onClose={() => setSelectedAsset(null)} data={selectedAsset} />
    </div>
  );
};
