import { SectionTitle } from '@/components';
import React from 'react';
import { TbReceipt, TbCurrencyBaht } from 'react-icons/tb';

interface BookingPaymentTabProps {
  bookingId: number;
  amount: number;
}

export const BookingPaymentTab: React.FC<BookingPaymentTabProps> = ({ bookingId, amount }) => {
  // In a real app, you'd fetch the payment details for this bookingId.
  // For now, we use the total_booking_amount.

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-gray-50/50 rounded-t-2xl">
          <div className="w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center">
            <TbReceipt className="w-5 h-5" />
          </div>
          <SectionTitle as="h3" className="font-semibold text-gray-900">บันทึกรับเงินจอง</SectionTitle>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="p-4 rounded-xl border border-gray-100 bg-gray-50">
              <span className="text-sm text-gray-500 block mb-1">ยอดเงินจองรวมภาษี</span>
              <div className="text-3xl font-bold text-gray-900 flex items-center gap-1">
                <TbCurrencyBaht className="w-8 h-8 text-gray-400" />
                {amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </div>
            </div>
            
            <div className="p-4 rounded-xl border border-green-100 bg-green-50">
              <span className="text-sm text-green-700 block mb-1">สถานะการชำระเงิน</span>
              <div className="text-xl font-bold text-green-900 mt-1">
                ชำระแล้ว (รหัสใบเสร็จ: RE-2026-0001)
              </div>
            </div>
          </div>

          <div className="border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500">ลำดับ</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500">ประเภทการรับเงิน</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500">ธนาคาร</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500">เลขที่อ้างอิง</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 text-right">จำนวนเงิน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 text-sm text-gray-900">1</td>
                  <td className="py-3 px-4 text-sm text-gray-900">เงินโอน</td>
                  <td className="py-3 px-4 text-sm text-gray-900">ธนาคารกสิกรไทย (KBANK)</td>
                  <td className="py-3 px-4 text-sm text-gray-900">TRX-99887766</td>
                  <td className="py-3 px-4 text-sm font-medium text-gray-900 text-right">
                    {amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
