import React, { useState, useEffect } from 'react';
import { TbReceiptRefund } from 'react-icons/tb';
import { Button, InputField as Input, SelectField as Select, DatePicker as InputDate, FormSection } from '@/components/forms';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { BookingRefund } from '../mocks/booking-refund.mock';
import { ImageAttachmentUpload } from './ImageAttachmentUpload';

interface BookingRefundFormProps {
  item?: BookingRefund;
  onClose: () => void;
  onSave: (data: any) => void;
}

export const BookingRefundForm: React.FC<BookingRefundFormProps> = ({ item, onClose, onSave }) => {
  const [isBookingLookupOpen, setIsBookingLookupOpen] = useState(false);
  const [formData, setFormData] = useState<any>({
    refund_no: '98TR-241100001',
    refund_date: new Date().toISOString().split('T')[0],
    
    booking_code: '',
    booking_branch_code: '',
    booking_receipt_no: '',
    
    customer_code: '',
    customer_name: '',

    payment_for_code: '',
    payment_for_details: '',
    
    refund_method_code: '',
    refund_method_details: '',

    payer_code: '',
    payer_name: '',
    
    credit_note_reason_code: '',
    credit_note_details: '',
    
    credit_note_no: '',
    credit_note_date: '',
    vat: 0,
    system_type: 'sales',

    original_deposit_amount: 0,
    refund_amount: 0,
    difference_amount: 0,
    
    revenue_recognition_code: '',
    revenue_recognition_details: '',
    remarks: '',
    
    evidence_images: {},
    status: 'pending',
    ...item
  });

  useEffect(() => {
    const diff = (formData.original_deposit_amount || 0) - (formData.refund_amount || 0);
    setFormData((prev: any) => ({ ...prev, difference_amount: diff }));
  }, [formData.original_deposit_amount, formData.refund_amount]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="flex flex-col h-full bg-white animate-in slide-in-from-bottom-4 duration-500">
      <StickyFormHeader
        title={item ? 'แก้ไขบันทึกคืนเงินมัดจำ' : 'บันทึกคืนเงินมัดจำ'}
        icon={TbReceiptRefund}
        onBack={onClose}
        onSave={() => onSave(formData)}
        docNo={formData.refund_no}
        docLabel="เลขที่ใบคืนมัดจำ"
      />

      <div className="flex-1 min-h-0 bg-gray-50/30 p-8 relative overflow-y-auto">
        <div className="space-y-8">