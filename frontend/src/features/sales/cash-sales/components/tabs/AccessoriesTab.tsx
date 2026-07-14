import { useCallback, useEffect, useMemo, useState } from 'react';
import { TbGift, TbSearch } from 'react-icons/tb';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { Button, SectionTitle } from '@/components';
import { FormField as Field, InputField, LookupModal } from '@/components/forms';
import { usePdMasterAccessory } from '@/regionAPI/pd';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';

const selectCls =
  'w-full h-10 rounded-lg border border-gray-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 bg-white';

export interface CashAccessoryRow {
  id: number;
  code: string;
  name: string;
  qty: number | string;
  priceLevel1: number | string;
  total: number | string;
}

const getMaxPieces = (vehicleType: string, familyLimit: string) => {
  if (vehicleType === 'auto_bigbike') return 5;
  if (vehicleType === 'family') return Number(familyLimit) || 0;
  return 0;
};

const createEmptyRow = (): CashAccessoryRow => ({
  id: Date.now(),
  code: '',
  name: '',
  qty: 1,
  priceLevel1: 0,
  total: 0,
});

const CASH_ACCESSORY_ALL_COLUMN_KEYS = ['seq', 'code', 'name', 'qty', 'priceLevel1', 'total', 'actions'];
const CASH_ACCESSORY_DEFAULT_VISIBLE_KEYS = [...CASH_ACCESSORY_ALL_COLUMN_KEYS];

