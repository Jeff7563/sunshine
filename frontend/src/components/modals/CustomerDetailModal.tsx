import { SectionTitle } from '../data-display/Typography';
import React from 'react';
import { createPortal } from 'react-dom';
import { TbUser, TbX, TbPhoto } from 'react-icons/tb';

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: any;
}

const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({ isOpen, onClose, formData }) => {
  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-[800px] max-w-[95vw] overflow-hidden transform transition-all duration-300 scale-100 flex flex-col max-h-[90vh]">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between shrink-0">
          <SectionTitle className="text-xl font-bold text-white flex items-center gap-2">
            <TbUser className="w-6 h-6" />
            ที่อยู่ลูกค้า
          </SectionTitle>
          <button onClick={onClose} className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors">
            <TbX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {/* Section: Address Info */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-gray-800 border-b pb-2 mb-4">ข้อมูลที่อยู่</h4>
            <div className="flex items-center gap-4">
               <label className="w-28 text-sm font-medium text-gray-700 text-left shrink-0">รหัสลูกค้า</label>
               <div className="flex-1 min-w-0">
                 <input type="text" readOnly className="w-2/3 min-w-0 bg-gray-100 border border-gray-200 text-red-600 font-normal px-3 py-2 rounded-lg text-sm focus:outline-none" value={formData?.customerId || formData?.customerCode || ''} />
               </div>
            </div>

            <div className="flex items-center gap-4">
               <label className="w-28 text-sm font-medium text-gray-700 text-left shrink-0">ชื่อ-สกุล</label>
               <div className="flex-1 flex gap-2 min-w-0">
                 <input type="text" readOnly className="w-20 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.prefix || ''} />
                 <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.firstName || ''} />
                 <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.lastName || ''} />
               </div>
            </div>

            <div className="flex items-center gap-4">
               <label className="w-28 text-sm font-medium text-gray-700 text-left shrink-0">ที่อยู่</label>
               <div className="flex-1 flex gap-2 min-w-0">
                 <input type="text" readOnly className="w-1/3 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.houseNo || formData?.address1 || ''} />
                 <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.village || formData?.address2 || ''} />
               </div>
            </div>

            <div className="flex items-center gap-4">
               <label className="w-28 text-sm font-medium text-gray-700 text-left shrink-0">ถนน</label>
               <div className="flex-1 flex gap-2 min-w-0">
                 <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.street || ''} />
               </div>
            </div>

            <div className="flex items-center gap-4">
               <label className="w-28 text-sm font-medium text-gray-700 text-left shrink-0">ตำบล</label>
               <div className="flex-1 flex gap-2 min-w-0">
                 <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.subDistrict || ''} />
               </div>
            </div>

            <div className="flex items-center gap-4">
               <label className="w-28 text-sm font-medium text-gray-700 text-left shrink-0">อำเภอ</label>
               <div className="flex-1 flex gap-2 min-w-0">
                 <input type="text" readOnly className="w-1/3 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.districtCode || ''} />
                 <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.district || ''} />
               </div>
            </div>

            <div className="flex items-center gap-4">
               <label className="w-28 text-sm font-medium text-gray-700 text-left shrink-0">จังหวัด</label>
               <div className="flex-1 flex gap-2 min-w-0">
                 <input type="text" readOnly className="w-1/3 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.provinceCode || ''} />
                 <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.province || ''} />
               </div>
            </div>

            <div className="flex items-center gap-4">
               <label className="w-28 text-sm font-medium text-gray-700 text-left shrink-0">รหัสไปรษณีย์</label>
               <div className="w-1/3 min-w-0 pr-4">
                 <input type="text" readOnly className="w-full min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.zipCode || ''} />
               </div>
               <label className="w-16 text-sm font-medium text-gray-700 text-left shrink-0">โทรศัพท์</label>
               <div className="flex-1 min-w-0">
                 <input type="text" readOnly className="w-full min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.customerPhone || formData?.phone || ''} />
               </div>
            </div>
          </div>

          {/* Section: Payment Info */}
          <div className="mt-8 space-y-4">
            <h4 className="text-sm font-bold text-gray-800 border-b pb-2 mb-4">ข้อมูลการชำระเงิน (ประวัติการผ่อนชำระ)</h4>
            
            {/* If there's an active contract/payment history, we show it here. Mocked for design. */}
            <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-5 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">เลขที่สัญญา / สินค้า</label>
                  <div className="font-semibold text-gray-800">{formData?.paymentInfo?.contractNo || 'CT-2406-0012 (HONDA WAVE 110i)'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">ค่างวด (บาท/เดือน)</label>
                  <div className="font-semibold text-gray-800 text-lg text-blue-700">{formData?.paymentInfo?.installmentAmount || '2,450.00'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">ยอดค้างชำระ (บาท)</label>
                  <div className="font-bold text-red-600 text-lg">{formData?.paymentInfo?.overdueAmount || '0.00'}</div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">จำนวนงวดที่เหลือ</label>
                  <div className="font-semibold text-gray-800">
                    <span className="text-xl text-primary-600">{formData?.paymentInfo?.remainingInstallments || '18'}</span> / 36 งวด
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 flex justify-between items-center shrink-0">
          <button type="button" className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:shadow-sm font-medium transition-all">
            <TbPhoto className="w-5 h-5 text-gray-500" />
            รูปภาพ
          </button>
          <button type="button" onClick={onClose} className="flex items-center gap-2 px-6 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 shadow-md hover:shadow-lg font-medium transition-all">
            <TbX className="w-5 h-5" />
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CustomerDetailModal;
