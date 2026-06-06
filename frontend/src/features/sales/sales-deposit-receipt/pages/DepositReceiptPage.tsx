import React, { useState } from 'react';
import { TbReceipt } from 'react-icons/tb';
import { DepositReceipt, MOCK_DEPOSIT_RECEIPT } from '../mocks/deposit-receipt.mock';
import { DepositReceiptForm } from '../components/DepositReceiptForm';
import { toast } from 'sonner';
import StickyFormHeader from '@/components/layout/StickyFormHeader';

export const DepositReceiptPage: React.FC = () => {
  const [data, setData] = useState<DepositReceipt>(MOCK_DEPOSIT_RECEIPT);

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
    <div className="space-y-6 pb-32">
      <StickyFormHeader
        title="บันทึกรับเงินมัดจำจากลูกหนี้"
        icon={TbReceipt}
        onBack={handleCancel}
        onSave={handleSave}
        saveLabel="บันทึกรับเงิน"
      />

      <div className="px-8">
        {/* Main Form */}
        <DepositReceiptForm data={data} onChange={handleChange} />
      </div>
    </div>
  );
};
