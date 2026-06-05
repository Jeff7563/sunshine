import React, { useState } from 'react';
import { TbReceipt, TbSettings } from 'react-icons/tb';
import { DepositReceipt, MOCK_DEPOSIT_RECEIPT } from '../mocks/deposit-receipt.mock';
import { DepositReceiptForm } from '../components/DepositReceiptForm';
import { DepositMappingModal } from '../components/DepositMappingModal';
import { toast } from 'sonner';
import StickyFormHeader from '@/components/layout/StickyFormHeader';

export const DepositReceiptPage: React.FC = () => {
  const [data, setData] = useState<DepositReceipt>(MOCK_DEPOSIT_RECEIPT);
  const [showMappingModal, setShowMappingModal] = useState(false);

  const handleChange = (field: keyof DepositReceipt, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    toast.success('บันทึกข้อมูลรับเงินมัดจำเรียบร้อยแล้ว');
  };

  const handleCancel = () => {
    // Reset to mock
    setData(MOCK_DEPOSIT_RECEIPT);
    toast.info('ยกเลิกการแก้ไขแล้ว');
  };

  return (
    <div className="space-y-6 h-full overflow-y-auto pb-32">
      <StickyFormHeader
        title="บันทึกรับเงินมัดจำจากลูกหนี้"
        icon={TbReceipt}
        onBack={handleCancel}
        onSave={handleSave}
        saveLabel="บันทึกรับเงิน"
        extraActions={
          <button 
            onClick={() => setShowMappingModal(true)}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-blue-600 transition-colors shadow-sm"
            title="ตั้งค่ารหัสชำระค่าเงินมัดจำ"
          >
            <TbSettings size={20} />
          </button>
        }
      />

      <div className="px-8">
        {/* Main Form */}
        <DepositReceiptForm data={data} onChange={handleChange} />
      </div>

      {/* Settings Modal */}
      {showMappingModal && (
        <DepositMappingModal onClose={() => setShowMappingModal(false)} />
      )}
    </div>
  );
};