export const AccessoriesTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;
  const [productLookupOpen, setProductLookupOpen] = useState(false);
  const [lookupTargetId, setLookupTargetId] = useState<number | null>(null);

  const { data: accessoriesData, loadData: loadAccessories } = usePdMasterAccessory();

  useEffect(() => {
    loadAccessories();
  }, [loadAccessories]);

  const accessories: CashAccessoryRow[] = formData.accessories || [];
  const vehicleType = String(formData.giftVehicleType || '');
  const familyLimit = String(formData.giftFamilyLimit || '');
  const maxPieces = getMaxPieces(vehicleType, familyLimit);
  const canAddMore = maxPieces === 0 || accessories.length < maxPieces;
  const categoryReady =
    vehicleType === 'auto_bigbike' || (vehicleType === 'family' && familyLimit !== '');

  const updateAccessories = (next: CashAccessoryRow[]) => {
    setField('accessories', next);
  };

  const addEmptyRow = () => {
    if (!canAddMore) return;
    updateAccessories([...accessories, createEmptyRow()]);
  };

  const removeAccessory = useCallback((id: number) => {
    setField('accessories', (formData.accessories || []).filter((a: CashAccessoryRow) => a.id !== id));
  }, [formData.accessories, setField]);

  const updateAccessory = useCallback((id: number, field: keyof CashAccessoryRow, value: unknown) => {
    setField(
      'accessories',
      (formData.accessories || []).map((a: CashAccessoryRow) => {
        if (a.id !== id) return a;
        const next = { ...a, [field]: value } as CashAccessoryRow;
        if (field === 'qty' || field === 'priceLevel1') {
          next.total = (Number(next.qty) || 0) * (Number(next.priceLevel1) || 0);
        }
        return next;
      }),
    );
  }, [formData.accessories, setField]);

  const [tableFilterText, setTableFilterText] = useState('');
  const rememberPreferences = useRememberPreference('sales.cash-request.accessories.remember', true);

  const filteredAccessories = useMemo(() => {
    const rows: CashAccessoryRow[] = formData.accessories || [];
    if (!tableFilterText) return rows;
    const searchStr = tableFilterText.toLowerCase();
    return rows.filter((a) =>
      (a.code || '').toLowerCase().includes(searchStr) ||
      (a.name || '').toLowerCase().includes(searchStr),
    );
  }, [formData.accessories, tableFilterText]);

  const applyProduct = (row: any) => {
    if (lookupTargetId != null) {
      updateAccessories(
        accessories.map((a) => {
          if (a.id !== lookupTargetId) return a;
          const qty = Number(a.qty) || 1;
          const price = row.priceLevel1;
          return {
            ...a,
            code: row.code,
            name: row.name,
            priceLevel1: price,
            total: qty * price,
          };
        }),
      );
    } else {
      if (!canAddMore) return;
      updateAccessories([
        ...accessories,
        {
          id: Date.now(),
          code: row.code,
          name: row.name,
          qty: 1,
          priceLevel1: row.priceLevel1,
          total: row.priceLevel1,
        },
      ]);
    }
    setProductLookupOpen(false);
    setLookupTargetId(null);
  };

  const openProductLookup = useCallback((rowId?: number) => {
    setLookupTargetId(rowId ?? null);
    setProductLookupOpen(true);
  }, []);

  const totalGiftValue = useMemo(
    () => accessories.reduce((sum, a) => sum + (Number(a.total) || 0), 0),
    [accessories],
  );

  const columnDefs: any[] = useMemo(() => [
    {
      key: 'seq',
      header: 'ลำดับ',
      width: '60px',
      align: 'center' as const,
      render: (_: CashAccessoryRow, index?: number) => <span className="font-medium text-gray-500">{(index ?? 0) + 1}</span>,
    },
    {
      key: 'code',
      header: 'รหัสสินค้า',
      width: '160px',
      render: (acc: CashAccessoryRow) => (
        <div className="flex gap-1">
          <InputField
            hideLabel
            value={acc.code}
            onChange={(e) => updateAccessory(acc.id, 'code', e.target.value)}
            placeholder="รหัส"
            className="!h-[36px]"
          />
          {!readOnly && (
            <button
              type="button"
              onClick={() => openProductLookup(acc.id)}
              className="shrink-0 w-9 h-9 rounded-lg border border-primary-200 bg-primary-50 text-primary-600 hover:bg-primary-100 flex items-center justify-center"
            >
              <TbSearch size={16} />
            </button>
          )}
        </div>
      ),
    },
    {
      key: 'name',
      header: 'ชื่อ',
      render: (acc: CashAccessoryRow) => (
        <InputField
          hideLabel
          value={acc.name}
          onChange={(e) => updateAccessory(acc.id, 'name', e.target.value)}
          placeholder="ชื่อของแถม"
          className="!h-[36px]"
        />
      ),
    },
    {
      key: 'qty',
      header: 'จำนวน',
      width: '110px',
      render: (acc: CashAccessoryRow) => (
        <InputField
          hideLabel
          type="text"
          value={acc.qty}
          onChange={(e) => updateAccessory(acc.id, 'qty', e.target.value)}
          className="!h-[36px]"
        />
      ),
    },
    {
      key: 'priceLevel1',
      header: 'ราคาขายระดับ1',
      width: '150px',
      render: (acc: CashAccessoryRow) => (
        <InputField
          hideLabel
          type="text"
          value={acc.priceLevel1}
          onChange={(e) => updateAccessory(acc.id, 'priceLevel1', e.target.value)}
          className="!h-[36px]"
        />
      ),
    },
    {
      key: 'total',
      header: 'ราคารวม',
      width: '130px',
      render: (acc: CashAccessoryRow) => (
        <InputField
          hideLabel
          type="text"
          className="!bg-gray-50 font-normal text-gray-600 !h-[36px]"
          value={acc.total}
          readOnly
        />
      ),
    },
    ...(readOnly
      ? []
      : ([
          {
            key: 'actions',
            header: '',
            width: '60px',
            align: 'center' as const,
            render: (acc: CashAccessoryRow) => (
              <button
                type="button"
                onClick={() => removeAccessory(acc.id)}
                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <FaTrash />
              </button>
            ),
          },
        ] as any[])),
  ], [readOnly, updateAccessory, removeAccessory, openProductLookup]);

  const { visibleColumns: visibleAccessoryColumns, handleColumnOrderChange: handleAccessoryColumnOrderChange, columnPickerProps: accessoryColumnPickerProps } = useStockTableColumns(
    columnDefs,
    {
      allKeys: CASH_ACCESSORY_ALL_COLUMN_KEYS,
      defaultVisibleKeys: CASH_ACCESSORY_DEFAULT_VISIBLE_KEYS,
      pinnedKeys: ['actions'],
      storageKey: 'sales.cash-request.accessories.columns',
      persistenceEnabled: rememberPreferences.enabled,
    },
  );

  return (
    <fieldset
      disabled={readOnly}
      className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90 pointer-events-none grayscale-[0.2]' : ''}`}
    >
      <SectionTitle as="h3" className="text-base font-bold text-gray-800 flex items-center gap-2">
        <TbGift className="text-primary-500" size={20} />
        ของแถม
      </SectionTitle>

      {/* หมวดของแถมตามประเภทรถ — เลือกของเองได้ */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
        <div>
          <p className="text-sm font-bold text-slate-700">หมวดของแถมตามประเภทรถ</p>
          <p className="text-xs text-slate-500 mt-1">
            เลือกประเภทรถและจำนวนชิ้นที่แถมได้ จากนั้นเลือกรายการของแถมเองในตารางด้านล่าง
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="ประเภทรถ">
            <select
              className={selectCls}
              value={vehicleType}
              onChange={(e) => {
                setField('giftVehicleType', e.target.value);
                if (e.target.value !== 'family') {
                  setField('giftFamilyLimit', '');
                }
              }}
            >
              <option value="">เลือกประเภทรถ...</option>
              <option value="family">รถครอบครัว</option>
              <option value="auto_bigbike">รถออโต้ / บิ๊กไบค์</option>
            </select>
          </Field>

          {vehicleType === 'family' && (
            <Field label="จำนวนชิ้นที่แถมได้">
              <select
                className={selectCls}
                value={familyLimit}
                onChange={(e) => setField('giftFamilyLimit', e.target.value)}
              >
                <option value="">เลือก...</option>
                <option value="7">7 ชิ้น</option>
                <option value="2">2 ชิ้น</option>
              </select>
            </Field>
          )}

          {vehicleType === 'auto_bigbike' && (
            <Field label="จำนวนชิ้นที่แถมได้">
              <div className="h-10 px-3 flex items-center rounded-lg border border-gray-200 bg-white text-sm font-semibold text-slate-700">
                5 ชิ้น (กำหนด)
              </div>
            </Field>
          )}

          {maxPieces > 0 && (
            <Field label="สถานะรายการ">
              <div className="h-10 px-3 flex items-center rounded-lg border border-primary-200 bg-primary-50 text-sm font-semibold text-primary-700">
                {accessories.length} / {maxPieces} ชิ้น
              </div>
            </Field>
          )}
        </div>
      </div>

      {/* ค่าพามา — เงินที่จ่ายให้คนพามาซื้อ */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
        <div>
          <p className="text-sm font-bold text-slate-700">ค่าพามา</p>
          <p className="text-xs text-slate-500 mt-1">จำนวนเงินที่จ่ายให้คนที่พามาซื้อ (ถ้าไม่มีไม่ต้องกรอก)</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="มีค่าพามาหรือไม่">
            <select
              className={selectCls}
              value={formData.bringAlongFeeHas || 'no'}
              onChange={(e) => {
                setField('bringAlongFeeHas', e.target.value);
                if (e.target.value !== 'yes') {
                  setField('bringAlongFeeAmount', '');
                }
              }}
            >
              <option value="no">ไม่มี</option>
              <option value="yes">มี</option>
            </select>
          </Field>
          {formData.bringAlongFeeHas === 'yes' && (
            <Field label="จำนวนเงินที่จ่าย (บาท)" required>
              <InputField
                hideLabel
                type="text"
                value={String(formData.bringAlongFeeAmount ?? '')}
                onChange={(e) => setField('bringAlongFeeAmount', e.target.value)}
                placeholder="0.00"
              />
            </Field>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-slate-700">รายการของแถม</span>
          <span className="text-xs font-bold text-primary-600 bg-primary-50 border border-primary-100 px-2.5 py-1 rounded-lg">
            {accessories.length} รายการ
          </span>
          <span className="text-xs text-slate-500">
            รวม {totalGiftValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FilterPanel
            variant="inline"
            searchTerm={tableFilterText}
            onSearchChange={setTableFilterText}
            searchPlaceholder="ค้นหา รหัสสินค้า, ชื่อ..."
            dateFrom=""
            dateTo=""
            onDateFromChange={() => undefined}
            onDateToChange={() => undefined}
            showDateInToolbar={false}
            checkboxSections={[]}
            onReset={() => setTableFilterText('')}
            dropdownId="cash-request-accessories-filter-dropdown"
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
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={FaPlus}
                onClick={addEmptyRow}
                disabled={!categoryReady || !canAddMore}
              >
                เพิ่มรายการว่าง
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={TbSearch}
                onClick={() => openProductLookup()}
                disabled={!categoryReady || !canAddMore}
              >
                เพิ่มด้วยรหัสสินค้า
              </Button>
            </div>
          )}
        </div>
      </div>

      {!categoryReady && (
        <p className="text-xs text-slate-500">กรุณาเลือกประเภทรถและจำนวนชิ้นที่แถมได้ก่อนเพิ่มรายการ</p>
      )}

      {maxPieces > 0 && accessories.length >= maxPieces && (
        <p className="text-xs text-amber-600 font-medium">
          ครบจำนวนชิ้นที่กำหนดแล้ว ({maxPieces} ชิ้น)
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <HistoryTable
          data={filteredAccessories}
          visibleColumns={visibleAccessoryColumns}
          onColumnOrderChange={handleAccessoryColumnOrderChange}
          nonSortableKeys={CASH_ACCESSORY_ALL_COLUMN_KEYS}
          emptyMessage={
            <span className="italic text-gray-400">
              {tableFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ยังไม่มีรายการ — เลือกประเภทรถแล้วเพิ่มของแถมเองในตาราง'}
            </span>
          }
        />
      </div>

      <LookupModal
        open={productLookupOpen}
        title="ค้นหารหัสสินค้าของแถม"
        columns={[
          { key: 'code', label: 'รหัสสินค้า', width: '30%' },
          { key: 'name', label: 'ชื่อ', width: '50%' },
          { key: 'priceLevel1Display', label: 'ราคาขายระดับ1', width: '20%' },
        ]}
        data={accessoriesData?.map((p) => ({
          code: p.product_code,
          name: p.product_code,
          priceLevel1: 0,
          priceLevel1Display: '0.00',
        })) || []}
        onSelect={(row) => applyProduct(row)}
        onClose={() => {
          setProductLookupOpen(false);
          setLookupTargetId(null);
        }}
        lazy={false}
      />
    </fieldset>
  );
};
