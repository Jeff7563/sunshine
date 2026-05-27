import React, { useState } from 'react';
import { MdArchive } from 'react-icons/md';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import Button from '@/components/forms/Button';
import { MovedSystemDataSearch } from '../components/MovedSystemDataSearch';
import { AccountListTab } from '../components/AccountListTab';
import { ContractTableTab } from '../components/ContractTableTab';

export const MovedSystemDataPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'account' | 'contract'>('account');
  const [isSearching, setIsSearching] = useState(false);

  const tabs = [
    { id: 'account', label: 'รายการบัญชี' },
    { id: 'contract', label: 'ตารางสัญญา' }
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
        title="สอบถามข้อมูลที่ย้ายออกนอกระบบแล้ว" 
        icon={MdArchive}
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
              onChange={(id) => setActiveTab(id as 'account' | 'contract')} 
            />
          </div>

          <MovedSystemDataSearch />

          {/* Tab Content */}
          <div className="pt-2">
            {activeTab === 'account' && <AccountListTab isLoading={isSearching} />}
            {activeTab === 'contract' && <ContractTableTab isLoading={isSearching} />}
          </div>

        </div>
      </div>
    </div>
  );
};
