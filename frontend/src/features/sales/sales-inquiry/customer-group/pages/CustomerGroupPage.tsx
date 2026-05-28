import React, { useState } from 'react';
import { MdGroup } from 'react-icons/md';
import { TbSearch, TbLoader } from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import Button from '@/components/forms/Button';
import { CustomerGroupSearch } from '../components/CustomerGroupSearch';
import { CustomerGroupTab } from '../components/CustomerGroupTab';

export const CustomerGroupPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'group'>('group');
  const [isSearching, setIsSearching] = useState(false);

  const tabs = [
    { id: 'group', label: 'กลุ่มลูกค้า' }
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
        title="สอบถามกลุ่มลูกค้า" 
        icon={MdGroup}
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
              สอบถาม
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
              onChange={(id) => setActiveTab(id as 'group')} 
            />
          </div>

          <CustomerGroupSearch />

          {/* Tab Content */}
          <div className="pt-6">
            {activeTab === 'group' && <CustomerGroupTab isLoading={isSearching} />}
          </div>

        </div>
      </div>
    </div>
  );
};
