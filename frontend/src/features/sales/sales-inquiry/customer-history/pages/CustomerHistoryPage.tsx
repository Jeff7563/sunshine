import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdHistory } from 'react-icons/md';
import { TbSearch, TbFilter, TbChevronUp, TbChevronDown, TbRefresh, TbUser } from 'react-icons/tb';
import { PageHeader, SectionTitle, Button } from '@/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { CustomerHistorySearch } from '../components/CustomerHistorySearch';
import { CustomerProfileTab } from '../components/CustomerProfileTab';
import { PurchasedAccountTab } from '../components/PurchasedAccountTab';
import { CanceledAccountTab } from '../components/CanceledAccountTab';
import { FaArrowLeft } from 'react-icons/fa6';

export const CustomerHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<'profile' | 'purchased' | 'canceled'>('profile');
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [shouldScroll, setShouldScroll] = useState(false);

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
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      setShouldScroll(true);
      setIsFilterExpanded(false); // Collapse filters after search
    }, 800);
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
              className="border-b-0 pb-0"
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
                  onChange={(id) => setActiveTab(id as 'profile' | 'purchased' | 'canceled')} 
                />
              </div>
              <CustomerHistorySearch activeTab={activeTab} />
            </div>
          )}
        </div>

        {/* Results Section */}
        <div ref={resultRef} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <TbUser className="text-primary-600" size={20} />
              ผลลัพธ์การค้นหา: {tabs.find(t => t.id === activeTab)?.label}
            </div>
            <button
              onClick={() => { setIsFilterExpanded(true); scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1"
            >
              <TbRefresh size={14} /> เปลี่ยนเงื่อนไข
            </button>
          </div>
          
          <div className="p-0">
            {activeTab === 'profile' && <CustomerProfileTab isLoading={isSearching} />}
            {activeTab === 'purchased' && <PurchasedAccountTab isLoading={isSearching} />}
            {activeTab === 'canceled' && <CanceledAccountTab isLoading={isSearching} />}
          </div>
        </div>

      </div>
    </div>
  );
};