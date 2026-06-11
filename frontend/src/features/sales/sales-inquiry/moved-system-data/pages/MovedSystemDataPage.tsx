import React, { useState } from 'react';
import { MdArchive } from 'react-icons/md';
import { TbFolderDown, TbFileInvoice, TbDatabaseExport } from 'react-icons/tb';
import { LineTabs } from '@/components/navigation/LineTabs';
import { SummaryCard } from '@/components/data-display';
import { MovedSystemDataSearch } from '../components/MovedSystemDataSearch';
import { AccountListTab } from '../components/AccountListTab';
import { ContractTableTab } from '../components/ContractTableTab';
import { SalesSubDashboardTemplate } from "@/features/sales/components/SalesSubDashboardTemplate";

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

  const summaryCards = [
    <SummaryCard key="1" label="รายการย้ายออกทั้งหมด" value={145} unit="รายการ" color="gray" icon={MdArchive} />,
    <SummaryCard key="2" label="รายการบัญชี" value={89} unit="รายการ" color="blue" icon={TbFolderDown} />,
    <SummaryCard key="3" label="ตารางสัญญา" value={56} unit="รายการ" color="emerald" icon={TbFileInvoice} />,
    <SummaryCard key="4" label="ส่งออกข้อมูลล่าสุด" value="วันนี้" unit="14:30" color="amber" icon={TbDatabaseExport} />,
  ];

  return (
    <SalesSubDashboardTemplate
      title="สอบถามข้อมูลที่ย้ายออกนอกระบบแล้ว"
      subtitle="ตรวจสอบและค้นหาข้อมูลบัญชีและสัญญาที่ถูกจัดเก็บถาวร (Archive)"
      categoryLabel="Moved Data Dashboard"
      summaryCards={summaryCards}
      onRefresh={handleSearch}
    >
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6">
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
          <div className="pt-6 border-t border-gray-50 mt-6">
            {activeTab === 'account' && <AccountListTab isLoading={isSearching} />}
            {activeTab === 'contract' && <ContractTableTab isLoading={isSearching} />}
          </div>
        </div>
      </div>
    </SalesSubDashboardTemplate>
  );
};

