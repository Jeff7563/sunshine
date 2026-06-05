import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import InputField from '@/components/forms/InputField';
import LookupField from '@/components/forms/LookupField';
import DatePickerField from '@/components/forms/DatePicker';
import SelectField from '@/components/forms/SelectField';
import { FormSection } from '@/components/forms';
import { TbUser, TbCreditCard, TbReceipt, TbBuilding, TbPercentage } from 'react-icons/tb';

export const BookerDetailsTab = ({ formData, set, activeBranches, setModal }: any) => {
  return (
    <div className="space-y-6">
      <FormSection title="ข้อมูลผู้จอง" cols={1}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="จองโดยสาขา"
            value={formData.branch_code || ''}
            onChange={(e) => set('branch_code', e.target.value)}
            options={activeBranches?.map((b: any) => ({ value: b.branch_code, label: `${b.branch_code} - ${b.branch_name}` })) || []}
            icon={TbBuilding}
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
        </div>

        <div className="mt-4 p-4 border border-blue-100 rounded-lg bg-blue-50/50">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-4">
              <LookupField
                label="รหัสลูกค้า"
                value={formData.customer_id || ''}
                onClick={() => setModal('customer', true)}
                placeholder="เลือกลูกค้า"
                icon={TbUser}
                extraAction={{
                  icon: TbCreditCard,
                  label: "อ่านบัตร",
                  onClick: () => alert('ฟังก์ชันอ่านบัตรประชาชนอยู่ระหว่างการพัฒนา')
                }}
              />
            </div>
            <div className="md:col-span-8">
              <InputField
                label="ชื่อ-นามสกุล (ผู้จอง)"
                value={formData.first_name ? `${formData.prefix || ''}${formData.first_name} ${formData.last_name || ''}`.trim() : ''}
                readOnly
                placeholder="เลือกหรือเสียบบัตรประชาชนเพื่อแสดงชื่อ"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <LookupField
            label="เลขที่ใบเสนอราคา"
            value={formData.quotation_no || ''}
            onClick={() => setModal('quotation', true)}
            placeholder="อ้างอิงใบเสนอราคา"
            icon={TbReceipt}
          />
          <LookupField
            label="เลขที่ใบอนุมัติสินเชื่อ"
            value={formData.credit_approval_no || ''}
            onClick={() => setModal('creditApproval', true)}
            placeholder="อ้างอิงสินเชื่อ"
            icon={TbReceipt}
          />
          <LookupField
            label="รหัสผู้รับจอง"
            value={formData.receiver_code || ''}
            onClick={() => setModal('receiver', true)}
            placeholder="ผู้รับจอง"
            icon={TbUser}
          />
          <LookupField
            label="รหัสพนักงานขาย"
            value={formData.salesperson_code || ''}
            onClick={() => setModal('salesperson', true)}
            placeholder="พนักงานขาย"
            icon={TbUser}
          />
        </div>
      </FormSection>

      <FormSection title="ข้อมูลการเงิน และ สถานะ" cols={1}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1">
            <InputField
              label="อัตราภาษี (%)"
              type="number"
              value={formData.vat_rate ?? 7}
              onChange={(e) => set('vat_rate', Number(e.target.value))}
              icon={TbPercentage}
            />
          </div>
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
    </div>
  );
};
