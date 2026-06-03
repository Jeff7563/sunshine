import React, { useState } from 'react';
import { MdHistory } from 'react-icons/md';
import { TbSearch, TbLoader } from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import Button from '@/components/forms/Button';
import { GuarantorHistorySearch } from '../components/GuarantorHistorySearch';
import { GuarantorProfileTab } from '../components/GuarantorProfileTab';
import { GuaranteedAccountTab } from '../components/GuaranteedAccountTab';

export const GuarantorHistoryPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'profile' | 'guaranteed'>('profile');
  const [isSearching, setIsSearching] = useState(false);

  const tabs = [
    { id: 'profile', label: 'ประวัติผู้ค้ำประกัน' },
    { id: 'guaranteed', label: 'บัญชีที่ค้ำประกัน' }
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
        title="สอบถามประวัติการค้ำประกัน" 
        icon={MdHistory}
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
              icon={isSearching ? (props) => <TbLoader {...props} className={`animate-spin ${props.className}`} /> : TbSearch}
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
              onChange={(id) => setActiveTab(id as 'profile' | 'guaranteed')} 
            />
          </div>

          <GuarantorHistorySearch activeTab={activeTab} />

          {/* Tab Content */}
          <div className="pt-6">
            {activeTab === 'profile' && <GuarantorProfileTab isLoading={isSearching} />}
            {activeTab === 'guaranteed' && <GuaranteedAccountTab isLoading={isSearching} />}
          </div>

        </div>
      </div>
    </div>
  );
};
