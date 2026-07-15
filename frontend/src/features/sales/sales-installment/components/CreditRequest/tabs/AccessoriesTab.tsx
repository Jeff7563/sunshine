import { Button } from '@/components';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { InputField } from '@/components/forms';
import { UnitInput } from '../../../../components/SalesUI';
import { TbGift } from 'react-icons/tb';
import { useCallback, useMemo, useState } from 'react';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';

const ACCESSORIES_ALL_COLUMN_KEYS = ['seq', 'code', 'name', 'qty', 'price', 'total', 'actions'];
const ACCESSORIES_DEFAULT_VISIBLE_KEYS = [...ACCESSORIES_ALL_COLUMN_KEYS];

export const AccessoriesTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;

  // Ensure accessories array exists
  const accessories = formData.accessories || [];

  const addAccessory = () => {
    setField('accessories', [...accessories, { id: Date.now(), code: '', name: '', qty: 1, price: 0, total: 0 }]);
  };

  const removeAccessory = useCallback((id: number) => {
    setField('accessories', (formData.accessories || []).filter((a: any) => a.id !== id));
  }, [formData.accessories, setField]);

  const updateAccessory = useCallback((id: number, field: string, value: any) => {
    setField('accessories', (formData.accessories || []).map((a: any) => {
      if (a.id === id) {
        const newAcc = { ...a, [field]: value };
        if (field === 'qty' || field === 'price') {
          newAcc.total = (Number(newAcc.qty) || 0) * (Number(newAcc.price) || 0);
        }
        return newAcc;
      }
      return a;
    }));
  }, [formData.accessories, setField]);

  const [tableFilterText, setTableFilterText] = useState('');
  const rememberPreferences = useRememberPreference('sales.credit-request.accessories.remember', true);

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
      key: 'seq',
      header: 'ลำดับ',
      width: '60px',
      align: 'center',
      render: (_: any, index?: number) => <span className="font-medium text-gray-500">{(index ?? 0) + 1}</span>
    },
    {
      key: 'code',
      header: 'รหัสสินค้า',
      width: '150px',
      render: (acc: any) => (
        <InputField hideLabel value={acc.code} onChange={(e) => updateAccessory(acc.id, 'code', e.target.value)} placeholder="รหัส" className="!h-[36px]" />
      )
    },
    {
      key: 'name',
      header: 'ชื่อสินค้า / รายละเอียด',
      render: (acc: any) => (
        <InputField hideLabel value={acc.name} onChange={(e) => updateAccessory(acc.id, 'name', e.target.value)} placeholder="รายละเอียดของแถม" className="!h-[36px]" />
      )
    },
    {
      key: 'qty',
      header: 'จำนวน',
      width: '120px',
      render: (acc: any) => (
        <UnitInput type="text" value={acc.qty} onChange={(e) => updateAccessory(acc.id, 'qty', e.target.value)} unit="ชิ้น" className="!h-[36px]" />
      )
    },
    {
      key: 'price',
      header: 'ราคาต่อหน่วย',
      width: '140px',
      render: (acc: any) => (
        <UnitInput type="text" value={acc.price === 0 || acc.price === '0' ? '' : acc.price} placeholder="0.00" onChange={(e) => updateAccessory(acc.id, 'price', e.target.value)} unit="บาท" className="!h-[36px]" />
      )
    },
    {
      key: 'total',
      header: 'ราคารวม',
      width: '140px',
      render: (acc: any) => (
        <UnitInput type="text" className="!bg-gray-50 font-bold text-gray-600 !h-[36px]" value={acc.total === 0 || acc.total === '0' ? '' : acc.total} readOnly unit="บาท" />
      )
    },
    ...(readOnly ? [] : [{
      key: 'actions',
      header: '',
      width: '60px',
      align: 'center',
      render: (acc: any) => (
        <button
          onClick={() => removeAccessory(acc.id)}
          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <FaTrash />
        </button>
      )
    }]) as any[]
  ], [readOnly, updateAccessory, removeAccessory]);

  const { visibleColumns: visibleAccessoryColumns, handleColumnOrderChange: handleAccessoryColumnOrderChange, columnPickerProps: accessoryColumnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: ACCESSORIES_ALL_COLUMN_KEYS,
      defaultVisibleKeys: ACCESSORIES_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['actions'],
      storageKey: 'sales.credit-request.accessories.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  return (
    <fieldset disabled={readOnly} className={`space-y-4 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-80 pointer-events-none grayscale-[0.2]' : ''}`}>
      
      <HistoryTable
        title="รายการของแถม"
        subtitle={`${accessories.length} รายการ`}
        icon={TbGift}
        headerActions={
          <div className="flex flex-wrap items-center gap-2">
            <FilterPanel
              variant="inline"
              searchTerm={tableFilterText}
              onSearchChange={setTableFilterText}
              searchPlaceholder="ค้นหา รหัสสินค้า, ชื่อสินค้า..."
              dateFrom=""
              dateTo=""
              onDateFromChange={() => undefined}
              onDateToChange={() => undefined}
              showDateInToolbar={false}
              checkboxSections={[]}
              onReset={() => setTableFilterText('')}
              dropdownId="credit-request-accessories-filter-dropdown"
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
        }
        data={filteredAccessories}
        visibleColumns={visibleAccessoryColumns}
        onColumnOrderChange={handleAccessoryColumnOrderChange}
        nonSortableKeys={ACCESSORIES_ALL_COLUMN_KEYS}
        emptyMessage={tableFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ไม่มีข้อมูลรายการของแถม'}
      />

    </fieldset>
  );
};
