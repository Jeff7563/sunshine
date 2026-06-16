import React, { useState } from 'react';
import { TbUser, TbX } from 'react-icons/tb';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import DatePickerField from '@/components/forms/DatePicker';
import SelectField from '@/components/forms/SelectField';
import { FormSection } from '@/components/forms';
import { CustomerDetailModal } from '@/components';


export const BookerDetailsTab = ({ formData, set, activeBranches, setModal }: any) => {
  const [isCustomerDetailOpen, setIsCustomerDetailOpen] = useState(false);

  return (
    <div className="space-y-6">
      <FormSection title="ข้อมูลผู้จอง" cols={1}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <LookupField
            label="จองโดยสาขา"
            value={formData.branch_code || ''}
            onClick={() => setModal('branch', true)}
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
            onClick={() => setModal('quotation', true)}
            placeholder="อ้างอิงใบเสนอราคา"
          />
          <LookupField
            label="เลขที่ใบอนุมัติสินเชื่อ"
            value={formData.credit_approval_no || ''}
            onClick={() => setModal('creditApproval', true)}
            placeholder="อ้างอิงสินเชื่อ"
          />
        </div>

        {/* Premium Customer Selection Card */}
        <div className="mt-5 p-5 border border-zinc-200 bg-gradient-to-br from-zinc-50/40 to-white rounded-2xl shadow-sm hover:shadow transition-all duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
            <div className="md:col-span-1">
              <LookupField
                label="เลขบัตรประจำตัวประชาชน"
                value={formData.customer_id || ''}
                onClick={() => setModal('customer', true)}
                placeholder="เลือกลูกค้า"
              />
            </div>
            <div className="md:col-span-2 flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider px-0.5">
                  ชื่อ-นามสกุล ผู้จอง
                </label>
                <button
                  type="button"
                  onClick={() => setIsCustomerDetailOpen(true)}
                  className="h-7 px-3 bg-indigo-50 border border-indigo-200/60 rounded-lg text-xs font-bold text-indigo-700 hover:bg-indigo-100 flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95"
                >
                  <TbUser size={14} />
                  รายละเอียดลูกค้า
                </button>
              </div>
              <input
                type="text"
                value={formData.first_name ? `${formData.prefix || ''}${formData.first_name} ${formData.last_name || ''}`.trim() : ''}
                readOnly
                placeholder="เลือกหรือเสียบบัตรประชาชนเพื่อแสดงชื่อ"
                className="w-full h-[42px] px-4 rounded-xl border border-zinc-250 bg-zinc-50/20 text-sm font-semibold text-zinc-700 outline-none hover:bg-zinc-50/40 transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 placeholder:text-zinc-350"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <LookupField
            label="รหัสผู้รับจอง"
            value={formData.receiver_code || ''}
            onClick={() => setModal('receiver', true)}
            placeholder="ผู้รับจอง"
          />
          <LookupField
            label="รหัสพนักงานขาย"
            value={formData.salesperson_code || ''}
            onClick={() => setModal('salesperson', true)}
            placeholder="พนักงานขาย"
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
        <div className="flex flex-col md:flex-row gap-4">
          <div className="w-full md:w-64">
            <SelectField
              label="สถานะอนุมัติ"
              value={formData.approval_status || 'WAITING'}
              onChange={(e) => set('approval_status', e.target.value)}
              options={[
                { value: 'HAS_STOCK', label: 'มีสินค้า' },
                { value: 'WAITING', label: 'รอสั่งสินค้า' },
                { value: 'REJECTED', label: 'ไม่อนุมัติ' },
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="space-y-4 p-4 border border-gray-100 rounded-lg bg-white">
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

          <div className="space-y-4 p-4 border border-gray-100 rounded-lg bg-white">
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

          <div className="space-y-4 p-4 border border-gray-100 rounded-lg bg-white md:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
    </div>
  );
};
