import { useMemo } from 'react';
import InputField from '@/components/forms/InputField';
import Button from '@/components/forms/Button';
import { FaPlus, FaEraser } from 'react-icons/fa6';
import { TbGift } from 'react-icons/tb';
import type { SalesAccessoryItem } from '../../../type';
import {
  INST_INLINE_INPUT,
  INST_TAB_ROOT,
  INST_SECTION_TITLE,
} from '../installmentFormStyles';

const GIFT_TYPE_OPTIONS = [
  { value: 'I', label: 'I' },
  { value: 'E', label: 'E' },
] as const;

const fmt = (n: number) =>
  n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const rowNetValue = (
  acc: SalesAccessoryItem,
  taxRate: number,
  vatType: 'inclusive' | 'exclusive',
) => {
  const gross = Number(acc.quantity ?? 0) * Number(acc.unit_price ?? 0) - Number(acc.discount ?? 0);
  if (gross <= 0) return 0;
  if (vatType === 'inclusive') return gross / (1 + taxRate / 100);
  return gross;
};

export const AccessoriesTab = ({
  formData,
  setField,
  addAccessory,
  removeSelectedAccessory,
  accessorySummary,
  selectedAccessoryId,
  setSelectedAccessoryId,
}: any) => {
  const accessories: SalesAccessoryItem[] = formData.accessories ?? [];
  const taxRate = formData.tax_rate ?? 7;
  const vatType: 'inclusive' | 'exclusive' = formData.vatType ?? 'inclusive';

  const updateAccessory = (
    index: number,
    field: keyof SalesAccessoryItem,
    value: SalesAccessoryItem[keyof SalesAccessoryItem],
  ) => {
    const updated = accessories.map((row, i) =>
      i === index ? { ...row, [field]: value } : row,
    );
    setField('accessories', updated);
  };

  const rowValues = useMemo(
    () => accessories.map((acc) => rowNetValue(acc, taxRate, vatType)),
    [accessories, taxRate, vatType],
  );

  return (
    <div className={INST_TAB_ROOT}>
      <h3 className={INST_SECTION_TITLE}>อุปกรณ์ + ของแถม</h3>

      <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm w-fit text-sm">
        <div className="px-4 py-2 text-sm font-semibold text-gray-700 whitespace-nowrap">
          รวมส่วนลด+ของแถมจริง
        </div>
        <div className="px-4 py-2 text-sm font-bold text-gray-900 bg-[#a5f3fc] min-w-[120px] text-right tabular-nums">
          {fmt(accessorySummary.totalDiscountAndGift)}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 shadow-sm bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {[
                'รหัสอุปกรณ์',
                'ชื่ออุปกรณ์',
                'แถม (Y/N)',
                'จำนวน',
                'ราคาขาย/หน่วย',
                'ส่วนลด (บาท)',
                'มูลค่าสินค้า',
                'ประเภทของแถม',
              ].map((h) => (
                <th key={h} className="px-2 py-2 text-left whitespace-nowrap">
                  <span className="text-xs font-semibold text-slate-600">{h}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {accessories.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-gray-400">
                  <TbGift className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <span className="text-sm font-medium">ยังไม่มีรายการอุปกรณ์</span>
                </td>
              </tr>
            ) : (
              accessories.map((acc, index) => (
                <tr
                  key={acc.id}
                  onClick={() => setSelectedAccessoryId(acc.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedAccessoryId === acc.id
                      ? 'bg-primary-50/60 ring-1 ring-inset ring-primary-200'
                      : 'hover:bg-gray-50/50'
                  } ${acc.source === 'external' ? 'border-l-2 border-l-fuchsia-500' : 'border-l-2 border-l-indigo-500'}`}
                >
                  <td className="px-2 py-1.5 w-28">
                    <input
                      type="text"
                      value={acc.code}
                      onChange={(e) => updateAccessory(index, 'code', e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="รหัส"
                      className={INST_INLINE_INPUT}
                    />
                  </td>
                  <td className="px-2 py-1.5 min-w-[140px]">
                    <input
                      type="text"
                      value={acc.name}
                      onChange={(e) => updateAccessory(index, 'name', e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      placeholder="ชื่ออุปกรณ์"
                      className={INST_INLINE_INPUT}
                    />
                  </td>
                  <td className="px-2 py-1.5 w-20">
                    <select
                      value={acc.is_gift}
                      onChange={(e) =>
                        updateAccessory(index, 'is_gift', e.target.value as SalesAccessoryItem['is_gift'])
                      }
                      onClick={(e) => e.stopPropagation()}
                      aria-label="แถม (Y/N)"
                      className={INST_INLINE_INPUT}
                    >
                      <option value="N">N</option>
                      <option value="Y">Y</option>
                      <option value="A">A</option>
                    </select>
                  </td>
                  <td className="px-2 py-1.5 w-16">
                    <input
                      type="text"
                      value={acc.quantity}
                      onChange={(e) =>
                        updateAccessory(
                          index,
                          'quantity',
                          Number(e.target.value.replace(/[^0-9.]/g, '')) || 0,
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                      aria-label="จำนวน"
                      placeholder="0"
                      className={`${INST_INLINE_INPUT} text-center`}
                    />
                  </td>
                  <td className="px-2 py-1.5 w-24">
                    <input
                      type="text"
                      value={acc.unit_price}
                      onChange={(e) =>
                        updateAccessory(
                          index,
                          'unit_price',
                          Number(e.target.value.replace(/[^0-9.]/g, '')) || 0,
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                      aria-label="ราคาขาย/หน่วย"
                      placeholder="0"
                      className={`${INST_INLINE_INPUT} text-right`}
                    />
                  </td>
                  <td className="px-2 py-1.5 w-20">
                    <input
                      type="text"
                      value={acc.discount}
                      onChange={(e) =>
                        updateAccessory(
                          index,
                          'discount',
                          Number(e.target.value.replace(/[^0-9.]/g, '')) || 0,
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                      aria-label="ส่วนลด (บาท)"
                      placeholder="0"
                      className={`${INST_INLINE_INPUT} text-right`}
                    />
                  </td>
                  <td className="px-2 py-1.5 w-24 text-right tabular-nums text-sm text-gray-800">
                    {fmt(rowValues[index] ?? 0)}
                  </td>
                  <td className="px-2 py-1.5 w-20">
                    <select
                      value={acc.gift_type ?? (acc.source === 'external' ? 'E' : 'I')}
                      onChange={(e) => updateAccessory(index, 'gift_type', e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label="ประเภทของแถม"
                      className={`${INST_INLINE_INPUT} text-center uppercase`}
                    >
                      {GIFT_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 pt-2">
        <div className="flex flex-col gap-2 shrink-0">
          <Button variant="primary" size="sm" icon={FaPlus} onClick={() => addAccessory('internal')}>
            เพิ่มรายการภายใน
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={FaPlus}
            onClick={() => addAccessory('external')}
            className="text-[#1e3a8a] border-[#1e3a8a]/20"
          >
            เพิ่มรายการภายนอก
          </Button>
          <Button variant="outline" size="sm" icon={FaEraser} onClick={removeSelectedAccessory}>
            ลบรายการ
          </Button>
        </div>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <InputField
              label="มูลค่าของแถม"
              value={fmt(accessorySummary.giftNet)}
              readOnly
              className="!h-[38px] bg-slate-50 text-right tabular-nums text-sm"
            />
            <InputField
              label="ภาษีของแถม"
              value={fmt(accessorySummary.giftVat)}
              readOnly
              className="!h-[38px] bg-slate-50 text-right tabular-nums text-sm"
            />
            <InputField
              label="ราคาของแถม"
              value={fmt(accessorySummary.giftPrice)}
              readOnly
              className="!h-[38px] bg-[#a5f3fc]/40 text-right tabular-nums text-sm font-semibold"
            />
          </div>
          <div className="space-y-2">
            <InputField
              label="มูลค่าอุปกรณ์"
              value={fmt(accessorySummary.equipmentNet)}
              readOnly
              className="!h-[38px] bg-slate-50 text-right tabular-nums text-sm"
            />
            <InputField
              label="ภาษีอุปกรณ์"
              value={fmt(accessorySummary.equipmentVat)}
              readOnly
              className="!h-[38px] bg-slate-50 text-right tabular-nums text-sm"
            />
            <InputField
              label="ราคาอุปกรณ์"
              value={fmt(accessorySummary.equipmentPrice)}
              readOnly
              className="!h-[38px] bg-slate-50 text-right tabular-nums text-sm font-semibold"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
