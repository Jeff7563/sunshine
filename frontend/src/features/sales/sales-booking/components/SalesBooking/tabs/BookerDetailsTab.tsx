import { useEffect, useState } from 'react';
import { TbUser, TbReceipt } from 'react-icons/tb';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import DatePickerField from '@/components/forms/DatePicker';
import { FormSection } from '@/components/forms';
import { CustomerDetailModal } from '@/components';
import { useCtmCustomers } from '@/regionAPI/ctm';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';


export const BookerDetailsTab = ({ formData, set, setModal, quotations, creditApprovals, salespersonLookupData }: any) => {
  const [isCustomerDetailOpen, setIsCustomerDetailOpen] = useState(false);

  const { data: customerRecords, refetch: fetchCustomers } = useCtmCustomers();
  const { data: systemUsers, fetchUsers } = useSystemUsers();

  useEffect(() => {
    fetchCustomers();
    fetchUsers();
  }, [fetchCustomers, fetchUsers]);

  const customerOptions = (customerRecords || []).map((c: any) => ({
    value: String(c.customerCode ?? ''),
    label: `${c.customerCode ?? ''} - ${c.fullName || `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`.trim()}`,
  }));

  const userOptions = (systemUsers || []).map((u: any) => ({
    value: u.username,
    label: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username,
  }));

  return (
    <div className="space-y-6">
      <FormSection title="ข้อมูลผู้จอง" cols={1}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputField
            label="จองโดยสาขา"
            value={formData.branch_name || formData.branch_code || ''}
            readOnly
            placeholder="ระบุสาขา"
          />
          <InputField
            label="เลขที่ใบจอง"
            value={formData.booking_code || ''}
            readOnly
            placeholder="ระบบสร้างอัตโนมัติ"
          />
          <DatePickerField
            label="วันที่รับจอง"
            value={formData.booking_date}
            onChange={(date) => set('booking_date', date)}
          />

          <LookupField
            label="เลขที่ใบเสนอราคา"
            value={formData.quotation_no || ''}
            onChange={(val: string | number) => set({ quotation_no: String(val) })}
            onClick={() => setModal('quotation', true)}
            placeholder="พิมพ์ค้นหาเลขที่ใบเสนอราคา..."
            options={(quotations || []).map((q: any) => ({ value: q.quotation_no, label: q.quotation_no }))}
          />
          <LookupField
            label="เลขที่ใบอนุมัติสินเชื่อ"
            value={formData.credit_approval_no || ''}
            onChange={(val: string | number) => set({ credit_approval_no: String(val) })}
            onClick={() => setModal('creditApproval', true)}
            placeholder="พิมพ์ค้นหาเลขที่ใบอนุมัติสินเชื่อ..."
            options={(creditApprovals || []).map((c: any) => ({ value: c.credit_approval_no, label: c.credit_approval_no }))}
          />
        </div>

        {/* Customer Selection */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <TbUser size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">ข้อมูลลูกค้าหลัก (Primary Customer)</h4>
              <p className="text-xs text-slate-500 mt-0.5">ค้นหาจากเลขบัตรประชาชน หรือ ระบุลูกค้าใหม่</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            <div className="md:col-span-1">
              <LookupField
                label="รหัสลูกค้า"
                value={formData.customer_id || ''}
                onChange={(val: string | number) => set({ customer_id: String(val) })}
                onClick={() => setModal('customer', true)}
                placeholder="พิมพ์ค้นหาลูกค้า..."
                options={customerOptions}
              />
            </div>
            <div className="md:col-span-2 flex flex-col gap-2">
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-0.5">
                  ชื่อ-นามสกุล ผู้จอง
                </label>
                <button
                  type="button"
                  onClick={() => setIsCustomerDetailOpen(true)}
                  className="h-8 px-4 bg-white border border-slate-200 rounded-lg text-xs font-bold text-indigo-600 hover:bg-slate-50 hover:border-slate-300 flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95"
                >
                  รายละเอียดเพิ่มเติม
                </button>
              </div>
              <input
                type="text"
                value={formData.first_name ? `${formData.prefix || ''}${formData.first_name} ${formData.last_name || ''}`.trim() : ''}
                readOnly
                placeholder="เลือกหรือเสียบบัตรประชาชนเพื่อแสดงชื่อ"
                className="w-full h-[46px] px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 placeholder:text-slate-400"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-100">
          <LookupField
            label="รหัสผู้รับจอง"
            value={formData.booker_code || ''}
            onChange={(val: string | number) => set({ booker_code: String(val) })}
            onClick={() => setModal('receiver', true)}
            placeholder="พิมพ์ค้นหาผู้รับจอง..."
            options={userOptions}
          />
          <LookupField
            label="รหัสพนักงานขาย"
            value={formData.salesperson_code || ''}
            onChange={(val: string | number) => set({ salesperson_code: String(val) })}
            onClick={() => setModal('salesperson', true)}
            placeholder="พิมพ์ค้นหาพนักงานขาย..."
            options={salespersonLookupData?.length ? salespersonLookupData.map((s: any) => ({ value: s.salesperson_code, label: s.salesperson_code })) : userOptions}
          />
          <InputField
            label="อัตราภาษี (%)"
            type="number"
            value={formData.vat_rate ?? 7}
            onChange={(e) => set('vat_rate', Number(e.target.value))}
          />
        </div>
      </FormSection>

      <FormSection title="ข้อมูลการเงิน และ สถานะ" cols={1}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-10 pt-6 border-t border-slate-100">
          {/* Tax Invoice */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
                <TbReceipt size={16} />
              </div>
              <h5 className="text-sm font-bold text-slate-800">ข้อมูลใบกำกับภาษี</h5>
            </div>
            <div className="space-y-4">
              <InputField
                label="เลขที่ใบกำกับ"
                value={formData.tax_invoice_no || ''}
                readOnly
                placeholder="รหัสอ้างอิง"
              />
              <DatePickerField
                label="วันที่ใบกำกับ"
                value={formData.tax_invoice_date}
                onChange={(date) => set('tax_invoice_date', date)}
              />
            </div>
          </div>

          {/* Deposit Refund */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TbReceipt size={16} />
              </div>
              <h5 className="text-sm font-bold text-slate-800">ข้อมูลคืนเงินมัดจำ</h5>
            </div>
            <div className="space-y-4">
              <InputField
                label="เลขที่คืนเงินมัดจำ"
                value={formData.deposit_refund_no || ''}
                readOnly
                placeholder="รหัสอ้างอิง"
              />
              <DatePickerField
                label="วันที่คืนเงินมัดจำ"
                value={formData.deposit_refund_date}
                onChange={(date) => set('deposit_refund_date', date)}
              />
            </div>
          </div>

          {/* CN Booking */}
          <div className="lg:col-span-2 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded bg-purple-50 text-purple-600 flex items-center justify-center">
                <TbReceipt size={16} />
              </div>
              <h5 className="text-sm font-bold text-slate-800">ข้อมูลลดหนี้จอง</h5>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InputField
                label="เลขที่ใบลดจองหนี้"
                value={formData.cn_booking_no || ''}
                readOnly
                placeholder="รหัสอ้างอิง"
              />
              <DatePickerField
                label="วันที่ลดหนี้จอง"
                value={formData.cn_booking_date}
                onChange={(date) => set('cn_booking_date', date)}
              />
            </div>
          </div>
        </div>
      </FormSection>

      {/* Customer Detail Modal */}
      <CustomerDetailModal
        isOpen={isCustomerDetailOpen}
        onClose={() => setIsCustomerDetailOpen(false)}
        formData={formData}
      />

      {/* New Customer Popup */}
    </div>
  );
};
