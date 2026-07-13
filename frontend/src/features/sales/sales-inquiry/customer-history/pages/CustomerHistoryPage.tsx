import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdHistory } from 'react-icons/md';
import { TbSearch, TbFilter, TbChevronUp, TbChevronDown } from 'react-icons/tb';
import { PageHeader, SectionTitle, Button } from '@/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { CustomerHistorySearch, type CustomerHistoryFilters } from '../components/CustomerHistorySearch';
import { CustomerProfileTab } from '../components/CustomerProfileTab';
import { useCtmCustomers } from '@/regionAPI/ctm/ctm_customers/queries';
import { PurchasedAccountTab } from '../components/PurchasedAccountTab';
import { CanceledAccountTab } from '../components/CanceledAccountTab';
import { FaArrowLeft } from 'react-icons/fa6';

export const CustomerHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<'profile' | 'purchased' | 'canceled'>('profile');
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [shouldScroll, setShouldScroll] = useState(false);

  // ข้อมูลลูกค้าจริงจาก backend — กรองฝั่ง client ตามเงื่อนไขเมื่อกดค้นหา
  const { data: customers, loading: customersLoading } = useCtmCustomers();
  const [filters, setFilters] = useState<CustomerHistoryFilters>({ customerCode: '', idCard: '', nickname: '' });
  const [appliedFilters, setAppliedFilters] = useState<CustomerHistoryFilters>({ customerCode: '', idCard: '', nickname: '' });

  const filteredCustomers = useMemo(() => {
    const code = appliedFilters.customerCode.trim().toLowerCase();
    const card = appliedFilters.idCard.trim();
    const name = appliedFilters.nickname.trim().toLowerCase();
    return customers.filter((c) => {
      if (code && !c.customerCode.toLowerCase().includes(code)) return false;
      if (card && !(c.cardNumber ?? '').includes(card) && !(c.taxId ?? '').includes(card)) return false;
      if (name) {
        const hay = `${c.fullName} ${c.firstName} ${c.lastName}`.toLowerCase();
        if (!hay.includes(name)) return false;
      }
      return true;
    });
  }, [customers, appliedFilters]);

  const tabs = [
    { id: 'profile', label: 'ประวัติลูกค้า' },
    { id: 'purchased', label: 'รายการบัญชีที่ซื้อ' },
    { id: 'canceled', label: 'บัญชีที่เลิกใช้แล้ว' },
  ];

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const handleSearch = () => {
    setAppliedFilters(filters);
    setShouldScroll(true);
    setIsFilterExpanded(false); // Collapse filters after search
  };

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden animate-in fade-in duration-300">
      
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button 
            onClick={() => window.history.back()} 
            className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-slate-200 active:scale-95"
          >
            <FaArrowLeft size={16} />
          </button>
          <div className="flex items-baseline gap-4">
            <PageHeader
              icon={MdHistory}
              title="สอบถามประวัติลูกค้า"
              breadcrumbs={[
                { label: 'ฝ่ายขาย', onClick: () => navigate('/sales') },
                { label: 'สอบถามข้อมูล' },
                { label: 'ประวัติลูกค้า', active: true }
              ]}
              
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            icon={TbSearch}
            onClick={handleSearch}
            disabled={customersLoading}
          >
            {customersLoading ? 'กำลังโหลดข้อมูล...' : 'ประมวลผลหน้าจอ'}
          </Button>
        </div>
      </div>

      {/* Main Content (Scrollable) */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6 bg-slate-50/30">
        
        {/* Unified Filter Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300">
          <div 
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className="px-6 py-4 border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
          >
            <div className="flex items-center gap-2 text-slate-700">
              <TbFilter className="text-primary-500" size={20} />
              <SectionTitle as="h3" className="text-sm font-bold m-0 uppercase tracking-wider">เงื่อนไขการออกรายงาน (ตัวกรอง)</SectionTitle>
            </div>
            <button className="text-slate-400 hover:text-slate-600 transition-colors">
              {isFilterExpanded ? <TbChevronUp size={20} /> : <TbChevronDown size={20} />}
            </button>
          </div>

          {isFilterExpanded && (
            <div className="p-6 space-y-6">
              <div className="flex gap-4 border-b border-slate-100 pb-2">
                <LineTabs 
                  tabs={tabs} 
                  activeTab={activeTab} 
                  onChange={(id) => setActiveTab(id as 'profile' | 'purchased' | 'canceled')} 
                />
              </div>
              <CustomerHistorySearch
                activeTab={activeTab}
                customers={customers}
                filters={filters}
                onFiltersChange={setFilters}
              />
            </div>
          )}
        </div>

        {/* Results Section */}
        <div ref={resultRef} className="flex flex-col gap-4">
          {activeTab === 'profile' && <CustomerProfileTab isLoading={customersLoading} customers={filteredCustomers} />}
          {activeTab === 'purchased' && <PurchasedAccountTab isLoading={customersLoading} />}
          {activeTab === 'canceled' && <CanceledAccountTab isLoading={customersLoading} />}
        </div>

      </div>
    </div>
  );
};
