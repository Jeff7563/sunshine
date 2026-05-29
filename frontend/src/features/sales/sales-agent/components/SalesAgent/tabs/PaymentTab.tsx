import React from 'react';
import { FormField as Field, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { TbReportMoney, TbFileText } from 'react-icons/tb';
import { FaPlus, FaTrash } from 'react-icons/fa6';
import { NumField } from '../../../../components';

export const PaymentTab = ({ formData, setField, setModalOpen, paymentItems, importExcelRef, handleExcelImportChange, updatePaymentItem, removePaymentItem, calculateItemTotals }: any) => {
  return (
    <>

                    <CollapsibleSection
                      title="รายการสินค้า"
                      subtitle="บันทึกตัวเลขถังและราคาขาย"
                      icon={<TbReportMoney className="w-4 h-4" />}
                      badge={paymentItems.length > 0 ? `${paymentItems.length} รายการ` : undefined}
                      defaultOpen
                    >
                      <div className="flex justify-end gap-2 mb-3">
                        <input ref={importExcelRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleExcelImportChange} />
                        <button
                          type="button"
                          onClick={() => importExcelRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 bg-white text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <TbFileText className="w-3 h-3" /> Import File
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setField('paymentItems', [
                              ...paymentItems,
                              { id: Date.now(), chassisNo: '', productCode: '', salePrice: 0, productValue: 0, vat: 0, salePriceIncVat: 0, vatRate: formData.vatRate ?? 7, remark: '', creditNote: '' },
                            ])
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors"
                        >
                          <FaPlus className="w-3 h-3" /> เพิ่มรายการ
                        </button>
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-gray-200">
                        <table className="w-full text-sm" style={{ minWidth: '900px' }}>
                          <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                              {['เลขตัวถัง', 'รหัสสินค้า', 'ราคาขาย', 'มูลค่าสินค้า', 'ภาษีมูลค่าเพิ่ม', 'ราคาขายรวมภาษี', 'อัตราภาษี (%)', 'หมายเหตุ', 'ใบลดหนี้', ''].map((h) => (
                                <th key={h} className="px-3 py-3 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {(formData.paymentItems ?? []).map((row: any, idx: number) => {
                              const vatRate = row.vatRate ?? formData.vatRate ?? 7;
                              const salePrice = Number(row.salePrice) || 0;
                              const productValue = formData.vatType === 'include'
                                ? Math.round((salePrice / (1 + vatRate / 100)) * 100) / 100
                                : salePrice;
                              const vat = Math.round((productValue * vatRate) / 100 * 100) / 100;
                              const salePriceIncVat = formData.vatType === 'include'
                                ? salePrice
                                : Math.round((salePrice + vat) * 100) / 100;

                              const updateRow = (patch: Record<string, unknown>) =>
                                setField('paymentItems', (formData.paymentItems ?? []).map((item: any, i: number) => i === idx ? { ...item, ...patch } : item));

                              return (
                                <tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
                                  <td className="px-3 py-2"><input type="text" className={inputCls} style={{ minWidth: '130px' }} placeholder="เลขตัวถัง..." value={row.chassisNo ?? ''} onChange={(e) => updateRow({ chassisNo: e.target.value })} /></td>
                                  <td className="px-3 py-2"><input type="text" className={inputCls} style={{ minWidth: '110px' }} placeholder="รหัสสินค้า..." value={row.productCode ?? ''} onChange={(e) => updateRow({ productCode: e.target.value })} /></td>
                                  <td className="px-3 py-2"><input type="text" min={0} className={`${inputCls} text-right`} style={{ minWidth: '110px' }} value={row.salePrice ?? 0} onChange={(e) => updateRow({ salePrice: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })} /></td>
                                  <td className="px-3 py-2"><div className={`${readOnlyCls} text-right tabular-nums`} style={{ minWidth: '110px' }}>{productValue.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></td>
                                  <td className="px-3 py-2"><div className={`${readOnlyCls} text-right tabular-nums`} style={{ minWidth: '100px' }}>{vat.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></td>
                                  <td className="px-3 py-2"><div className={`${readOnlyCls} text-right tabular-nums font-bold text-gray-700`} style={{ minWidth: '120px' }}>{salePriceIncVat.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></td>
                                  <td className="px-3 py-2"><input type="text" min={0} max={100} className={`${inputCls} text-right`} style={{ minWidth: '80px' }} value={row.vatRate ?? formData.vatRate ?? 7} onChange={(e) => updateRow({ vatRate: Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 })} /></td>
                                  <td className="px-3 py-2"><input type="text" className={inputCls} style={{ minWidth: '120px' }} placeholder="หมายเหตุ..." value={row.remark ?? ''} onChange={(e) => updateRow({ remark: e.target.value })} /></td>
                                  <td className="px-3 py-2"><input type="text" className={inputCls} style={{ minWidth: '110px' }} placeholder="เลขที่ใบลดหนี้..." value={row.creditNote ?? ''} onChange={(e) => updateRow({ creditNote: e.target.value })} /></td>
                                  <td className="px-3 py-2">
                                    <button type="button" onClick={() => setField('paymentItems', (formData.paymentItems ?? []).filter((_: any, i: number) => i !== idx))} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                                      <FaTrash className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Summary Footer */}
                      {(() => {
                        const rows: any[] = formData.paymentItems ?? [];
                        const totalSalePrice = rows.reduce((s, r) => s + (Number(r.salePrice) || 0), 0);
                        const vatRate = formData.vatRate ?? 7;
                        const totalProductValue = formData.vatType === 'include'
                          ? Math.round((totalSalePrice / (1 + vatRate / 100)) * 100) / 100
                          : totalSalePrice;
                        const totalVat = Math.round(totalProductValue * vatRate / 100 * 100) / 100;
                        const totalIncVat = formData.vatType === 'include'
                          ? totalSalePrice
                          : Math.round((totalSalePrice + totalVat) * 100) / 100;
                        const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

                        const summaryFields = [
                          { label: 'เลขที่ใบกำกับ',   field: 'taxInvoiceNo',   type: 'text',   value: formData.taxInvoiceNo ?? '',  isInput: true },
                          { label: 'วันที่ใบกำกับ',    field: 'taxInvoiceDate', type: 'date',   value: formData.taxInvoiceDate ?? '', isInput: true },
                          { label: 'รวมราคาขาย',       field: '',               type: '',       value: `฿${fmt(totalSalePrice)}`,    isInput: false },
                          { label: 'มูลค่าสินค้า',     field: '',               type: '',       value: `฿${fmt(totalProductValue)}`, isInput: false },
                          { label: 'ภาษีมูลค่าเพิ่ม',  field: '',               type: '',       value: `฿${fmt(totalVat)}`,          isInput: false },
                          { label: 'ชำระแล้ว',         field: 'paidAmount',     type: 'number', value: String(formData.paidAmount ?? 0), isInput: true },
                        ];

                        return (
                          <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-5 py-4">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">สรุปรายการ</p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-3">
                              {summaryFields.map((sf) => (
                                <div key={sf.label}>
                                  <p className="text-xs font-bold text-gray-500 mb-1">{sf.label}</p>
                                  {sf.isInput ? (
                                    <input
                                      type={sf.type}
                                      className={inputCls}
                                      value={sf.value}
                                      placeholder={sf.label}
                                      onChange={(e) => setField(sf.field as any, sf.type === 'number' ? Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0 : e.target.value)}
                                    />
                                  ) : (
                                    <div className={`${readOnlyCls} text-right tabular-nums font-bold text-gray-700`}>{sf.value}</div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      <p className="mt-3 text-xs text-gray-400 text-center">
                        ⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
                      </p>
                    </CollapsibleSection>
                  
    </>
  );
};
