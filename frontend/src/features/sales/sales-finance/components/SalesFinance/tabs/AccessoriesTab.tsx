import React from 'react';
import { FormSection } from '@/components'
import { InputField } from '@/components/forms'
import { NumField } from '../../../../components';
import { FormField as Field } from '@/components/forms';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { inputCls } from '../../../../components/SalesUI';

export const AccessoriesTab = ({
  formData, setField, newAcc, setNewAcc, addAccessory, removeAccessory
}: any) => {
  return (
    <>
      <FormSection title="อุปกรณ์ตกแต่งที่แถมให้ลูกค้า" cols={1} showDivider={false}>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['รหัสอุปกรณ์', 'ชื่ออุปกรณ์', 'แถม', 'จำนวน', 'ราคาต่อหน่วย', 'รวม', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(formData.accessories ?? []).map((acc: any, idx: any) => (
                <tr key={idx} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-4 py-3 font-medium text-gray-900">{acc.code}</td>
                  <td className="px-4 py-3 text-gray-600">{acc.name}</td>
                  <td className="px-4 py-3 text-center">
                    {acc.is_gift === 'Y' && <span className="text-green-500 font-bold">✓</span>}
                    {acc.is_gift === 'N' && <span className="text-red-500 font-bold">✗</span>}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{acc.quantity}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{acc.unit_price?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right tabular-nums font-medium text-blue-600">
                    {(acc.quantity * acc.unit_price).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button type="button" onClick={() => removeAccessory(idx)} className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                      <FaTrash className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              <tr className="bg-blue-50/30">
                <td colSpan={7} className="p-4">
                  <div className="flex flex-col sm:flex-row gap-3 items-end">
                    <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      <Field label="รหัสอุปกรณ์">
                        <input type="text" value={newAcc.code} className={inputCls} placeholder="ACC-001" onChange={(e) => setNewAcc({ ...newAcc, code: e.target.value })} />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="ชื่ออุปกรณ์">
                          <input type="text" value={newAcc.name} className={inputCls} placeholder="ชื่ออุปกรณ์" onChange={(e) => setNewAcc({ ...newAcc, name: e.target.value })} />
                        </Field>
                      </div>
                      <Field label="แถม">
                        <select value={newAcc.is_gift} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, is_gift: e.target.value as 'Y' | 'N' | 'A' })}>
                          <option value="Y">ใช่</option>
                          <option value="N">ไม่ใช่</option>
                          <option value="A">ซื้อเพิ่ม</option>
                        </select>
                      </Field>
                      <Field label="จำนวน">
                        <input type="text" value={newAcc.quantity} min={1} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, quantity: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} />
                      </Field>
                      <Field label="ราคา">
                        <input type="text" value={newAcc.unit_price} min={0} className={inputCls} onChange={(e) => setNewAcc({ ...newAcc, unit_price: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} />
                      </Field>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => addAccessory('internal')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors h-[42px]">
                        <FaPlus className="w-3 h-3" /> เพิ่มใน
                      </button>
                      <button onClick={() => addAccessory('external')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-xs font-bold rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors h-[42px]">
                        <FaPlus className="w-3 h-3" /> เพิ่มนอก
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </FormSection>
    </>
  );
};
