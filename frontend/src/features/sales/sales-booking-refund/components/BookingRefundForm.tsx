import React, { useEffect, useState } from 'react';
import { InputField as Input, DatePicker as InputDate, FormSection } from '@/components/forms';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { ImageAttachmentUpload } from './ImageAttachmentUpload';
import { useSalesBooking } from '@/regionAPI/sl/sl_sales_booking';
import { useCtmCustomers } from '@/regionAPI/ctm';
import { useOgBranch } from '@/regionAPI/og';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';

interface BookingRefundFormProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  handleChange: (field: string, value: any) => void;
  activeTab?: string;
}

// ยังไม่มี master table ให้ backend ค้นหาจริง — ใช้ placeholder จากค่าที่เคย
// hardcode ไว้ใน onSelect เดิมไปก่อน แก้เป็น API จริงได้ทันทีเมื่อมี endpoint
const PAYMENT_FOR_OPTIONS = [
  { code: '008', name: 'รับชำระค่าเงินจอง' },
];
const REFUND_METHOD_OPTIONS = [
  { code: '01', name: 'เงินสด' },
  { code: '02', name: 'โอนเงิน' },
  { code: '03', name: 'เช็ค' },
];
const CREDIT_NOTE_REASON_OPTIONS = [
  { code: 'A0002', name: 'คืนเงินจองลูกค้าสินเชื่อไม่อนุมัติ' },
];
const REVENUE_RECOGNITION_OPTIONS: { code: string; name: string }[] = [];

