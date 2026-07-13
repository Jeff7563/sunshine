import { usePresence } from '@/regionAPI/presence/queries';
import React, { useState, useMemo } from 'react';
import { 
  TbHistory,
  TbInfoCircle,
  TbTimeline,
  TbArrowsTransferDown,
  TbSearch,
  TbFilter
} from 'react-icons/tb';
import { LookupModal, Button } from '@/components';
import { StockStickyFormHeader } from '@/features/stock/components';
import { Alert } from '@/utils/alerts/sweetalert';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import { searchVehicleLifecycle } from '../lib/vehicleLifecycle';
import type { VehicleLifecycleResult } from '../lib/vehicleLifecycleTypes';

import { 
  VehicleOverviewTab, 
  TransferHistoryTab,
  LifecycleTimeline,
} from './inquiry';

interface TransferInquiryViewProps {
  onBack: () => void;
}

const TransferInquiryView: React.FC<TransferInquiryViewProps> = ({ onBack }) => {
  const { account } = useAuth();
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  // Search state
  const [searchType, _setSearchType] = useState<'chassis' | 'model'>('chassis');
  const [searchValue, setSearchValue] = useState('');
  const [searchBranchId, _setSearchBranchId] = useState<number | ''>('');
  const [searchWarehouseId, _setSearchWarehouseId] = useState<number | ''>('');
  const [searchModelDesc, _setSearchModelDesc] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [showCost, setShowCost] = useState(false);
  const [_showSearchPopover, _setShowSearchPopover] = useState(false);

  // Result tab state
  const [activeResultTab, setActiveResultTab] = useState<'overview' | 'history' | 'timeline'>('overview');

  // Data state
  const [lifecycleResult, setLifecycleResult] = useState<VehicleLifecycleResult | null>(null);
  const { vehicles } = useVehicleMaster();

  const combinedVehiclesForLookup = useMemo(() => {
    return vehicles.filter(v => {
      if (searchType === 'model') {
        const matchBranch = searchBranchId === '' || v.branch_id === searchBranchId;
        const matchWarehouse = searchWarehouseId === '' || v.warehouse_id === searchWarehouseId;
        const matchModel = !searchModelDesc || v.model_name?.toLowerCase().includes(searchModelDesc.toLowerCase());
        return matchBranch && matchWarehouse && matchModel;
      }
      return true;
    }).map(v => ({
      ...v,
      brand: `${v.brand_name} ${v.model_name}`,
    }));
  }, [vehicles, searchType, searchBranchId, searchWarehouseId, searchModelDesc]);

  const transferHistory = lifecycleResult?.transferHistory || [];
  const hasResult = Boolean(lifecycleResult);

  const handleSearch = async (value?: string) => {
    if (searchType === 'model') {
      setIsLookupOpen(true);
      return;
    }

    const q = (value || searchValue).toUpperCase().trim();
    if (!q) {
      setLifecycleResult(null);
      return;
    }

    setIsSearching(true);
    try {
      const result = await searchVehicleLifecycle({ query: q, vehicles });
      if (result) {
        setLifecycleResult(result);
        setActiveResultTab('overview');
        Alert.toast('ค้นหาข้อมูลสำเร็จ', 'success');
      } else {
        setLifecycleResult(null);
        Alert.error('ไม่พบข้อมูล', 'ไม่พบหมายเลขตัวถังหรือเลขที่สัญญาที่ระบุ');
      }
    } catch (error) {
      console.error('Failed to search vehicle lifecycle', error);
      setLifecycleResult(null);
      Alert.error('ไม่สามารถค้นหาข้อมูลได้', 'กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSearching(false);
    }
  };

  // Presence
  const _presenceAuth = useAuth();
  const _presenceAccount = _presenceAuth?.account;
  const _presenceUserName = _presenceAccount ? `${_presenceAccount.acc_fname || ''} ${_presenceAccount.acc_lname || ''}`.trim() || _presenceAccount.acc_user || 'User' : 'User';
  const _presenceDocId = 'new-document';

  const { users: activeUsers } = usePresence(
    _presenceUserName,
    _presenceDocId,
    _presenceAccount?.branch_name || 'Sunshine',
    _presenceAccount?.department || 'ไม่ระบุแผนก'
  );

  // Tab configuration
  const resultTabs = [
    { id: 'overview', label: 'ภาพรวม & ข้อมูลรถ', icon: TbInfoCircle },
    { id: 'history', label: 'ประวัติเคลื่อนย้าย', icon: TbArrowsTransferDown, badge: transferHistory.length },
    { id: 'timeline', label: 'ไทม์ไลน์ดำเนินงาน', icon: TbTimeline, badge: lifecycleResult?.events.length || 0 },
  ];

  return (
    <>
      <div className="flex flex-col min-h-screen bg-slate-50/50 pb-10">
      <StockStickyFormHeader 
        topOffset="top-0" 
        activeUsers={activeUsers}
        title="สอบถามประวัติการโอนย้ายรายคัน"
        icon={TbHistory}
        onBack={onBack}
        docNo={lifecycleResult?.vehicle.chassis_no || '--'}
        docLabel="เลขตัวถัง"
        recorderName={userName}
        leftActions={
          <div className="flex items-center gap-2">
            <div className="relative w-[280px]">
              <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void handleSearch();
                  }
                }}
                placeholder="ระบุเลขตัวถัง หรือ เลขสัญญา..."
                className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-semibold text-gray-800"
              />
              <button 
                type="button"
                onClick={() => setIsLookupOpen(true)}
                title="รายการรถทั้งหมด"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center bg-white border border-slate-200 rounded-md text-slate-400 hover:text-primary-600 hover:border-primary-200 transition-all cursor-pointer shadow-sm"
              >
                <TbFilter size={14} />
              </button>
            </div>
            <Button 
              variant="dark" 
              onClick={() => { void handleSearch(); }} 
              disabled={isSearching}
            >
              {isSearching ? 'ค้นหา...' : 'ค้นหา'}
            </Button>
          </div>
        }
      />
      
      <div className="flex-1 p-4 sm:p-6 lg:p-8 w-full mx-auto max-w-[calc(1600px-3rem)]">
        {hasResult ? (
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
            {/* Header with tabs */}
            <div className="px-6 border-b border-zinc-200 flex flex-col xl:flex-row xl:items-end justify-between gap-4 bg-white pt-4">
              <div className="flex gap-6 self-start">
                {resultTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeResultTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveResultTab(tab.id as any)}
                      className={`flex items-center gap-2 pb-3 border-b-2 transition-all cursor-pointer ${
                        isActive 
                          ? 'border-primary-500 text-primary-600' 
                          : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <Icon size={18} className={isActive ? 'text-primary-600' : 'text-slate-400'} />
                      <BodyText as="span" className={`font-semibold text-[13px] ${isActive ? 'text-primary-700' : 'text-slate-600'}`}>
                        {tab.label}
                      </BodyText>
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

            </div>

            {/* Tab content */}
            <div className="p-6 space-y-6">
              {activeResultTab === 'overview' && (
                <VehicleOverviewTab
                  vehicleInfo={lifecycleResult!.vehicle}
                  steps={lifecycleResult!.steps}
                  metrics={lifecycleResult!.metrics}
                  showCost={showCost}
                  setShowCost={setShowCost}
                />
              )}

              {activeResultTab === 'history' && (
                <TransferHistoryTab
                  transferHistory={transferHistory}
                  onRefresh={hasResult ? () => { void handleSearch(lifecycleResult?.vehicle.chassis_no || searchValue); } : undefined}
                />
              )}

              {activeResultTab === 'timeline' && (
                <div className="space-y-6 animate-fadeIn">
                  <LifecycleTimeline events={lifecycleResult!.events} />
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 p-24 text-center min-h-[450px] flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-sm">
              <TbHistory className="w-10 h-10 text-gray-450" />
            </div>
            <SectionTitle as="h4" className="text-xl font-bold text-gray-700">ค้นหาประวัติการเคลื่อนย้ายรถ</SectionTitle>
            <BodyText as="p" className="text-xs font-medium text-gray-400 mt-2 max-w-sm mx-auto leading-relaxed">
              กรุณาระบุ หมายเลขตัวถัง หรือ เลขที่สัญญา ที่ปุ่มค้นหารถด้านบนเพื่อเริ่มต้นค้นหาข้อมูล
            </BodyText>
          </div>
        )}
      </div>
      </div>

      <LookupModal
        open={isLookupOpen}
        onClose={() => setIsLookupOpen(false)}
        onSelect={(item: any) => {
          const val = searchType === 'chassis' ? item.chassis_no : item.contract_no;
          setSearchValue(val);
          setIsLookupOpen(false);
          void handleSearch(val);
        }}
        title={searchType === 'chassis' ? "เลือกหมายเลขตัวถัง" : "เลือกเลขที่สัญญา"}
        data={combinedVehiclesForLookup}
        columns={searchType === 'chassis' ? [
          { label: 'เลขตัวถัง', key: 'chassis_no' },
          { label: 'เลขที่สัญญา', key: 'contract_no' },
          { label: 'ยี่ห้อ/รุ่น', key: 'brand' }
        ] : [
          { label: 'เลขที่สัญญา', key: 'contract_no' },
          { label: 'เลขตัวถัง', key: 'chassis_no' },
          { label: 'ยี่ห้อ/รุ่น', key: 'brand' }
        ]}
      />
    </>
  );
};

export default TransferInquiryView;
