import React, { useState } from 'react';
import { MdCancel } from 'react-icons/react-icons-md'; // We'll just use a generic icon, maybe from md. Let's use TbCancel or something? Wait, react-icons/md has MdCancel
import { MdCancelPresentation } from 'react-icons/md';
import { TbLoader } from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import Button from '@/components/forms/Button';
import { CanceledContractSearch } from '../components/CanceledContractSearch';
import { CanceledContractTab } from '../components/CanceledContractTab';

export const CanceledContractPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'canceled'>('canceled');
  const [isSearching, setIsSearching] = useState(false);

  const tabs = [
    { id: 'canceled', label: 'สัญญาที่ถูกยกเลิก' }
  ];

  const handleSearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      <StickyFormHeader 
        title="สอบถามสัญญาที่ถูกยกเลิก" 
        icon={MdCancelPresentation}
        extraActions={
          <div className="flex items-center gap-2">
            <Button 
              type="button" 
              variant="outline"
              size="md"
            >
              ยกเลิก
            </Button>
            <Button 
              type="button" 
              variant="dark"
              size="md"
              onClick={handleSearch}
              disabled={isSearching}
            >
              {isSearching ? 'กำลังค้นหา...' : 'สอบถาม'}
            </Button>
          </div>
        }
      />

      <div className="flex-1 p-6">
        <div className="w-full">
          {/* Tabs Navigation */}
          <div className="mb-6">
            <LineTabs 
              tabs={tabs} 
              activeTab={activeTab} 
              onChange={(id) => setActiveTab(id as 'canceled')} 
            />
          </div>

          <CanceledContractSearch />

          {/* Tab Content */}
          <div className="pt-6">
            {activeTab === 'canceled' && <CanceledContractTab isLoading={isSearching} />}
          </div>

        </div>
      </div>
    </div>
  );
};
