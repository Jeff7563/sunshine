/**
 * ส่วนแสดงผล: แบบฟอร์มบันทึกใบกำกับภาษี (Tax Invoice Form Fields)
 * ปรับปรุง UI ตามมาตรฐาน FormRow + InputNew V4
 */
import React from 'react';
import { TbUser, TbFileText, TbTruck, TbCash, TbPercentage, TbFileInvoice } from 'react-icons/tb';
import { SectionTitle, BodyText, FormRow, InputNew } from '@/features/premiums/components';
import DatePicker from '@/components/forms/DatePicker';
import { TaxInvoiceForm as TaxInvoiceFormType } from '../types';
import type { VatConfigRecord } from '@/regionAPI/vat';

interface TaxInvoiceFormProps {
  form: TaxInvoiceFormType;
  setForm: (value: Partial<TaxInvoiceFormType>) => void;
  vatConfigs?: VatConfigRecord[];
  onLookupWarehouse: () => void;
  onLookupCustomer: () => void;
  readOnly?: boolean;
}

const TaxInvoiceFormComponent: React.FC<TaxInvoiceFormProps> = ({
  form,
  setForm,
  vatConfigs,
  onLookupWarehouse,
  onLookupCustomer,
  readOnly = false,
}) => {
  const patch = (updates: Partial<TaxInvoiceFormType>) => setForm(updates);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
          <TbFileInvoice size={160} />
        </div>

        <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
          <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
            <TbFileInvoice size={32} />
          </div>
          <div>
            <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกใบกำกับภาษี (ตัดสต็อก)</SectionTitle>
            <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">
              Tax Invoice Management & Stock Cutting Protocol
            </BodyText>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
          <FormRow label="สาขาที่ขาย" required>
            <InputNew 
              hasBtn 
              readOnly 
              value={form.sellingBranch} 
              onBtnClick={onLookupWarehouse}
              placeholder="เลือกสาขา..."
            />
          </FormRow>

          <FormRow label="วันที่ใบกำกับ" required>
            <div className="flex flex-col gap-1 w-full">
              <DatePicker value={form.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
              <p className="text-[10px] text-primary-600 font-bold italic">** ใช้อ้างอิงในระบบลูกหนี้ **</p>
            </div>
          </FormRow>

          <FormRow label="พนักงานขาย">
            <InputNew 
              hasBtn 
              value={form.salesPerson} 
              onBtnClick={() => {}}
              placeholder="ระบุชื่อพนักงาน..."
            />
          </FormRow>

          <FormRow label="เลขที่ใบกำกับ" required>
            <InputNew 
              hasBtn 
              value={form.invoiceNo} 
              onBtnClick={() => {}}
              placeholder="ระบุเลขที่ใบกำกับ..."
              className="text-primary-600 font-black"
            />
          </FormRow>

          <FormRow label="เลขที่ใบเบิก">
            <InputNew 
              hasBtn 
              value={form.withdrawalNo} 
              onBtnClick={() => {}}
              placeholder="ระบุเลขที่ใบเบิก..."
            />
          </FormRow>

          <FormRow label="อัตราภาษี (%)" className="!items-start">
            <div className="flex flex-col gap-3 w-full">
              <InputNew 
                type="number" 
                value={form.taxRate} 
                onChange={e => patch({ taxRate: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
                className="text-right"
              />
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([
                    ...(vatConfigs && vatConfigs.length > 0 
                        ? vatConfigs.filter(v => v.is_active).map(v => v.rate) 
                        : [7]),
                    0, 3, 5, 10
                ])).sort((a, b) => a - b).map(v => (
                    <button
                        key={v}
                        type="button"
                        onClick={() => patch({ taxRate: v })}
                        className={`flex-1 min-w-[50px] py-2 rounded-xl text-[11px] font-bold transition-all ${form.taxRate === v ? 'bg-primary-600 text-white shadow-lg shadow-primary-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                    >
                        {v}%
                    </button>
                ))}
              </div>
            </div>
          </FormRow>

          <FormRow label="หมายเลขถังรถ">
            <InputNew 
              hasBtn 
              value={form.chassisNumber} 
              onBtnClick={() => {}}
              placeholder="Chassis Number..."
            />
          </FormRow>

          <FormRow label="คำอธิบายรายการ">
            <InputNew 
              value={form.itemDescription} 
              onChange={e => patch({ itemDescription: e.target.value })} 
              placeholder="รายละเอียดรายการ..."
            />
          </FormRow>

          <div className="md:col-span-2 border-t border-slate-50 pt-8 mt-4">
            <div className="flex items-center gap-3 mb-8">
              <TbUser size={20} className="text-primary-500" />
              <SectionTitle className="text-lg font-bold text-slate-700">ข้อมูลลูกค้า</SectionTitle>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
              <FormRow label="รหัสลูกค้า" required>
                <InputNew 
                  hasBtn 
                  readOnly 
                  value={form.customerCode} 
                  onBtnClick={onLookupCustomer}
                  placeholder="รหัสลูกค้า..."
                />
              </FormRow>

              <FormRow label="ชื่อลูกค้า">
                <InputNew value={form.customerName} readOnly placeholder="ชื่อลูกค้า..." />
              </FormRow>

              <FormRow label="เลขที่ใบเสร็จ">
                <InputNew 
                  hasBtn 
                  value={form.receiptNo} 
                  onBtnClick={() => {}}
                  placeholder="เลขที่ใบเสร็จ..."
                />
              </FormRow>

              <FormRow label="วันครบดิว">
                <DatePicker value={form.dueDate} onChange={val => patch({ dueDate: val })} />
              </FormRow>

              <FormRow label="อ้างถึงใบมัดจำ">
                <InputNew 
                  hasBtn 
                  value={form.referToDeposit} 
                  onBtnClick={() => {}}
                  placeholder="อ้างถึงใบมัดจำ..."
                />
              </FormRow>

              <FormRow label="เงินมัดจำ (รวมภาษี)">
                <InputNew 
                  type="number" 
                  value={form.depositAmount} 
                  onChange={e => patch({ depositAmount: parseFloat(e.target.value) || 0 })}
                  className="text-right text-blue-600"
                />
              </FormRow>

              <FormRow label="% ส่วนลด">
                <InputNew 
                  type="number" 
                  value={form.discountPercent} 
                  onChange={e => patch({ discountPercent: parseFloat(e.target.value) || 0 })}
                  className="text-right"
                />
              </FormRow>

              <FormRow label="เครดิตวัน">
                <InputNew 
                  type="number" 
                  value={form.creditDays} 
                  onChange={e => patch({ creditDays: parseInt(e.target.value) || 0 })}
                />
              </FormRow>
            </div>
          </div>

          <div className="md:col-span-2 border-t border-slate-50 pt-8 mt-4">
            <div className="flex items-center gap-3 mb-8">
              <TbFileText size={20} className="text-blue-500" />
              <SectionTitle className="text-lg font-bold text-slate-700">ข้อมูลเพิ่มเติม</SectionTitle>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
              <FormRow label="ประเภทการชำระ">
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-xl border border-slate-200 w-full">
                  <button
                    type="button"
                    onClick={() => patch({ paymentType: 'cash' })}
                    className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${form.paymentType === 'cash' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                  >
                    เงินสด
                  </button>
                  <button
                    type="button"
                    onClick={() => patch({ paymentType: 'credit' })}
                    className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${form.paymentType === 'credit' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                  >
                    เครดิต
                  </button>
                </div>
              </FormRow>

              <FormRow label="ตัวเลือกภาษี">
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-50 rounded-xl border border-slate-200 w-full">
                  <button
                    type="button"
                    onClick={() => patch({ vatOption: 'include' })}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${form.vatOption === 'include' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                  >
                    รวม
                  </button>
                  <button
                    type="button"
                    onClick={() => patch({ vatOption: 'exclude' })}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${form.vatOption === 'exclude' ? 'bg-primary-500 text-white shadow-sm' : 'text-slate-500 hover:text-primary-600'}`}
                  >
                    แยก
                  </button>
                </div>
              </FormRow>

              <FormRow label="หมายเหตุ">
                <div className="flex flex-col gap-3 w-full">
                  <InputNew 
                    value={form.remark} 
                    onChange={e => patch({ remark: e.target.value })} 
                    placeholder="ระบุหมายเหตุ..."
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="discountItemsInBaht_Tax"
                      checked={form.discountItemsInBaht}
                      onChange={(e) => patch({ discountItemsInBaht: e.target.checked })}
                      className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 transition-all cursor-pointer"
                    />
                    <label htmlFor="discountItemsInBaht_Tax" className="text-[10px] font-black text-gray-400 uppercase tracking-widest cursor-pointer select-none">
                      ส่วนลดเป็นบาท
                    </label>
                  </div>
                </div>
              </FormRow>

              <div className="md:col-span-2">
                <FormRow label="หมายเหตุหัวเอกสาร">
                  <textarea
                    value={form.remarkHeader}
                    onChange={(e) => patch({ remarkHeader: e.target.value })}
                    className="w-full h-24 px-5 py-4 bg-slate-50 border border-slate-100 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none shadow-inner"
                    placeholder="ระบุข้อความเพื่อแสดงในหัวเอกสาร..."
                  />
                </FormRow>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaxInvoiceFormComponent;
