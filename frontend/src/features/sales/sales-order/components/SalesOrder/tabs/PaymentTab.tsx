import { LookupField } from '../../../../../stock/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { TbAlertTriangle, TbInfoCircle } from 'react-icons/tb';
import { useCallback, useMemo, useState } from 'react';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';

const ORDER_PAYMENT_ALL_COLUMN_KEYS = ['paidBy', 'label', 'hasTax', 'amount', 'discount', 'actions'];
const ORDER_PAYMENT_DEFAULT_VISIBLE_KEYS = [...ORDER_PAYMENT_ALL_COLUMN_KEYS];

export const PaymentTab = ({
  formData, setField, paymentItems: _paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {
  const [tableFilterText, setTableFilterText] = useState('');
  const rememberPreferences = useRememberPreference('sales.order.payment-items.remember', true);

  const updateRow = useCallback((id: number, patch: Record<string, unknown>) => {
    setField('paymentItems', (formData.paymentItems ?? []).map((item: any) => item.id === id ? { ...item, ...patch } : item));
  }, [formData.paymentItems, setField]);

  const removeRow = useCallback((id: number) => {
    setField('paymentItems', (formData.paymentItems ?? []).filter((item: any) => item.id !== id));
  }, [formData.paymentItems, setField]);

  const filteredPaymentItems = useMemo(() => {
    const rows = formData.paymentItems ?? [];
    if (!tableFilterText) return rows;
    const searchStr = tableFilterText.toLowerCase();
    return rows.filter((r: any) => (r.label || '').toLowerCase().includes(searchStr));
  }, [formData.paymentItems, tableFilterText]);

  const columnDefs: any[] = useMemo(() => [
    {
      key: 'paidBy',
      header: 'ชำระค่า',
      width: '192px',
      render: (row: any) => (
        <LookupField
          label=""
          value={row.paidBy}
          placeholder="เลือกประเภทชำระ..."
          onClick={() => { setCashPaymentRowIdx(formData.paymentItems.indexOf(row)); setCashPaymentOpen(true); }}
        />
      ),
    },
    {
      key: 'label',
      header: 'รายการชำระ',
      render: (row: any) => (
        <input
          type="text"
          className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 font-normal"
          placeholder="รายการ..."
          value={row.label}
          onChange={(e) => updateRow(row.id, { label: e.target.value })}
        />
      ),
    },
    {
      key: 'hasTax',
      header: 'มีภาษี',
      width: '96px',
      align: 'center' as const,
      render: (row: any) => (
        <input
          type="checkbox"
          checked={row.hasTax}
          className="w-4 h-4 accent-cyan-600 cursor-pointer"
          onChange={(e) => updateRow(row.id, { hasTax: e.target.checked })}
        />
      ),
    },
    {
      key: 'amount',
      header: 'จำนวนเงิน',
      width: '144px',
      render: (row: any) => (
        <input
          type="text"
          placeholder="0.00"
          className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-right font-normal placeholder:text-gray-300"
          value={row.amount === 0 ? '' : row.amount}
          onChange={(e) => updateRow(row.id, { amount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })}
        />
      ),
    },
    {
      key: 'discount',
      header: 'ส่วนลด',
      width: '144px',
      render: (row: any) => (
        <input
          type="text"
          placeholder="0.00"
          className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-right font-normal placeholder:text-gray-300"
          value={row.discount === 0 ? '' : row.discount}
          onChange={(e) => updateRow(row.id, { discount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })}
        />
      ),
    },
    {
      key: 'actions',
      header: '',
      width: '48px',
      align: 'center' as const,
      render: (row: any) => (
        <button
          type="button"
          onClick={() => removeRow(row.id)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
        >
          <FaTrash className="w-3.5 h-3.5" />
        </button>
      ),
    },
  ], [formData.paymentItems, setCashPaymentRowIdx, setCashPaymentOpen, updateRow, removeRow]);

  const { visibleColumns: visiblePaymentColumns, handleColumnOrderChange: handlePaymentColumnOrderChange, columnPickerProps: paymentColumnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: ORDER_PAYMENT_ALL_COLUMN_KEYS,
      defaultVisibleKeys: ORDER_PAYMENT_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['actions'],
      storageKey: 'sales.order.payment-items.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  const paymentTotal = (formData.paymentItems ?? []).reduce((s: number, r: any) => s + (r.amount - r.discount), 0);

  return (
    <div className="space-y-4 pt-6 border-t border-gray-100">
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
        <TbInfoCircle className="text-blue-500 mt-0.5 flex-shrink-0" size={20} />
        <div>
          <h4 className="text-sm font-bold text-blue-900">แจ้งให้ Cashier ทราบ</h4>
          <p className="text-sm text-blue-700 mt-1">
            โปรดบันทึกรายการที่ต้องเก็บเงินจากลูกค้า เพื่อให้เจ้าหน้าที่การเงิน (Cashier) รับทราบและดำเนินการต่อ
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <FilterPanel
          variant="inline"
          searchTerm={tableFilterText}
          onSearchChange={setTableFilterText}
          searchPlaceholder="ค้นหา รายการชำระ..."
          dateFrom=""
          dateTo=""
          onDateFromChange={() => undefined}
          onDateToChange={() => undefined}
          showDateInToolbar={false}
          checkboxSections={[]}
          onReset={() => setTableFilterText('')}
          dropdownId="sales-order-payment-filter-dropdown"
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
              <button
                type="button"
                onClick={() => setField('paymentItems', [...(formData.paymentItems ?? []), { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 }])}
                className="inline-flex items-center gap-1.5 h-8 px-3 bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
              >
                <FaPlus className="w-3.5 h-3.5" /> เพิ่มรายการ
              </button>
            </>
          }
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
        <HistoryTable
          data={filteredPaymentItems}
          visibleColumns={visiblePaymentColumns}
          onColumnOrderChange={handlePaymentColumnOrderChange}
          nonSortableKeys={ORDER_PAYMENT_ALL_COLUMN_KEYS}
          emptyMessage={<p className="text-sm font-medium text-gray-400">{tableFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ยังไม่มีรายการเก็บเงิน'}</p>}
          footer={
            (formData.paymentItems ?? []).length > 0 && (
              <div className="flex justify-end px-4 py-3 gap-4">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-wide">ยอดรวมชำระ</span>
                <span className="text-sm font-black text-gray-800 tabular-nums">
                  ฿{paymentTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </span>
              </div>
            )
          }
        />
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 mt-8">
        <TbAlertTriangle className="text-amber-500 mt-0.5 flex-shrink-0" size={20} />
        <div>
          <h4 className="text-sm font-bold text-amber-900">ข้อควรระวังก่อนบันทึก</h4>
          <p className="text-sm text-amber-700 mt-1">
            โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าให้ครบถ้วนและถูกต้องก่อนยืนยัน <span className="font-bold underline text-amber-900">หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้</span>
          </p>
        </div>
      </div>
    </div>
  );
};
