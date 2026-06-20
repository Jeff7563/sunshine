import React, { useState } from 'react';
import { Button, InputField as Input, SelectField as Select, DatePicker as InputDate, FormSection } from '@/components/forms';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { ImageAttachmentUpload } from './ImageAttachmentUpload';

interface BookingRefundFormProps {
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  handleChange: (field: string, value: any) => void;
  activeTab?: string;
}

export const BookingRefundForm: React.FC<BookingRefundFormProps> = ({ formData, setFormData, handleChange, activeTab }) => {
  const [isBookingLookupOpen, setIsBookingLookupOpen] = useState(false);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      {(!activeTab || activeTab === 'document_details') && (
        <FormSection title="ข้อมูลเอกสารและรายละเอียด" cols={4}>
          <LookupField 
            label="อ้างถึงเลขที่ใบจอง" 
            value={formData.booking_code} 
            onClick={() => setIsBookingLookupOpen(true)}
          />
          <InputDate 
            label="วันที่คืนมัดจำ *" 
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
            onClick={() => {}}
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
            onClick={() => {}}
          />
          <Input 
            label="ชื่อ-นามสกุล (ลูกค้า)" 
            value={formData.customer_name} 
            disabled 
            className="bg-gray-50"
          />
          <LookupField 
            label="รับชำระค่า" 
            value={formData.payment_for_code} 
            onClick={() => {}}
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
            onClick={() => {}}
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
            onClick={() => {}}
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
            onClick={() => {}}
          />
          <Input 
            label="รายละเอียดสาเหตุ" 
            value={formData.credit_note_details} 
            disabled 
            className="bg-gray-50"
          />
          <LookupField 
            label="รับรู้รายได้ (ผลต่าง > 0)" 
            value={formData.revenue_recognition_code} 
            onClick={() => {}}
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
            label="ยอดเงินมัดจำเดิม (บาท)" 
            value={formData.original_deposit_amount} 
            disabled 
            className="bg-gray-50 font-normal text-right"
          />
          <Input 
            label="ยอดเงินคืนลูกค้า (บาท) *" 
            value={formData.refund_amount} 
            onChange={(e) => handleChange('refund_amount', Number(e.target.value))} 
            className="font-bold text-primary-600 border-primary-200 focus:border-primary-500 text-right"
          />
          <Input 
            label="มูลค่าส่วนต่าง (บาท)" 
            value={formData.difference_amount} 
            disabled
            className="bg-gray-50 font-normal text-right"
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
        data={[
          { id: 1, booking_code: '98RV-241100006', customer_code: '98ARS0001471', customer_name: 'นางสาวพลอยไพลิน ไชยะมาตย์', booking_branch: 'ฝฝ', deposit_amount: 500, receipt_no: '' }
        ]}
        onSelect={(row) => {
          setFormData((prev: any) => ({
            ...prev,
            booking_code: row.booking_code,
            customer_code: row.customer_code,
            customer_name: row.customer_name,
            booking_branch_code: row.booking_branch,
            original_deposit_amount: row.deposit_amount,
            booking_receipt_no: row.receipt_no,
            payment_for_code: '008',
            payment_for_details: 'รับชำระค่าเงินจอง',
            refund_method_code: '01',
            refund_method_details: 'เงินสด',
            payer_code: 'AC003',
            payer_name: 'รุ่งตะวัน วงค์เจริญ',
            credit_note_reason_code: 'A0002',
            credit_note_details: 'คืนเงินจองลูกค้าสินเชื่อไม่อนุมัติ',
            revenue_recognition_code: '',
            revenue_recognition_details: '',
            remarks: 'เก็บเงินกับลูกค้ายอดไม่หักจอง เลยต้องคืนเงินจองให้ลูกค้า',
            refund_amount: 500
          }));
        }}
        onClose={() => setIsBookingLookupOpen(false)}
      />
    </div>
  );
};