export const BookingRefundForm: React.FC<BookingRefundFormProps> = ({ formData, setFormData, handleChange, activeTab }) => {
  const [isBookingLookupOpen, setIsBookingLookupOpen] = useState(false);

  const { items: bookings } = useSalesBooking();
  const { data: customers } = useCtmCustomers();
  const { data: branches } = useOgBranch();
  const { data: systemUsers, fetchUsers } = useSystemUsers();

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const userOptions = (systemUsers || []).map((u: any) => ({
    value: u.username,
    label: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username,
  }));

  const bookingLookupData = bookings.map((b) => ({
    booking_code: b.booking_code,
    customer_code: b.customer_id,
    customer_name: `${b.prefix || ''}${b.first_name || ''} ${b.last_name || ''}`.trim(),
    booking_branch: b.branch_code,
  }));

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      {(!activeTab || activeTab === 'document_details') && (
        <FormSection title="ข้อมูลเอกสารและรายละเอียด" cols={4}>
          <LookupField
            label="เลขที่ใบจอง"
            value={formData.booking_code}
            onChange={(val: string | number) => handleChange('booking_code', String(val))}
            onClick={() => setIsBookingLookupOpen(true)}
            placeholder="พิมพ์ค้นหาเลขที่ใบจอง..."
            options={bookingLookupData.map((b) => ({ value: b.booking_code, label: b.booking_code }))}
          />
          <InputDate 
            label="วันที่คืนมัดจำ"
            value={formData.refund_date} 
            onChange={(val) => handleChange('refund_date', val)} 
          />
          <Input 
            label="เลขที่ใบคืนมัดจำ" 
            value={formData.refund_no} 
            disabled 
            className="bg-gray-100 text-red-600 font-normal"
          />
          <LookupField
            label="สาขาที่จอง"
            value={formData.booking_branch_code}
            onChange={(val: string | number) => handleChange('booking_branch_code', String(val))}
            onClick={() => {}}
            placeholder="พิมพ์ค้นหาสาขา..."
            options={(branches || []).map((b: any) => ({ value: b.branch_code ?? `BR-${b.branch_id}`, label: b.branch_name }))}
          />
          <Input
            label="ใบกำกับรับเงินจอง"
            value={formData.booking_receipt_no}
            onChange={(e) => handleChange('booking_receipt_no', e.target.value)}
          />
          <LookupField 
            label="สาขาที่คืนเงิน" 
            value={formData.refund_branch || 'สาขาสำนักงานใหญ่'} 
            onClick={() => {}}
          />

          <LookupField
            label="รหัสลูกค้า"
            value={formData.customer_code}
            onChange={(val: string | number) => handleChange('customer_code', String(val))}
            onClick={() => {}}
            placeholder="พิมพ์ค้นหาลูกค้า..."
            options={(customers || []).map((c) => ({
              value: c.customerCode,
              label: `${c.customerCode} - ${c.fullName || `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`.trim()}`,
            }))}
          />
          <Input 
            label="ชื่อ-นามสกุล"
            value={formData.customer_name} 
            disabled 
            className="bg-gray-50"
          />
          <LookupField
            label="รับชำระค่า"
            value={formData.payment_for_code}
            onChange={(val: string | number) => {
              const found = PAYMENT_FOR_OPTIONS.find((o) => o.code === val);
              setFormData((prev: any) => ({ ...prev, payment_for_code: String(val), payment_for_details: found?.name || prev.payment_for_details }));
            }}
            onClick={() => {}}
            placeholder="พิมพ์ค้นหา..."
            options={PAYMENT_FOR_OPTIONS.map((o) => ({ value: o.code, label: o.name }))}
          />
          <Input
            label="รายละเอียด"
            value={formData.payment_for_details}
            disabled
            className="bg-gray-50"
          />

          <LookupField
            label="ผู้บันทึกขอคืนเงิน"
            value={formData.payer_code}
            onChange={(val: string | number) => {
              const found = userOptions.find((o) => o.value === val);
              setFormData((prev: any) => ({ ...prev, payer_code: String(val), payer_name: found?.label || prev.payer_name }));
            }}
            onClick={() => {}}
            placeholder="พิมพ์ค้นหาพนักงาน..."
            options={userOptions}
          />
          <Input
            label="ชื่อผู้บันทึก"
            value={formData.payer_name}
            disabled
            className="bg-gray-50"
          />
          <LookupField
            label="คืนเงินโดย"
            value={formData.refund_method_code}
            onChange={(val: string | number) => {
              const found = REFUND_METHOD_OPTIONS.find((o) => o.code === val);
              setFormData((prev: any) => ({ ...prev, refund_method_code: String(val), refund_method_details: found?.name || prev.refund_method_details }));
            }}
            onClick={() => {}}
            placeholder="พิมพ์ค้นหา..."
            options={REFUND_METHOD_OPTIONS.map((o) => ({ value: o.code, label: o.name }))}
          />
          <Input 
            label="รายละเอียด" 
            value={formData.refund_method_details} 
            disabled 
            className="bg-gray-50"
          />

          <LookupField
            label="สาเหตุที่ลดหนี้"
            value={formData.credit_note_reason_code}
            onChange={(val: string | number) => {
              const found = CREDIT_NOTE_REASON_OPTIONS.find((o) => o.code === val);
              setFormData((prev: any) => ({ ...prev, credit_note_reason_code: String(val), credit_note_details: found?.name || prev.credit_note_details }));
            }}
            onClick={() => {}}
            placeholder="พิมพ์ค้นหา..."
            options={CREDIT_NOTE_REASON_OPTIONS.map((o) => ({ value: o.code, label: o.name }))}
          />
          <Input
            label="รายละเอียดสาเหตุ"
            value={formData.credit_note_details}
            disabled
            className="bg-gray-50"
          />
          <LookupField
            label="รับรู้รายได้(ผลต่างมากว่า0)"
            value={formData.revenue_recognition_code}
            onChange={(val: string | number) => {
              const found = REVENUE_RECOGNITION_OPTIONS.find((o) => o.code === val);
              setFormData((prev: any) => ({ ...prev, revenue_recognition_code: String(val), revenue_recognition_details: found?.name || prev.revenue_recognition_details }));
            }}
            onClick={() => {}}
            placeholder="พิมพ์ค้นหา... (ยังไม่มีรายการ)"
            options={REVENUE_RECOGNITION_OPTIONS.map((o) => ({ value: o.code, label: o.name }))}
          />
          <Input 
            label="รายละเอียดรับรู้รายได้" 
            value={formData.revenue_recognition_details} 
            disabled 
            className="bg-gray-50"
          />
        </FormSection>
      )}

      {(!activeTab || activeTab === 'financial_details') && (
        <FormSection title="ข้อมูลการเงินและเอกสารอ้างอิง" cols={4}>
          <Input
            label="ยอดเงินมัดจำเดิม"
            value={formData.original_deposit_amount}
            disabled
            className="bg-gray-50 font-normal text-right"
            suffix="บาท"
          />
          <Input
            label="ยอดเงินคืนลูกค้า"
            value={formData.refund_amount}
            onChange={(e) => handleChange('refund_amount', Number(e.target.value))}
            className="font-bold text-primary-600 border-primary-200 focus:border-primary-500 text-right"
            suffix="บาท"
          />
          <Input
            label="มูลค่าส่วนต่าง"
            value={formData.difference_amount}
            disabled
            className="bg-gray-50 font-normal text-right"
            suffix="บาท"
          />

          <Input 
            label="เลขที่ใบลดหนี้" 
            value={formData.credit_note_no} 
            onChange={(e) => handleChange('credit_note_no', e.target.value)} 
          />
          <InputDate 
            label="วันที่ใบลดหนี้" 
            value={formData.credit_note_date} 
            onChange={(val) => handleChange('credit_note_date', val)} 
          />
          <Input 
            label="Vat" 
            value={formData.vat} 
            onChange={(e) => handleChange('vat', e.target.value)} 
          />
          <div className="flex flex-col justify-center">
            <span className="text-sm font-bold text-gray-700 mb-2">ระบบที่เกี่ยวข้อง</span>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="system_type" 
                  checked={formData.system_type === 'parts'}
                  onChange={() => handleChange('system_type', 'parts')}
                  className="w-4 h-4 text-primary-500 border-gray-300 focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700">อะไหล่</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="system_type" 
                  checked={formData.system_type === 'sales'}
                  onChange={() => handleChange('system_type', 'sales')}
                  className="w-4 h-4 text-primary-500 border-gray-300 focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700">ขาย</span>
              </label>
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">หมายเหตุ</label>
            <textarea 
              rows={2}
              value={formData.remarks}
              onChange={(e) => handleChange('remarks', e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white shadow-sm"
            />
          </div>
        </FormSection>
      )}

      {(!activeTab || activeTab === 'attachments') && (
        <FormSection title="แนบไฟล์หลักฐาน (5 รูป)" cols={1}>
          <ImageAttachmentUpload 
            images={formData.evidence_images || {}} 
            onChange={(imgs: any) => handleChange('evidence_images', imgs)} 
          />
        </FormSection>
      )}

      <LookupModal
        open={isBookingLookupOpen}
        title="ค้นหาใบจอง"
        columns={[
          { key: 'booking_code', label: 'เลขที่ใบจอง', width: '20%' },
          { key: 'customer_name', label: 'ชื่อลูกค้า', width: '30%' },
          { key: 'booking_branch', label: 'สาขา', width: '20%' },
          { key: 'deposit_amount', label: 'ยอดมัดจำ', width: '20%' },
        ]}
        data={bookingLookupData}
        onSelect={(row) => {
          setFormData((prev: any) => ({
            ...prev,
            booking_code: row.booking_code,
            customer_code: row.customer_code,
            customer_name: row.customer_name,
            booking_branch_code: row.booking_branch,
            original_deposit_amount: row.deposit_amount,
            booking_receipt_no: row.receipt_no,
            payment_for_code: PAYMENT_FOR_OPTIONS[0]?.code ?? '',
            payment_for_details: PAYMENT_FOR_OPTIONS[0]?.name ?? '',
            refund_method_code: REFUND_METHOD_OPTIONS[0]?.code ?? '',
            refund_method_details: REFUND_METHOD_OPTIONS[0]?.name ?? '',
            payer_code: row.customer_code,
            payer_name: row.customer_name,
            credit_note_reason_code: '',
            credit_note_details: '',
            revenue_recognition_code: '',
            revenue_recognition_details: '',
            remarks: '',
            refund_amount: 0
          }));
        }}
        onClose={() => setIsBookingLookupOpen(false)}
      />
    </div>
  );
};
