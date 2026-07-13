import { TbPlus, TbTrash } from 'react-icons/tb';
import { Button, DataGrid } from '@/components';
import { BodyText } from '@/components/data-display/Typography';
import type { ReceiveAccessoryItem } from '@/regionAPI/st/st_stock_receive/types';
import {
  StockColumnPicker,
  useStockTableColumns,
} from '@/features/stock/components/dashboard';
import type { StockTableColumnDef } from '@/features/stock/components/dashboard';

type Props = {
  accessories: ReceiveAccessoryItem[];
  onChange: (items: ReceiveAccessoryItem[]) => void;
  isReadOnly?: boolean;
};

const ACCESSORY_ALL_COLUMN_KEYS = ['code', 'name', 'price', 'quantity', 'actions'];
const ACCESSORY_DEFAULT_VISIBLE_KEYS = [...ACCESSORY_ALL_COLUMN_KEYS];

const emptyRow = (): ReceiveAccessoryItem => ({
  id: Date.now(),
  code: '',
  name: '',
  price: 0,
  quantity: 1,
  includeName: true,
});

const VehicleAccessoriesTable = ({ accessories, onChange, isReadOnly = false }: Props) => {
  const updateRow = (id: number, patch: Partial<ReceiveAccessoryItem>) => {
    onChange(accessories.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const removeRow = (id: number) => {
    onChange(accessories.filter((row) => row.id !== id));
  };

  const addRow = () => {
    onChange([...accessories, emptyRow()]);
  };

  const columnDefs: StockTableColumnDef<ReceiveAccessoryItem>[] = (() => {
    const cols: StockTableColumnDef<ReceiveAccessoryItem>[] = [
      {
        key: 'code',
        header: 'รหัส',
        width: '112px',
        render: (row) => (
          <input
            type="text"
            value={row.code}
            onChange={(e) => updateRow(row.id, { code: e.target.value })}
            readOnly={isReadOnly}
            placeholder="รหัส"
            className="w-full px-2 py-1.5 rounded border border-slate-200 text-xs outline-none focus:border-primary-400 disabled:bg-slate-50"
          />
        ),
      },
      {
        key: 'name',
        header: 'ชื่อ',
        width: '180px',
        render: (row) => (
          <div className="flex items-center gap-2">
            {!isReadOnly && (
              <label className="flex items-center gap-1 shrink-0 cursor-pointer" title="ใส่ชื่อ">
                <input
                  type="checkbox"
                  checked={row.includeName !== false}
                  onChange={(e) => updateRow(row.id, { includeName: e.target.checked })}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-primary-500"
                />
                <span className="text-[10px] text-slate-500">ชื่อ</span>
              </label>
            )}
            <input
              type="text"
              value={row.includeName === false ? '' : row.name}
              onChange={(e) => updateRow(row.id, { name: e.target.value })}
              readOnly={isReadOnly || row.includeName === false}
              placeholder={row.includeName === false ? '(ไม่ใส่ชื่อ)' : 'ชื่ออะไหล่'}
              className="flex-1 px-2 py-1.5 rounded border border-slate-200 text-xs outline-none focus:border-primary-400 disabled:bg-slate-50 disabled:text-slate-400"
            />
          </div>
        ),
      },
      {
        key: 'price',
        header: 'ราคา',
        align: 'right',
        width: '112px',
        render: (row) => (
          <input
            type="number"
            min={0}
            step="0.01"
            value={row.price || ''}
            onChange={(e) => updateRow(row.id, { price: parseFloat(e.target.value) || 0 })}
            readOnly={isReadOnly}
            className="w-full px-2 py-1.5 rounded border border-slate-200 text-xs text-right outline-none focus:border-primary-400 disabled:bg-slate-50"
          />
        ),
      },
      {
        key: 'quantity',
        header: 'จำนวน',
        align: 'right',
        width: '96px',
        render: (row) => (
          <input
            type="number"
            min={1}
            value={row.quantity || ''}
            onChange={(e) => updateRow(row.id, { quantity: parseInt(e.target.value, 10) || 1 })}
            readOnly={isReadOnly}
            className="w-full px-2 py-1.5 rounded border border-slate-200 text-xs text-right outline-none focus:border-primary-400 disabled:bg-slate-50"
          />
        ),
      },
    ];

    if (!isReadOnly) {
      cols.push({
        key: 'actions',
        header: '',
        align: 'center',
        width: '48px',
        sortable: false,
        render: (row) => (
          <button
            type="button"
            onClick={() => removeRow(row.id)}
            className="p-1 text-rose-500 hover:bg-rose-50 rounded"
          >
            <TbTrash size={14} />
          </button>
        ),
      });
    }

    return cols;
  })();

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: isReadOnly ? ACCESSORY_ALL_COLUMN_KEYS.filter((k) => k !== 'actions') : ACCESSORY_ALL_COLUMN_KEYS,
      defaultVisibleKeys: isReadOnly ? ACCESSORY_DEFAULT_VISIBLE_KEYS.filter((k) => k !== 'actions') : ACCESSORY_DEFAULT_VISIBLE_KEYS,
      storageKey: 'stock.receive.accessories.columns',
    },
  );

  return (
    <div className="mt-4 border border-slate-200 rounded-xl overflow-hidden bg-white">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
        <div>
          <BodyText as="h4" className="text-sm font-bold text-slate-800">อะไหล่ตกแต่ง</BodyText>
          <BodyText as="p" className="text-[11px] text-slate-500 mt-0.5">บันทึกอะไหล่ตกแต่งที่มากับรถคันนี้</BodyText>
        </div>
        <div className="flex items-center gap-2">
          <StockColumnPicker {...columnPickerProps} layout="triple" />
          {!isReadOnly && (
            <Button variant="outline" size="sm" icon={TbPlus} onClick={addRow} className="h-8 text-xs">
              เพิ่มรายการ
            </Button>
          )}
        </div>
      </div>
      <DataGrid<ReceiveAccessoryItem>
        columns={visibleColumns}
        data={accessories}
        enableColumnReorder
        onColumnOrderChange={handleColumnOrderChange}
        emptyMessage="ยังไม่มีอะไหล่ตกแต่ง — กดเพิ่มรายการเพื่อบันทึก"
      />
    </div>
  );
};

export default VehicleAccessoriesTable;
