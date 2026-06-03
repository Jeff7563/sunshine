import React, { useMemo, useState } from 'react';
import { FormSection } from '@/components'
import { FormField as Field } from '@/components/forms';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { TbTool } from 'react-icons/tb';
import { inputCls } from '../../../../components/SalesUI';

export const AccessoriesTab = ({
  formData,
  newAcc,
  setNewAcc,
  addAccessory,
  removeAccessory
}: any) => {
  const [selectedAccessoryId, setSelectedAccessoryId] = useState<number | null>(null);

  const accessories = formData.accessories ?? [];

  const formatGiftType = (value: 'Y' | 'N' | 'A') => {
    if (value === 'Y') return 'ใช่';
    if (value === 'N') return 'ไม่ใช่';
    return 'ซื้อเพิ่ม';
  };

  const formatStatus = (value: 'internal' | 'external') => {
    return value === 'internal' ? 'ใน' : 'นอก';
  };

  const summary = useMemo(() => {
    const giftTotal = accessories
      .filter((acc: any) => acc.is_gift === 'Y')
      .reduce((sum: number, acc: any) => sum + (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0) - Number(acc.discount ?? 0)), 0);
    const giftVat = giftTotal * 0.07;
    const nonGiftTotal = accessories
      .filter((acc: any) => acc.is_gift !== 'Y')
      .reduce((sum: number, acc: any) => sum + (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0) - Number(acc.discount ?? 0)), 0);
    const paidOnBehalf = accessories
      .filter((acc: any) => acc.source === 'external')
      .reduce((sum: number, acc: any) => sum + (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0) - Number(acc.discount ?? 0)), 0);
    const accessoryTotal = accessories
      .reduce((sum: number, acc: any) => sum + (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0) - Number(acc.discount ?? 0)), 0);

    return {
      giftTotal,
      giftVat,
      nonGiftTotal,
      paidOnBehalf,
      accessoryTotal,
      grandTotal: accessoryTotal + giftVat,
    };
  }, [accessories]);

  const canAddAccessory = Boolean(newAcc?.code?.trim() && newAcc?.name?.trim());

  const handleRemoveSelected = () => {
    if (selectedAccessoryId == null) {
      return;
    }

    removeAccessory(selectedAccessoryId);
    setSelectedAccessoryId(null);
  };

  const summaryFields = [
    { label: 'มูลค่าของแถม', value: summary.giftTotal, tone: 'text-slate-800 bg-slate-100' },
    { label: 'ภาษีของแถม', value: summary.giftVat, tone: 'text-slate-800 bg-slate-100' },
    { label: 'รวมของแถม', value: summary.giftTotal + summary.giftVat, tone: 'text-slate-800 bg-slate-100' },
    { label: 'ยอดจ่ายแทนลูกค้า', value: summary.paidOnBehalf, tone: 'text-red-600 bg-cyan-100' },
    { label: 'ราคาอุปกรณ์', value: summary.nonGiftTotal, tone: 'text-slate-800 bg-slate-100' },
    { label: 'ราคารวมอุปกรณ์', value: summary.grandTotal, tone: 'text-orange-600 bg-yellow-100' },
  ];

  return (
    <>
      <FormSection title="อุปกรณ์ตกแต่งที่แถมให้ลูกค้า" cols={1} showDivider={false}>
        <div className="space-y-5">
          <div className="inline-flex items-center overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm">
            <div className="px-4 py-2 text-sm font-semibold text-slate-700">รวมมูลค่าอุปกรณ์และของแถม</div>
            <div className="min-w-36 bg-cyan-200 px-5 py-2 text-right text-xl font-black tabular-nums text-slate-900">
              {summary.accessoryTotal.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-300 bg-gradient-to-b from-slate-50 to-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-[160px_minmax(0,1fr)_120px_110px_140px_140px]">
              <Field label="รหัสอุปกรณ์">
                <input
                  type="text"
                  value={newAcc?.code ?? ''}
                  className={inputCls}
                  placeholder="FR005/0"
                  onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })}
                />
              </Field>
              <Field label="ชื่ออุปกรณ์">
                <input
                  type="text"
                  value={newAcc?.name ?? ''}
                  className={inputCls}
                  placeholder="ชื่ออุปกรณ์"
                  onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })}
                />
              </Field>
              <Field label="OPTION">
                <select
                  value={newAcc?.is_gift ?? 'N'}
                  className={inputCls}
                  onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' | 'A' })}
                >
                  <option value="Y">Y</option>
                  <option value="N">N</option>
                  <option value="A">A</option>
                </select>
              </Field>
              <Field label="จำนวน">
                <input
                  type="text"
                  value={String(newAcc?.quantity ?? 1)}
                  className={inputCls}
                  onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })}
                />
              </Field>
              <Field label="ราคาขาย/หน่วย">
                <input
                  type="text"
                  value={String(newAcc?.unit_price ?? 0)}
                  className={inputCls}
                  onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })}
                />
              </Field>
              <Field label="ส่วนลด (บาท)">
                <input
                  type="text"
                  value={String(newAcc?.discount ?? 0)}
                  className={inputCls}
                  onChange={(e) => setNewAcc({ ...newAcc, discount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })}
                />
              </Field>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-slate-700">
                  {['รหัสอุปกรณ์', 'ชื่ออุปกรณ์', 'OPTION', 'จำนวน', 'ราคาขาย/หน่วย', 'ส่วนลด (บาท)', 'ยอดเงินรวม', 'ณ.'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {accessories.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-500">
                      <div className="flex flex-col items-center gap-2">
                        <TbTool className="h-8 w-8 text-slate-300" />
                        <span>ยังไม่มีรายการอุปกรณ์ตกแต่ง</span>
                      </div>
                    </td>
                  </tr>
                )}
                {accessories.map((acc: any) => {
                  const total = Math.max(Number(acc.quantity ?? 0) * Number(acc.unit_price ?? 0) - Number(acc.discount ?? 0), 0);
                  const isSelected = selectedAccessoryId === acc.id;

                  return (
                    <tr
                      key={acc.id}
                      className={`cursor-pointer transition-colors ${isSelected ? 'bg-sky-100' : 'hover:bg-slate-50'}`}
                      onClick={() => setSelectedAccessoryId(acc.id)}
                    >
                      <td className="px-4 py-3 font-semibold text-blue-700">{acc.code}</td>
                      <td className="px-4 py-3 text-slate-700">{acc.name}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex min-w-12 items-center justify-center rounded bg-yellow-200 px-2 py-1 text-xs font-black text-slate-900">
                          {acc.is_gift ?? 'N'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-800">{Number(acc.quantity ?? 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-800">{Number(acc.unit_price ?? 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-800">{Number(acc.discount ?? 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums text-blue-700">{total.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700">{formatStatus(acc.source ?? 'internal')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-300 bg-slate-50 p-4">
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => addAccessory('internal')}
                  disabled={!canAddAccessory}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FaPlus className="h-3.5 w-3.5" />
                  เพิ่มรายการภายใน
                </button>
                <button
                  type="button"
                  onClick={() => addAccessory('external')}
                  disabled={!canAddAccessory}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FaPlus className="h-3.5 w-3.5" />
                  เพิ่มรายการภายนอก
                </button>
                <button
                  type="button"
                  onClick={handleRemoveSelected}
                  disabled={selectedAccessoryId == null}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <FaTrash className="h-3.5 w-3.5" />
                  ลบรายการ
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {summaryFields.map(({ label, value, tone }) => (
                <div key={label} className="grid grid-cols-[minmax(0,1fr)_140px] items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 shadow-sm">
                  <span className="text-sm font-semibold text-slate-700">{label}</span>
                  <div className={`rounded px-3 py-2 text-right text-xl font-black tabular-nums ${tone}`}>
                    {value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </FormSection>
    </>
  );
};
