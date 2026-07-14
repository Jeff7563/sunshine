import { SectionTitle } from '@/components';
import React, { useCallback, useMemo, useState } from 'react';
import { TbTrash, TbPlus } from 'react-icons/tb';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';

export interface DepositPart {
  id: string;
  part_code: string;
  part_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface DepositPartsTableProps {
  parts: DepositPart[];
  onChange: (parts: DepositPart[]) => void;
}

const DEPOSIT_PARTS_ALL_COLUMN_KEYS = ['part_code', 'part_name', 'quantity', 'unit_price', 'total_price', 'tools'];
const DEPOSIT_PARTS_DEFAULT_VISIBLE_KEYS = [...DEPOSIT_PARTS_ALL_COLUMN_KEYS];

export const DepositPartsTable: React.FC<DepositPartsTableProps> = ({ parts, onChange }) => {
  const handleDelete = useCallback((id: string) => {
    onChange(parts.filter(p => p.id !== id));
  }, [parts, onChange]);

  const handleAdd = () => {
    const newPart: DepositPart = {
      id: `p${Date.now()}`,
      part_code: '',
      part_name: '',
      quantity: 1,
      unit_price: 0,
      total_price: 0
    };
    onChange([...parts, newPart]);
  };

  const handleChange = useCallback((id: string, field: keyof DepositPart, value: string | number) => {
    onChange(parts.map(p => {
      if (p.id === id) {
        const updated = { ...p, [field]: value };
        // Recalculate total if qty or price changes
        if (field === 'quantity' || field === 'unit_price') {
          updated.total_price = (Number(updated.quantity) || 0) * (Number(updated.unit_price) || 0);
        }
        return updated;
      }
      return p;
    }));
  }, [parts, onChange]);

  const [tableFilterText, setTableFilterText] = useState('');
  const rememberPreferences = useRememberPreference('sales.deposit-receipt.parts.remember', true);

  const filteredParts = useMemo(() => {
    if (!tableFilterText) return parts;
    const searchStr = tableFilterText.toLowerCase();
    return parts.filter((p) =>
      (p.part_code || '').toLowerCase().includes(searchStr) ||
      (p.part_name || '').toLowerCase().includes(searchStr),
    );
  }, [parts, tableFilterText]);

  const partColumnDefs = useMemo(
    () => [
      {
        key: 'part_code',
        header: 'รหัสอะไหล่',
        width: '12rem',
        render: (part: DepositPart) => (
          <input
            type="text"
            value={part.part_code}
            onChange={e => handleChange(part.id, 'part_code', e.target.value)}
            placeholder="เช่น PT-001"
            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 uppercase font-mono"
          />
        ),
      },
      {
        key: 'part_name',
        header: 'ชื่ออะไหล่',
        render: (part: DepositPart) => (
          <input
            type="text"
            value={part.part_name}
            onChange={e => handleChange(part.id, 'part_name', e.target.value)}
            placeholder="ระบุชื่ออะไหล่"
            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50"
          />
        ),
      },
      {
        key: 'quantity',
        header: 'จำนวน',
        align: 'right' as const,
        width: '6rem',
        render: (part: DepositPart) => (
          <input
            type="text"
            inputMode="numeric"
            value={part.quantity || ''}
            onChange={e => {
              const val = e.target.value.replace(/[^0-9.]/g, '');
              handleChange(part.id, 'quantity', Number(val));
            }}
            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-right"
          />
        ),
      },
      {
        key: 'unit_price',
        header: 'ราคาขาย',
        align: 'right' as const,
        width: '8rem',
        render: (part: DepositPart) => (
          <input
            type="text"
            inputMode="numeric"
            value={part.unit_price || ''}
            onChange={e => {
              const val = e.target.value.replace(/[^0-9.]/g, '');
              handleChange(part.id, 'unit_price', Number(val));
            }}
            className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-right"
          />
        ),
      },
      {
        key: 'total_price',
        header: 'รวม',
        align: 'right' as const,
        width: '8rem',
        render: (part: DepositPart) => (
          <span className="font-semibold text-gray-800">
            {part.total_price.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        ),
      },
      {
        key: 'tools',
        header: '',
        align: 'center' as const,
        width: '4rem',
        render: (part: DepositPart) => (
          <button
            onClick={() => handleDelete(part.id)}
            className="text-gray-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 transition-colors inline-flex"
            title="ลบรายการ"
          >
            <TbTrash size={18} />
          </button>
        ),
      },
    ],
    [handleChange, handleDelete],
  );

  const { visibleColumns: visiblePartColumns, handleColumnOrderChange: handlePartColumnOrderChange, columnPickerProps: partColumnPickerProps } = useStockTableColumns(
    partColumnDefs,
    {
      allKeys: DEPOSIT_PARTS_ALL_COLUMN_KEYS,
      defaultVisibleKeys: DEPOSIT_PARTS_DEFAULT_VISIBLE_KEYS,
      storageKey: 'sales.deposit-receipt.parts.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  return (
    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white mt-4">
      <div className="bg-primary-50/50 p-4 border-b border-gray-200 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <SectionTitle as="h3" className="font-semibold text-primary-800">รายการอะไหล่</SectionTitle>

        <div className="flex flex-wrap items-center gap-2">
          <FilterPanel
            variant="inline"
            searchTerm={tableFilterText}
            onSearchChange={setTableFilterText}
            searchPlaceholder="ค้นหา รหัสอะไหล่, ชื่ออะไหล่..."
            dateFrom=""
            dateTo=""
            onDateFromChange={() => undefined}
            onDateToChange={() => undefined}
            showDateInToolbar={false}
            checkboxSections={[]}
            onReset={() => setTableFilterText('')}
            dropdownId="sales-deposit-receipt-parts-filter-dropdown"
            rememberOptions={{
              enabled: rememberPreferences.enabled,
              onChange: rememberPreferences.setEnabled,
              label: 'จำค่าคอลัมน์ของหน้านี้',
            }}
            extraActions={
              <ColumnPicker
                {...partColumnPickerProps}
                rememberOptions={{
                  enabled: rememberPreferences.enabled,
                  onChange: rememberPreferences.setEnabled,
                  label: 'จำค่าคอลัมน์ของหน้านี้',
                }}
              />
            }
          />
          <button
            onClick={handleAdd}
            className="text-xs font-bold text-primary-600 bg-primary-100 hover:bg-primary-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shrink-0"
          >
            <TbPlus size={14} /> เพิ่มรายการ
          </button>
        </div>
      </div>

      <HistoryTable
        data={filteredParts}
        visibleColumns={visiblePartColumns}
        onColumnOrderChange={handlePartColumnOrderChange}
        nonSortableKeys={DEPOSIT_PARTS_ALL_COLUMN_KEYS}
        emptyMessage='ไม่มีรายการอะไหล่ กดปุ่ม "เพิ่มรายการ" ด้านบนเพื่อเลือกอะไหล่'
      />
    </div>
  );
};
