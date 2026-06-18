import { SectionTitle } from '../data-display/Typography';
import React from 'react';
import { createPortal } from 'react-dom';
import { TbCar, TbX } from 'react-icons/tb';

interface VehicleDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: any;
}

const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({ isOpen, onClose, formData }) => {
  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-[800px] max-w-[95vw] overflow-hidden transform transition-all duration-300 scale-100">
        <div className="bg-gradient-to-r from-primary-500 to-red-600 px-6 py-4 flex items-center justify-between">
          <SectionTitle className="text-xl font-bold text-white flex items-center gap-2">
            <TbCar className="w-6 h-6" />
            รายละเอียดทรัพย์สิน
          </SectionTitle>
          <button onClick={onClose} className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors">
            <TbX className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-8 bg-gray-50/50">
          <div className="grid grid-cols-2 gap-x-12 gap-y-5">
            {/* Left Column */}
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">เลขตัวถัง</label>
                 <input type="text" readOnly className="flex-1 bg-blue-50 border border-blue-200 text-blue-700 font-normal px-3 py-2 rounded-lg text-sm focus:outline-none" value={formData?.chassisNo || formData?.chassis_number || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">ยี่ห้อ</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.brand || formData?.brand_name || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">แบบ</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.style || formData?.model_desc || formData?.model_name || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">ขนาด(ซีซี)</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-blue-600 text-right font-normal" value={formData?.cc || formData?.engine_size || formData?.size || formData?.displacement || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">เลขอ้างอิง</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.referenceNo || formData?.referenceDocumentNo || formData?.saleDocumentNo || formData?.ref_no || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">สาขา</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-blue-600 font-normal" value={formData?.branch_id || formData?.branch_name || formData?.branchName || ''} />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">เลขเครื่องยนต์</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 text-indigo-700 font-normal px-3 py-2 rounded-lg text-sm focus:outline-none" value={formData?.engineNo || formData?.engine_no || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">รุ่น</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.model || formData?.variant || formData?.series || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">สี</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-indigo-600 font-normal" value={formData?.color || formData?.color_name || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">สถานะ(N,O)</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-indigo-600 font-normal" value={formData?.status || formData?.vehicle_status || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">เลขกุญแจ</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.keyNo || formData?.key_no || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-medium text-gray-700 text-left flex-shrink-0">ราคาขาย</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData?.sellingPrice || formData?.vehiclePrice || formData?.sale_price_vat || formData?.netVehiclePrice ? `฿${Number(formData?.sellingPrice || formData?.vehiclePrice || formData?.sale_price_vat || formData?.netVehiclePrice).toLocaleString()}` : ''} />
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 flex justify-end items-center rounded-b-2xl">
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

export default VehicleDetailModal;
