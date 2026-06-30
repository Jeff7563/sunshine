import { createPortal } from 'react-dom';
import { TbUser, TbX } from 'react-icons/tb';
import { SectionTitle } from '@/components';

interface HirerBuyerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: {
    customerCode?: string;
    customerName?: string;
    prefix?: string;
    firstName?: string;
    lastName?: string;
    idCard?: string;
    contactAddress?: string;
    address?: string;
    phone?: string;
    referencePerson?: string;
  };
}

const ReadonlyRow = ({ label, value }: { label: string; value?: string }) => (
  <div className="flex items-start gap-4">
    <label className="w-36 shrink-0 pt-2 text-sm font-medium text-gray-700 text-left">{label}</label>
    <div className="flex-1 min-w-0">
      <input
        type="text"
        readOnly
        className="w-full bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm text-gray-700 focus:outline-none"
        value={value || '-'}
      />
    </div>
  </div>
);

export const HirerBuyerDetailModal = ({ isOpen, onClose, formData }: HirerBuyerDetailModalProps) => {
  if (!isOpen || typeof document === 'undefined') return null;

  const fullName =
    formData.customerName ||
    [formData.prefix, formData.firstName, formData.lastName].filter(Boolean).join(' ').trim();

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-[680px] max-w-[95vw] overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4 flex items-center justify-between">
          <SectionTitle className="text-xl font-bold text-white flex items-center gap-2">
            <TbUser className="w-6 h-6" />
            รายละเอียดผู้เช่าซื้อ
          </SectionTitle>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <TbX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-4 bg-gray-50/50 max-h-[70vh] overflow-y-auto">
          <ReadonlyRow label="รหัสผู้เช่าซื้อ" value={formData.customerCode} />
          <ReadonlyRow label="ชื่อ-นามสกุล" value={fullName} />
          <ReadonlyRow label="เลขบัตรประชาชน" value={formData.idCard} />
          <ReadonlyRow label="ที่อยู่ที่ติดต่อได้" value={formData.contactAddress} />
          <ReadonlyRow label="ที่อยู่" value={formData.address} />
          <ReadonlyRow label="เบอร์โทรติดต่อ" value={formData.phone} />
          <ReadonlyRow label="ผู้อ้างอิง" value={formData.referencePerson} />
        </div>

        <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 flex justify-end rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 font-medium transition-all"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
