import { SectionTitle } from '@/components';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TbReceipt, TbCheck, TbArrowLeft } from 'react-icons/tb';
import { PageTitle } from '@/components/data-display/Typography';

const RefundLandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <button 
          onClick={() => navigate('/sales')}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-colors shadow-sm"
        >
          <TbArrowLeft size={20} />
        </button>
        <PageTitle>คืนเงินมัดจำ</PageTitle>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={() => navigate('/sales/booking-refund')}
          className="flex items-start gap-4 p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:border-primary-400 hover:shadow-md transition-all text-left"
        >
          <div className="p-3 bg-primary-50 rounded-lg text-primary-500">
            <TbReceipt size={24} />
          </div>
          <div>
            <SectionTitle as="h3" className="font-bold text-gray-900">บันทึกคืนเงินมัดจำ</SectionTitle>
            <p className="text-sm text-gray-500 mt-1">สร้างรายการขอคืนเงินมัดจำ</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/sales/booking-refund-approval')}
          className="flex items-start gap-4 p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:border-primary-400 hover:shadow-md transition-all text-left"
        >
          <div className="p-3 bg-primary-50 rounded-lg text-primary-500">
            <TbCheck size={24} />
          </div>
          <div>
            <SectionTitle as="h3" className="font-bold text-gray-900">อนุมัติคืนเงินมัดจำ</SectionTitle>
            <p className="text-sm text-gray-500 mt-1">ตรวจสอบและอนุมัติรายการคืนเงิน</p>
          </div>
        </button>
      </div>
    </div>
  );
};

export default RefundLandingPage;
