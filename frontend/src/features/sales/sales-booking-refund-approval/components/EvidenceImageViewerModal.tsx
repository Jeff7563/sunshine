import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TbX, TbPhoto, TbFiles } from 'react-icons/tb';
import { BookingRefund } from '../../sales-booking-refund/types/booking-refund.types';


interface EvidenceImageViewerModalProps {
  item: BookingRefund | null;
  initialImageKey?: string;
  onClose: () => void;
}

export const EvidenceImageViewerModal: React.FC<EvidenceImageViewerModalProps> = ({ item, initialImageKey, onClose }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'images'>('info');
  const [currentKey, setCurrentKey] = useState<string>('');

  useEffect(() => {
    if (item && initialImageKey) {
      setCurrentKey(initialImageKey);
    } else if (item) {
      setCurrentKey(Object.keys(item.evidence_images || {})[0] || '');
    }
  }, [item, initialImageKey]);

  if (!item) return null;

  // Type assertion for key access since our mock types are loose
  const evidenceImages = item.evidence_images as Record<string, string>;
  const imageUrl = currentKey ? evidenceImages[currentKey] : '';
  const allKeys = Object.keys(evidenceImages || {});

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      {/* Modal Container */}
      <div 
        className="flex bg-white rounded-[2rem] overflow-hidden shadow-2xl max-w-6xl w-full max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Main Image Area */}
        <div className="flex-1 flex items-center justify-center relative p-8 bg-gray-100/80">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={currentKey} 
              className="max-w-full max-h-full object-contain rounded-xl drop-shadow-xl" 
            />
          ) : (
            <div className="text-gray-400 text-lg font-medium">ไม่พบรูปภาพ</div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="w-[360px] bg-white flex flex-col shrink-0 border-l border-gray-100">
          <div className="flex justify-between items-center px-4 pt-4 pb-2 border-b border-gray-100">
            <div className="font-bold text-gray-800 text-lg">รายละเอียดไฟล์แนบ</div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
              <TbX size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 px-2 bg-gray-50/50 shrink-0">
              <button 
                  onClick={() => setActiveTab('info')}
                  className={`flex-1 pb-3 pt-3 text-sm font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${activeTab === 'info' ? 'text-blue-600 border-blue-600 bg-blue-50/30' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
              >
                  <TbPhoto size={18} /> ข้อมูลไฟล์
              </button>
              <button 
                  onClick={() => setActiveTab('images')}
                  className={`flex-1 pb-3 pt-3 text-sm font-semibold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${activeTab === 'images' ? 'text-blue-600 border-blue-600 bg-blue-50/30' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
              >
                  <TbFiles size={18} /> รูปทั้งหมด ({allKeys.length})
              </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5">
              {activeTab === 'info' && (
                  <div className="space-y-3">
                      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <div className="text-xs text-gray-400 mb-1">สถานะ</div>
                          <div className="text-sm font-semibold text-green-600 flex items-center gap-1.5">
                              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>อัปโหลดเรียบร้อยแล้ว
                          </div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <div className="text-xs text-gray-400 mb-1">ชื่อไฟล์อ้างอิง</div>
                          <div className="text-sm font-semibold text-gray-800 uppercase">{currentKey}</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <div className="text-xs text-gray-400 mb-1">วันที่แนบไฟล์</div>
                          <div className="text-sm font-semibold text-gray-800">
                              {item.refund_date}
                          </div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <div className="text-xs text-gray-400 mb-1">ขนาดไฟล์ (โดยประมาณ)</div>
                          <div className="text-sm font-semibold text-gray-800">431 KB</div>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <div className="text-xs text-gray-400 mb-1">ความละเอียด</div>
                          <div className="text-sm font-semibold text-gray-800">1835 × 1157 px</div>
                      </div>
                      <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 mt-2">
                          <div className="text-xs text-blue-600 font-medium mb-1">ความปลอดภัย (Secure Processing)</div>
                          <div className="text-xs text-blue-800 leading-relaxed">ข้อมูลและรูปภาพในหน้านี้ใช้สำหรับให้ผู้อนุมัติตรวจสอบภายในเท่านั้น ไม่มีการบันทึกลงเครื่อง หรือส่งต่อให้บุคคลภายนอก</div>
                      </div>
                  </div>
              )}
              
              {activeTab === 'images' && (
                  <div className="grid grid-cols-2 gap-3">
                      {allKeys.map(key => (
                          <div 
                              key={key} 
                              onClick={() => setCurrentKey(key)}
                              className={`cursor-pointer rounded-xl overflow-hidden border-2 transition-all group ${currentKey === key ? 'border-blue-500 shadow-md ring-2 ring-blue-100' : 'border-gray-200 hover:border-blue-400'}`}
                          >
                              <div className="h-28 bg-gray-100 relative">
                                  <img src={evidenceImages[key]} className="w-full h-full object-cover" alt={key} />
                                  {currentKey !== key && (
                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                      <TbPhoto className="text-white w-6 h-6" />
                                    </div>
                                  )}
                              </div>
                              <div className={`text-center py-2 text-xs font-semibold uppercase ${currentKey === key ? 'bg-blue-50 text-blue-700' : 'bg-white text-gray-600 group-hover:bg-blue-50/50'}`}>
                                  {key}
                              </div>
                          </div>
                      ))}
                  </div>
              )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
