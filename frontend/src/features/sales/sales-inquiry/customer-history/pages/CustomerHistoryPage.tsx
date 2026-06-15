import React, { useState } from 'react';
import { MdHistory } from 'react-icons/md';
import { TbSearch, TbLoader } from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import { CustomerHistorySearch } from '../components/CustomerHistorySearch';
import { CustomerProfileTab } from '../components/CustomerProfileTab';
import { PurchasedAccountTab } from '../components/PurchasedAccountTab';
import { CanceledAccountTab } from '../components/CanceledAccountTab';

export const CustomerHistoryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'purchased' | 'canceled'>('profile');
  const [isSearching, setIsSearching] = useState(false);

  const tabs = [
    { id: 'profile', label: 'ประวัติลูกค้า' },
    { id: 'purchased', label: 'รายการบัญชีที่ซื้อ' },
    { id: 'canceled', label: 'บัญชีที่เลิกใช้แล้ว' },
  ];

  const handleSearch = () => {
    setIsSearching(true);
    // Simulate network delay for search
    setTimeout(() => {
      setIsSearching(false);
    }, 1000);
  };

  return (
    <div className="flex h-full flex-col bg-gray-50/50 relative">
      <StickyFormHeader
        title="สอบถามประวัติลูกค้า"
        icon={MdHistory}
        onBack={() => window.history.back()}
        extraActions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
            >
              ยกเลิก
            </button>
            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="px-5 py-2 bg-gray-950 hover:bg-primary-500 disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
            >
              {isSearching ? <TbLoader size={15} className="animate-spin" /> : <TbSearch size={15} />}
              {isSearching ? 'กำลังค้นหา...' : 'สอบถาม'}
            </button>
          </div>
        }
      />
      
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="w-full space-y-6">
          
          {/* Tabs Navigation */}
          <div>
            <LineTabs 
              tabs={tabs} 
              activeTab={activeTab} 
              onChange={(id) => setActiveTab(id as 'profile' | 'purchased' | 'canceled')} 
            />
          </div>

          {/* Search Form (Changes based on Active Tab) */}
          <CustomerHistorySearch activeTab={activeTab} />

          {/* Data Tables Content */}
          <div className="min-h-[400px]">
            {activeTab === 'profile' && <CustomerProfileTab isLoading={isSearching} />}
            {activeTab === 'purchased' && <PurchasedAccountTab isLoading={isSearching} />}
            {activeTab === 'canceled' && <CanceledAccountTab isLoading={isSearching} />}
          </div>

        </div>
      </div>
    </div>
  );
};
