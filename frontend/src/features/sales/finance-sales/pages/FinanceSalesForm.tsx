import React, { useState } from 'react';
import { TbClipboardCheck } from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';

// Tabs
import { FinancialTab } from '../components/tabs/FinancialTab';
import { FeesAndInsuranceTab } from '../components/tabs/FeesAndInsuranceTab';
import { ProductDetailsTab } from '../components/tabs/ProductDetailsTab';
import { AccessoriesTab } from '../components/tabs/AccessoriesTab';
import { AttachmentsTab } from '../components/tabs/AttachmentsTab';
import { TopSection } from '../components/TopSection';
import { LookupModal, Button } from '@/components/forms';

export default function FinanceSalesForm({ setViewMode }: { setViewMode?: (mode: string) => void }) {
  const [activeTab, setActiveTab] = useState('financial');
  const [modalOpen, setModalOpen] = useState<{ field: string; open: boolean }>({ field: '', open: false });

  const [formData, setFormData] = useState<any>({
    financePriceBeforeTax: 0,
    financePriceTax: 0,
    financePriceTotal: 0,
    hasInvoice: false,
    invoiceDate: '',
    downDiscount: 0,
    downBeforeTax: 0,
    downTax: 0,
    downTotal: 0,
    reservationNo: '',
    tradeInCarNo: '',
    advancePayment: 0,
    remainingBalance: 0,
    
    actPaymentType: '',
    actFee: 0,
    insurancePaymentType: '',
    insuranceYears: 1,
    insuranceFee: 0,
    netPayable: 0,
    deliveryFee: 0,
    financeCommission: 0,
    
    chassisNo: '',
    engineNo: '',
    brand: '',
    model: '',
    variant: '',
    color: '',
    cc: '',
    condition: '',
    grade: '',
    
    accessories: [],
    attachments: {}
  });

  const setField = (key: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: value }));
  };

  const formState = { formData, setField };

  const tabs = [
    { id: 'financial', label: 'ข้อมูลการเงินและการชำระเงิน' },
    { id: 'fees', label: 'ค่าใช้จ่ายและประกันภัย' },
    { id: 'product', label: 'รายละเอียดสินค้า' },
    { id: 'accessories', label: 'ของแถม' },
    { id: 'attachments', label: 'เอกสารแนบ' },
  ];

  const handleSetModalOpen = (field: string, open: boolean) => {
    setModalOpen({ field, open });
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'financial':
        return <FinancialTab formState={formState} setModalOpen={handleSetModalOpen} readOnly={false} />;
      case 'fees':
        return <FeesAndInsuranceTab formState={formState} readOnly={false} />;
      case 'product':
        return <ProductDetailsTab formState={formState} setModalOpen={handleSetModalOpen} readOnly={false} />;
      case 'accessories':
        return <AccessoriesTab formState={formState} readOnly={false} />;
      case 'attachments':
        return <AttachmentsTab formState={formState} readOnly={false} />;
      default:
        return null;
    }
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="บันทึกใบคำขอจัดไฟแนนซ์"
          icon={TbClipboardCheck}
          onBack={() => setViewMode ? setViewMode('dashboard') : window.history.back()}
          topOffset="top-0"
          extraActions={
            <div className="flex gap-2 items-center">
              <Button variant="outline" className="bg-gray-100 hover:bg-gray-200 border-transparent text-gray-700" onClick={() => setViewMode ? setViewMode('dashboard') : window.history.back()}>
                ยกเลิก
              </Button>
              <Button 
                variant="primary" 
                className="shadow-primary-500/20"
                onClick={() => alert('บันทึกข้อมูลเรียบร้อย!')}
              >
                บันทึกข้อมูล
              </Button>
            </div>
          }
        />

        <TopSection formState={formState} readOnly={false} />

        <div className="mt-4 px-8 border-b border-gray-200 shrink-0">
          <LineTabs
            className="!static !top-0"
            tabs={tabs}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id)}
          />
        </div>

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
            {renderActiveTab()}
          </div>
        </div>
      </div>
      
      <LookupModal
        open={modalOpen.open}
        title={`ค้นหา ${modalOpen.field}`}
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onSelect={(row: any) => setField(modalOpen.field, row.name || row.code)}
        onClose={() => setModalOpen({ field: '', open: false })}
        lazy={false}
      />
    </div>
  );
}