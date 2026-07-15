import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdGroup } from 'react-icons/md';
import { TbSearch, TbFilter, TbChevronUp, TbChevronDown } from 'react-icons/tb';
import { PageHeader, SectionTitle, Button } from '@/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { CustomerGroupSearch, emptyCustomerGroupSearchForm } from '../components/CustomerGroupSearch';
import type { CustomerGroupSearchForm } from '../components/CustomerGroupSearch';
import { CustomerGroupTab } from '../components/CustomerGroupTab';
import { FaArrowLeft } from 'react-icons/fa6';

export const CustomerGroupPage: React.FC = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<'group'>('group');
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [formData, setFormData] = useState<CustomerGroupSearchForm>(emptyCustomerGroupSearchForm);
  const [appliedFilters, setAppliedFilters] = useState<CustomerGroupSearchForm>(emptyCustomerGroupSearchForm);
  const [hasSearched, setHasSearched] = useState(false);

  const tabs = [
    { id: 'group', label: 'กลุ่มลูกค้า' }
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
    setIsSearching(true);
    setAppliedFilters(formData);
    setHasSearched(true);
    setTimeout(() => {
      setIsSearching(false);
      setShouldScroll(true);
      setIsFilterExpanded(false); // Collapse filters after search
    }, 300);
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
              icon={MdGroup}
              title="สอบถามกลุ่มลูกค้า"
              breadcrumbs={[
                { label: 'ฝ่ายขาย', onClick: () => navigate('/sales') },
                { label: 'สอบถามข้อมูล' },
                { label: 'กลุ่มลูกค้า', active: true }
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
            disabled={isSearching}
          >
            {isSearching ? 'กำลังค้นหา...' : 'ประมวลผลหน้าจอ'}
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
                  onChange={(id) => setActiveTab(id as 'group')} 
                />
              </div>
              <CustomerGroupSearch value={formData} onChange={setFormData} />
            </div>
          )}
        </div>

        {/* Results Section */}
        <div ref={resultRef} className="flex flex-col gap-4">
          {activeTab === 'group' && <CustomerGroupTab isLoading={isSearching} filters={appliedFilters} hasSearched={hasSearched} />}
        </div>

      </div>
    </div>
  );
};
