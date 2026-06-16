import React, { useState } from 'react';
import { TbUser, TbX, TbReceipt } from 'react-icons/tb';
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
        <div className="mt-6 relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-white shadow-sm hover:shadow-md transition-all duration-300 group">
          <div className="absolute -top-10 -right-10 text-indigo-500/5 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
            <TbUser size={180} />
          </div>
          <div className="relative p-6">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-indigo-100/50">
              <div className="p-2.5 bg-indigo-100/80 text-indigo-600 rounded-xl shadow-inner">
                <TbUser size={22} />
              </div>
              <div>
                <h4 className="text-base font-bold text-indigo-900 tracking-tight">ข้อมูลลูกค้าหลัก (Primary Customer)</h4>
                <p className="text-xs text-indigo-600/70 mt-0.5">ค้นหาจากเลขบัตรประชาชน หรือ ระบุลูกค้าใหม่</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
              <div className="md:col-span-1">
                <LookupField
                  label="เลขบัตรประจำตัวประชาชน"
                  value={formData.customer_id || ''}
                  onClick={() => setModal('customer', true)}
                  placeholder="ค้นหา / เลือกลูกค้า"
                />
              </div>
              <div className="md:col-span-2 flex flex-col gap-2">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-0.5">
                    ชื่อ-นามสกุล ผู้จอง
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsCustomerDetailOpen(true)}
                    className="h-8 px-4 bg-white border border-indigo-200/60 rounded-xl text-xs font-bold text-indigo-700 hover:bg-indigo-50 hover:border-indigo-300 flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow active:scale-95"
                  >
                    รายละเอียดเพิ่มเติม
                  </button>
                </div>
                <input
                  type="text"
                  value={formData.first_name ? `${formData.prefix || ''}${formData.first_name} ${formData.last_name || ''}`.trim() : ''}
                  readOnly
                  placeholder="เลือกหรือเสียบบัตรประชาชนเพื่อแสดงชื่อ"
                  className="w-full h-[46px] px-4 rounded-xl border border-indigo-100 bg-white/60 text-sm font-semibold text-zinc-800 outline-none hover:bg-white transition-all focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 placeholder:text-zinc-400 shadow-sm"
                />
              </div>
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
          {/* Tax Invoice Card */}
          <div className="p-5 border border-blue-100/80 bg-gradient-to-br from-white to-blue-50/30 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group">
            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-blue-100/50">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <TbReceipt size={18} />
              </div>
              <h5 className="font-bold text-gray-800 tracking-tight">ข้อมูลใบกำกับภาษี</h5>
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

          {/* Deposit Refund Card */}
          <div className="p-5 border border-emerald-100/80 bg-gradient-to-br from-white to-emerald-50/30 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group">
            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-emerald-100/50">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <TbReceipt size={18} />
              </div>
              <h5 className="font-bold text-gray-800 tracking-tight">ข้อมูลคืนเงินมัดจำ</h5>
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

          {/* CN Booking Card */}
          <div className="lg:col-span-2 p-5 border border-purple-100/80 bg-gradient-to-br from-white to-purple-50/30 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 group">
            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-purple-100/50">
              <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <TbReceipt size={18} />
              </div>
              <h5 className="font-bold text-gray-800 tracking-tight">ข้อมูลลดหนี้จอง</h5>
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
    </div>
  );
};
