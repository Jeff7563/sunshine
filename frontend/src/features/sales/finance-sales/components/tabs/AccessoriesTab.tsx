import { Button, SectionTitle } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { InputField } from '@/components/forms';
import { useCallback, useMemo, useState } from 'react';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';

const FINANCE_ACCESSORY_ALL_COLUMN_KEYS = ['seq', 'code', 'name', 'qty', 'priceLevel1', 'total', 'actions'];
const FINANCE_ACCESSORY_DEFAULT_VISIBLE_KEYS = [...FINANCE_ACCESSORY_ALL_COLUMN_KEYS];

export const AccessoriesTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;

  const accessories = formData.accessories || [];

  const addAccessory = () => {
    setField('accessories', [...accessories, { id: Date.now(), code: '', name: '', qty: 1, priceLevel1: 0, total: 0 }]);
  };

  const removeAccessory = useCallback((id: number) => {
    setField('accessories', (formData.accessories || []).filter((a: any) => a.id !== id));
  }, [formData.accessories, setField]);

  const updateAccessory = useCallback((id: number, field: string, value: any) => {
    setField('accessories', (formData.accessories || []).map((a: any) => {
      if (a.id === id) {
        const newAcc = { ...a, [field]: value };
        if (field === 'qty' || field === 'priceLevel1') {
          newAcc.total = (Number(newAcc.qty) || 0) * (Number(newAcc.priceLevel1) || 0);
        }
        return newAcc;
      }
      return a;
    }));
  }, [formData.accessories, setField]);

  const [tableFilterText, setTableFilterText] = useState('');
  const rememberPreferences = useRememberPreference('sales.finance-request.accessories.remember', true);

  const filteredAccessories = useMemo(() => {
    const rows = formData.accessories || [];
    if (!tableFilterText) return rows;
    const searchStr = tableFilterText.toLowerCase();
    return rows.filter((a: any) =>
      (a.code || '').toLowerCase().includes(searchStr) ||
      (a.name || '').toLowerCase().includes(searchStr),
    );
  }, [formData.accessories, tableFilterText]);

  const columnDefs: any[] = useMemo(() => [
    {
      key: 'seq', header: 'ลำดับ', width: '60px', align: 'center' as const,
      render: (_: any, index?: number) => <span className="font-medium text-gray-500">{(index ?? 0) + 1}</span>
    },
    {
      key: 'code', header: 'รหัสสินค้า', width: '150px',
      render: (acc: any) => (
        <InputField hideLabel value={acc.code} onChange={(e) => updateAccessory(acc.id, 'code', e.target.value)} placeholder="รหัส" className="!h-[36px]" />
      )
    },
    {
      key: 'name', header: 'ชื่อของแถม',
      render: (acc: any) => (
        <InputField hideLabel value={acc.name} onChange={(e) => updateAccessory(acc.id, 'name', e.target.value)} placeholder="รายละเอียดของแถม" className="!h-[36px]" />
      )
    },
    {
      key: 'qty', header: 'จำนวน', width: '120px',
      render: (acc: any) => (
        <InputField hideLabel type="text" value={acc.qty} onChange={(e) => updateAccessory(acc.id, 'qty', e.target.value)} className="!h-[36px]" />
      )
    },
    {
      key: 'priceLevel1', header: 'ราคาขายระดับ 1', width: '150px',
      render: (acc: any) => (
        <InputField hideLabel type="text" value={acc.priceLevel1} onChange={(e) => updateAccessory(acc.id, 'priceLevel1', e.target.value)} className="!h-[36px]" />
      )
    },
    {
      key: 'total', header: 'ราคารวม', width: '150px',
      render: (acc: any) => (
        <InputField hideLabel type="text" className="!bg-gray-50 font-normal text-gray-600 !h-[36px]" value={acc.total} readOnly />
      )
    },
    ...(readOnly ? [] : [{
      key: 'actions', header: '', width: '60px', align: 'center' as const,
      render: (acc: any) => (
        <button onClick={() => removeAccessory(acc.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
          <FaTrash />
        </button>
      )
    }]) as any[]
  ], [readOnly, updateAccessory, removeAccessory]);

  const { visibleColumns: visibleAccessoryColumns, handleColumnOrderChange: handleAccessoryColumnOrderChange, columnPickerProps: accessoryColumnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: FINANCE_ACCESSORY_ALL_COLUMN_KEYS,
      defaultVisibleKeys: FINANCE_ACCESSORY_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['actions'],
      storageKey: 'sales.finance-request.accessories.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  return (
    <fieldset disabled={readOnly} className={`space-y-4 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <SectionTitle as="h3" className="text-base font-bold text-gray-800">รายการของแถม</SectionTitle>
          <span className="text-xs font-bold text-primary-600 bg-primary-50 border border-primary-100 px-2.5 py-1 rounded-lg shadow-sm">{accessories.length} รายการ</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FilterPanel
            variant="inline"
            searchTerm={tableFilterText}
            onSearchChange={setTableFilterText}
            searchPlaceholder="ค้นหา รหัสสินค้า, ชื่อของแถม..."
            dateFrom=""
            dateTo=""
            onDateFromChange={() => undefined}
            onDateToChange={() => undefined}
            showDateInToolbar={false}
            checkboxSections={[]}
            onReset={() => setTableFilterText('')}
            dropdownId="finance-request-accessories-filter-dropdown"
            rememberOptions={{
              enabled: rememberPreferences.enabled,
              onChange: rememberPreferences.setEnabled,
              label: 'จำค่าคอลัมน์ของหน้านี้',
            }}
            extraActions={
              <ColumnPicker
                {...accessoryColumnPickerProps}
                rememberOptions={{
                  enabled: rememberPreferences.enabled,
                  onChange: rememberPreferences.setEnabled,
                  label: 'จำค่าคอลัมน์ของหน้านี้',
                }}
              />
            }
          />
          {!readOnly && (
            <Button variant="primary" size="sm" icon={FaPlus} onClick={addAccessory}>
              เพิ่มของแถม
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <HistoryTable
          data={filteredAccessories}
          visibleColumns={visibleAccessoryColumns}
          onColumnOrderChange={handleAccessoryColumnOrderChange}
          nonSortableKeys={FINANCE_ACCESSORY_ALL_COLUMN_KEYS}
          emptyMessage={<span className="italic text-gray-400">{tableFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ไม่มีข้อมูลรายการของแถม'}</span>}
        />
      </div>

    </fieldset>
  );
};
