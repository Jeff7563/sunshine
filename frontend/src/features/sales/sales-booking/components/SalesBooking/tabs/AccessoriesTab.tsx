import { SectionTitle } from '@/components';
import { TbPlus, TbTrash, TbGift, TbBox } from 'react-icons/tb';
import Button from '@/components/forms/Button';
import InputField from '@/components/forms/InputField';
import { FormSection } from '@/components/forms';
import { useCallback, useMemo, useState } from 'react';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';

const BOOKING_ACCESSORY_ALL_COLUMN_KEYS = ['seq', 'type', 'code', 'name', 'quantity', 'is_gift', 'unit_price', 'stock_remain', 'status', 'actions'];
const BOOKING_ACCESSORY_DEFAULT_VISIBLE_KEYS = [...BOOKING_ACCESSORY_ALL_COLUMN_KEYS];

export const AccessoriesTab = ({
  formData, set, setModal,
  giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift
}: any) => {
  const accessories = formData.accessories || [];

  // Filter for normal vs pending accessories
  const normalAccessories = accessories.filter((a: any) => a.status !== 'pending');
  const pendingAccessories = accessories.filter((a: any) => a.status === 'pending');

  const addAccessory = () => {
    setModal('accessory', true);
  };

  const updateAcc = useCallback((id: string, field: string, value: any) => {
    set('accessories', (formData.accessories || []).map((a: any) => a.id === id ? { ...a, [field]: value } : a));
  }, [formData.accessories, set]);

  const removeAcc = useCallback((id: string) => {
    set('accessories', (formData.accessories || []).filter((a: any) => a.id !== id));
  }, [formData.accessories, set]);

  const [normalFilterText, setNormalFilterText] = useState('');
  const [pendingFilterText, setPendingFilterText] = useState('');
  const rememberNormalPreferences = useRememberPreference('sales.booking.accessories.normal.remember', true);
  const rememberPendingPreferences = useRememberPreference('sales.booking.accessories.pending.remember', true);

  const filterAccessories = useCallback((items: any[], filterText: string) => {
    if (!filterText) return items;
    const searchStr = filterText.toLowerCase();
    return items.filter((a) =>
      (a.code || '').toLowerCase().includes(searchStr) ||
      (a.name || '').toLowerCase().includes(searchStr),
    );
  }, []);

  const filteredNormalAccessories = useMemo(() => filterAccessories(normalAccessories, normalFilterText), [filterAccessories, normalAccessories, normalFilterText]);
  const filteredPendingAccessories = useMemo(() => filterAccessories(pendingAccessories, pendingFilterText), [filterAccessories, pendingAccessories, pendingFilterText]);

  const buildColumnDefs = useCallback((): any[] => [
    {
      key: 'seq',
      header: '#',
      width: '48px',
      align: 'center' as const,
      render: (_: any, index?: number) => <span className="text-gray-500">{(index ?? 0) + 1}</span>,
    },
    {
      key: 'type',
      header: 'ประเภทของแถม',
      width: '128px',
      render: (acc: any) => (
        <select
          value={acc.type || 'internal'}
          onChange={(e) => updateAcc(acc.id, 'type', e.target.value)}
          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="internal">ภายใน</option>
          <option value="external">ภายนอก</option>
        </select>
      ),
    },
    {
      key: 'code',
      header: 'รหัสอุปกรณ์',
      width: '120px',
      render: (acc: any) => (
        <input
          type="text"
          value={acc.code || ''}
          readOnly
          className="w-full bg-transparent border-none p-1 text-sm focus:ring-0 text-gray-700"
          placeholder="อ้างอิงรหัส"
        />
      ),
    },
    {
      key: 'name',
      header: 'ชื่ออุปกรณ์',
      width: '200px',
      render: (acc: any) => (
        <input
          type="text"
          value={acc.name || ''}
          onChange={(e) => updateAcc(acc.id, 'name', e.target.value)}
          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          placeholder="ระบุชื่ออุปกรณ์"
        />
      ),
    },
    {
      key: 'quantity',
      header: 'จำนวน',
      width: '96px',
      align: 'right' as const,
      render: (acc: any) => (
        <input
          type="number"
          value={acc.quantity || ''}
          onChange={(e) => updateAcc(acc.id, 'quantity', Number(e.target.value))}
          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-right"
          min="1"
        />
      ),
    },
    {
      key: 'is_gift',
      header: 'ฟรี (Y/N)',
      width: '96px',
      align: 'center' as const,
      render: (acc: any) => (
        <select
          value={acc.is_gift === 'Y' ? 'Y' : 'N'}
          onChange={(e) => updateAcc(acc.id, 'is_gift', e.target.value as 'Y' | 'N')}
          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
        >
          <option value="Y">Y</option>
          <option value="N">N</option>
        </select>
      ),
    },
    {
      key: 'unit_price',
      header: 'ราคา/หน่วย',
      width: '128px',
      render: (acc: any) => (
        <input
          type="number"
          value={acc.unit_price || ''}
          onChange={(e) => updateAcc(acc.id, 'unit_price', Number(e.target.value))}
          className="w-full bg-white border border-gray-200 rounded px-2 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-right"
          disabled={acc.is_gift === 'Y'}
        />
      ),
    },
    {
      key: 'stock_remain',
      header: 'สต๊อกคงเหลือ',
      width: '96px',
      render: (acc: any) => (
        <input
          type="number"
          value={acc.stock_remain || 0}
          readOnly
          className="w-full bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-sm text-right text-gray-500"
        />
      ),
    },
    {
      key: 'status',
      header: 'สถานะ',
      width: '128px',
      align: 'center' as const,
      render: (acc: any) => (
        <select
          value={acc.status || 'normal'}
          onChange={(e) => updateAcc(acc.id, 'status', e.target.value)}
          className={`w-full rounded px-2 py-1.5 text-sm outline-none border ${acc.status === 'pending' ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-green-50 border-green-200 text-green-700'}`}
        >
          <option value="normal">ปกติ</option>
          <option value="pending">ค้างของแถม</option>
        </select>
      ),
    },
    {
      key: 'actions',
      header: 'ลบ',
      width: '64px',
      align: 'center' as const,
      render: (acc: any) => (
        <button
          type="button"
          onClick={() => removeAcc(acc.id)}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <TbTrash className="w-4 h-4" />
        </button>
      ),
    },
  ], [updateAcc, removeAcc]);

  const normalColumnDefs = useMemo(() => buildColumnDefs(), [buildColumnDefs]);
  const pendingColumnDefs = useMemo(() => buildColumnDefs(), [buildColumnDefs]);

  const {
    visibleColumns: visibleNormalColumns,
    handleColumnOrderChange: handleNormalColumnOrderChange,
    columnPickerProps: normalColumnPickerProps,
  } = useStockTableColumns(normalColumnDefs, {
    allKeys: BOOKING_ACCESSORY_ALL_COLUMN_KEYS,
    defaultVisibleKeys: BOOKING_ACCESSORY_DEFAULT_VISIBLE_KEYS,
    pinnedKeys: ['actions'],
    storageKey: 'sales.booking.accessories.normal.columns',
    persistenceEnabled: rememberNormalPreferences.enabled,
  });

  const {
    visibleColumns: visiblePendingColumns,
    handleColumnOrderChange: handlePendingColumnOrderChange,
    columnPickerProps: pendingColumnPickerProps,
  } = useStockTableColumns(pendingColumnDefs, {
    allKeys: BOOKING_ACCESSORY_ALL_COLUMN_KEYS,
    defaultVisibleKeys: BOOKING_ACCESSORY_DEFAULT_VISIBLE_KEYS,
    pinnedKeys: ['actions'],
    storageKey: 'sales.booking.accessories.pending.columns',
    persistenceEnabled: rememberPendingPreferences.enabled,
  });

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Header and Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <SectionTitle className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-0 border-0 pb-0">
          <TbGift className="w-6 h-6 text-primary-600" />
          รายการอุปกรณ์ และ ของแถม
        </SectionTitle>
        <div className="flex gap-2">
          <Button variant="outline" icon={TbBox} onClick={() => setModal('freebie_set', true)}>
            เลือก Set ของแถม
          </Button>
          <Button variant="primary" icon={TbPlus} onClick={addAccessory}>
            เพิ่มรายการ
          </Button>
        </div>
      </div>

      {/* Normal Accessories Table */}
      <div className="space-y-2">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 px-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <h3 className="font-semibold text-gray-700 text-sm">รายการปกติ</h3>
          </div>
          <FilterPanel
            variant="inline"
            searchTerm={normalFilterText}
            onSearchChange={setNormalFilterText}
            searchPlaceholder="ค้นหา รหัส, ชื่ออุปกรณ์..."
            dateFrom=""
            dateTo=""
            onDateFromChange={() => undefined}
            onDateToChange={() => undefined}
            showDateInToolbar={false}
            checkboxSections={[]}
            onReset={() => setNormalFilterText('')}
            dropdownId="sales-booking-accessories-normal-filter-dropdown"
            rememberOptions={{
              enabled: rememberNormalPreferences.enabled,
              onChange: rememberNormalPreferences.setEnabled,
              label: 'จำค่าคอลัมน์ของหน้านี้',
            }}
            extraActions={
              <ColumnPicker
                {...normalColumnPickerProps}
                rememberOptions={{
                  enabled: rememberNormalPreferences.enabled,
                  onChange: rememberNormalPreferences.setEnabled,
                  label: 'จำค่าคอลัมน์ของหน้านี้',
                }}
              />
            }
          />
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <HistoryTable
            data={filteredNormalAccessories}
            visibleColumns={visibleNormalColumns}
            onColumnOrderChange={handleNormalColumnOrderChange}
            nonSortableKeys={BOOKING_ACCESSORY_ALL_COLUMN_KEYS}
            emptyMessage={normalFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ไม่มีรายการ'}
          />
        </div>
      </div>

      {/* Pending Accessories Table */}
      <div className="space-y-2">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 px-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-orange-500"></span>
            <h3 className="font-semibold text-gray-700 text-sm">รายการค้างของแถม</h3>
          </div>
          <FilterPanel
            variant="inline"
            searchTerm={pendingFilterText}
            onSearchChange={setPendingFilterText}
            searchPlaceholder="ค้นหา รหัส, ชื่ออุปกรณ์..."
            dateFrom=""
            dateTo=""
            onDateFromChange={() => undefined}
            onDateToChange={() => undefined}
            showDateInToolbar={false}
            checkboxSections={[]}
            onReset={() => setPendingFilterText('')}
            dropdownId="sales-booking-accessories-pending-filter-dropdown"
            rememberOptions={{
              enabled: rememberPendingPreferences.enabled,
              onChange: rememberPendingPreferences.setEnabled,
              label: 'จำค่าคอลัมน์ของหน้านี้',
            }}
            extraActions={
              <ColumnPicker
                {...pendingColumnPickerProps}
                rememberOptions={{
                  enabled: rememberPendingPreferences.enabled,
                  onChange: rememberPendingPreferences.setEnabled,
                  label: 'จำค่าคอลัมน์ของหน้านี้',
                }}
              />
            }
          />
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <HistoryTable
            data={filteredPendingAccessories}
            visibleColumns={visiblePendingColumns}
            onColumnOrderChange={handlePendingColumnOrderChange}
            nonSortableKeys={BOOKING_ACCESSORY_ALL_COLUMN_KEYS}
            emptyMessage={pendingFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ไม่มีรายการ'}
          />
        </div>
      </div>

      {/* Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <FormSection title="สรุปมูลค่าของแถม (ขายระดับ 1)" cols={1}>
          <div className="space-y-4">
            <InputField
              label="มูลค่าของแถม"
              type="number"
              value={giftTotal || 0}
              readOnly
              className="bg-gray-50 font-medium text-right text-blue-600"
            />
            <InputField
              label="ภาษีของแถม"
              type="number"
              value={giftVat || 0}
              readOnly
              className="bg-gray-50 font-medium text-right text-blue-600"
            />
            <InputField
              label="รวมของแถม"
              type="number"
              value={totalWithGift || 0}
              readOnly
              className="bg-blue-50 font-normal text-right text-blue-700 border-blue-200"
            />
          </div>
        </FormSection>

        <FormSection title="สรุปยอดอุปกรณ์ และ ยอดจ่ายแทน" cols={1}>
          <div className="space-y-4">
            <InputField
              label="ราคาอุปกรณ์"
              type="number"
              value={nonGiftTotal || 0}
              readOnly
              className="bg-gray-50 font-medium text-right text-primary-600"
            />
            <div className="pt-2">
              <InputField
                label="ยอดจ่ายแทนลูกค้า"
                type="number"
                value={paidOnBehalf || formData.paid_on_behalf || 0}
                onChange={(e) => set('paid_on_behalf', Number(e.target.value))}
                className="bg-cyan-50 font-normal text-right text-cyan-700 border-cyan-200"
              />
            </div>
          </div>
        </FormSection>
      </div>
    </div>
  );
};
