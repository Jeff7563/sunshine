import React from 'react';
import { TbFileInvoice } from 'react-icons/tb';
import { FormSection, FormField, LookupField, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { TaxInvoiceForm as TaxInvoiceFormType } from '@/regionAPI/pr/pageHooks/product_return_tax-invoice/types';
import type { VatConfigRecord } from '@/regionAPI/vat';

interface TaxInvoiceFormProps {
  form: TaxInvoiceFormType;
  setForm: (value: Partial<TaxInvoiceFormType>) => void;
  vatConfigs?: VatConfigRecord[];
  onLookupWarehouse: () => void;
  onLookupCustomer: () => void;
  onLookupSalesPerson?: () => void;
  readOnly?: boolean;
}

const TaxInvoiceFormComponent: React.FC<TaxInvoiceFormProps> = ({
  form,
  setForm,
  vatConfigs,
  onLookupWarehouse,
  onLookupCustomer,
  onLookupSalesPerson,
}) => {
  const patch = (updates: Partial<TaxInvoiceFormType>) => setForm(updates);

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="bg-white rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm p-4 sm:p-6 lg:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
          <TbFileInvoice size={160} />
        </div>

        <div className="relative z-10 space-y-8">
          <FormSection title="ข้อมูลทั่วไป" cols={2} showDivider={false}>
            <FormField label="สาขาที่ขาย" required>
              <LookupField 
                value={form.sellingBranch} 
                onClick={onLookupWarehouse}
                placeholder="เลือกสาขา..."
              />
            </FormField>

            <FormField label="วันที่ใบกำกับ" required>
              <div className="flex flex-col gap-1 w-full">
                <DatePicker value={form.invoiceDate} onChange={val => patch({ invoiceDate: val })} />
                <p className="text-[10px] text-primary-600 font-bold italic">** ใช้อ้างอิงในระบบลูกหนี้ **</p>
              </div>
            </FormField>

            <FormField label="พนักงานขาย">
              <LookupField 
                value={form.salesPerson} 
                onClick={onLookupSalesPerson ?? (() => {})}
                placeholder="เลือกพนักงานขาย..."
              />
            </FormField>

            <FormField label="เลขที่ใบกำกับ" required>
              <InputField 
                value={form.invoiceNo} 
                onChange={e => patch({ invoiceNo: e.target.value })}
                placeholder="ระบุเลขที่ใบกำกับ..."
                className="text-primary-600 font-black"
              />
            </FormField>

            <FormField label="เลขที่ใบเบิก">
              <InputField 
                value={form.withdrawalNo} 
                onChange={e => patch({ withdrawalNo: e.target.value })}
                placeholder="ระบุเลขที่ใบเบิก..."
              />
            </FormField>

            <FormField label="อัตราภาษี (%)">
              <div className="flex flex-col gap-3 w-full">
                <InputField 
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
            </FormField>

            <FormField label="หมายเลขถังรถ">
              <InputField 
                value={form.chassisNumber} 
                onChange={e => patch({ chassisNumber: e.target.value })}
                placeholder="Chassis Number..."
              />
            </FormField>

            <FormField label="คำอธิบายรายการ">
              <InputField 
                value={form.itemDescription} 
                onChange={e => patch({ itemDescription: e.target.value })} 
                placeholder="รายละเอียดรายการ..."
              />
            </FormField>
          </FormSection>

          <FormSection title="ข้อมูลลูกค้าและรายละเอียดเพิ่มเติม" cols={2}>
            <FormField label="รหัสลูกค้า" required>
              <LookupField 
                value={form.customerCode} 
                onClick={onLookupCustomer}
                placeholder="รหัสลูกค้า..."
              />
            </FormField>

            <FormField label="ชื่อลูกค้า">
              <InputField value={form.customerName} readOnly placeholder="ชื่อลูกค้า..." />
            </FormField>

            <FormField label="เลขที่ใบเสร็จ">
              <InputField 
                value={form.receiptNo} 
                onChange={e => patch({ receiptNo: e.target.value })}
                placeholder="เลขที่ใบเสร็จ..."
              />
            </FormField>

            <FormField label="วันครบดิว">
              <DatePicker value={form.dueDate} onChange={val => patch({ dueDate: val })} />
            </FormField>

            <FormField label="อ้างถึงใบมัดจำ">
              <InputField 
                value={form.referToDeposit} 
                onChange={e => patch({ referToDeposit: e.target.value })}
                placeholder="อ้างถึงใบมัดจำ..."
              />
            </FormField>

            <FormField label="เงินมัดจำ (รวมภาษี)">
              <InputField 
                type="number" 
                value={form.depositAmount} 
                onChange={e => patch({ depositAmount: parseFloat(e.target.value) || 0 })}
                className="text-right text-blue-600"
              />
            </FormField>

            <FormField label="% ส่วนลด">
              <InputField 
                type="number" 
                value={form.discountPercent} 
                onChange={e => patch({ discountPercent: parseFloat(e.target.value) || 0 })}
                className="text-right"
              />
            </FormField>

            <FormField label="เครดิตวัน">
              <InputField 
                type="number" 
                value={form.creditDays} 
                onChange={e => patch({ creditDays: parseInt(e.target.value) || 0 })}
              />
            </FormField>

            <FormField label="ประเภทการชำระ">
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
            </FormField>

            <FormField label="ตัวเลือกภาษี">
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
            </FormField>

            <div className="md:col-span-2">
              <FormField label="หมายเหตุ">
                <div className="flex flex-col gap-3 w-full">
                  <InputField 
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
              </FormField>
            </div>

            <div className="md:col-span-2">
              <FormField label="หมายเหตุหัวเอกสาร">
                <textarea
                  value={form.remarkHeader}
                  onChange={(e) => patch({ remarkHeader: e.target.value })}
                  className="w-full h-24 px-5 py-4 bg-slate-50 border border-slate-100 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none shadow-inner"
                  placeholder="ระบุข้อความเพื่อแสดงในหัวเอกสาร..."
                />
              </FormField>
            </div>
          </FormSection>
        </div>
      </div>
    </div>
  );
};

export default TaxInvoiceFormComponent;
