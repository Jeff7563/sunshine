import { usePresence } from '@/regionAPI/presence/hook';
import React, { useState, useMemo } from 'react';
import { 
  TbHistory,
  TbInfoCircle,
  TbTimeline,
  TbArrowsTransferDown,
} from 'react-icons/tb';
import { LookupModal, StepFormLayout } from '@/components';
import StockStickyFormHeader from '@/features/stock/components/StockStickyFormHeader';
import { AuditLogTimeline } from '@/features/stock/components';
import { Alert } from '@/utils/sweetalert';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

import { 
  VehicleOverviewTab, 
  TransferHistoryTab, 
  InquirySearchPanel 
} from './inquiry';

interface TransferInquiryViewProps {
  onBack: () => void;
}

const TransferInquiryView: React.FC<TransferInquiryViewProps> = ({ onBack }) => {
  const { account } = useAuth();
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  // Search state
  const [searchType, setSearchType] = useState<'chassis' | 'model'>('chassis');
  const [searchValue, setSearchValue] = useState('');
  const [searchBranchId, setSearchBranchId] = useState<number | ''>('');
  const [searchWarehouseId, setSearchWarehouseId] = useState<number | ''>('');
  const [searchModelDesc, setSearchModelDesc] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [showCost, setShowCost] = useState(false);

  // Result tab state
  const [activeResultTab, setActiveResultTab] = useState<'overview' | 'history' | 'timeline'>('overview');

  // History filter state
  const [historyFilterType, setHistoryFilterType] = useState<'all' | 'warehouse' | 'branch'>('all');
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [historyDateFrom, setHistoryDateFrom] = useState<string | null>(null);
  const [historyDateTo, setHistoryDateTo] = useState<string | null>(null);
  const [historyShowAdvanced, setHistoryShowAdvanced] = useState(false);

  // Data state
  const [vehicleInfo, setVehicleInfo] = useState<any>(null);
  const [transferHistory, setTransferHistory] = useState<any[]>([]);
  const { vehicles } = useVehicleMaster();
  const { items: savedTransfers } = useStockTransfer();

  const combinedVehiclesForLookup = useMemo(() => {
    const _mockVehicles = [{
      id: 9999,
      chassis_no: 'MOCK-CHASSIS-001',
      engine_no: 'MOCK-ENGINE-001',
      contract_no: 'MOCK-CONT-001',
      brand_name: 'HONDA',
      model_name: 'PCX160',
      sub_model: 'ABS',
      color: 'RED',
      branch_id: 1,
      warehouse_id: 1,
    }];
    const allVehicles = [..._mockVehicles, ...vehicles];
    return allVehicles.filter(v => {
      if (searchType === 'model') {
        const matchBranch = searchBranchId === '' || v.branch_id === searchBranchId;
        const matchWarehouse = searchWarehouseId === '' || v.warehouse_id === searchWarehouseId;
        const matchModel = !searchModelDesc || v.model_name?.toLowerCase().includes(searchModelDesc.toLowerCase());
        return matchBranch && matchWarehouse && matchModel;
      }
      return true;
    }).map(v => ({ ...v, brand: `${v.brand_name} ${v.model_name}` }));
  }, [vehicles, searchType, searchBranchId, searchWarehouseId, searchModelDesc]);

  const resetSearchState = () => {
    setHasResult(false);
    setVehicleInfo(null);
    setTransferHistory([]);
    setSearchValue('');
    setSearchModelDesc('');
    setHistoryFilterType('all');
    setHistorySearchQuery('');
    setHistoryDateFrom(null);
    setHistoryDateTo(null);
    setHistoryShowAdvanced(false);
  };

  const handleSearch = (value?: string) => {
    if (searchType === 'model') {
      setIsLookupOpen(true);
      return;
    }
    const q = (value || searchValue).toUpperCase().trim();
    if (!q) {
      setHasResult(false);
      setVehicleInfo(null);
      setTransferHistory([]);
      return;
    }

    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      
      const _mockVehicles = [{
        id: 9999,
        chassis_no: 'MOCK-CHASSIS-001',
        engine_no: 'MOCK-ENGINE-001',
        contract_no: 'MOCK-CONT-001',
        brand_name: 'HONDA',
        model_name: 'PCX160',
        sub_model: 'ABS',
        color: 'RED',
        branch_id: 1,
        warehouse_id: 1,
      }];
      const allVehicles = [..._mockVehicles, ...vehicles];

      const foundMaster = allVehicles.find(v => 
        v.chassis_no.toUpperCase().includes(q) || v.contract_no?.toUpperCase().includes(q)
      );

      if (foundMaster) {
        const isMock = (foundMaster as any).id === 9999;
        const history = savedTransfers
          .filter(t => t.vehicles.some(v => v.chassis_no === foundMaster.chassis_no))
          .map(t => ({
            id: t.id,
            transfer_no: t.transfer_no,
            transfer_date: t.transfer_date,
            type: t.transfer_type,
            from: t.from_branch_name || t.from_warehouse_name,
            to: t.to_branch_name || t.to_warehouse_name,
            status: t.status,
            user: t.transfer_staff_id
          }));

        const mockHistory = isMock ? [
          {
            id: 1001,
            transfer_no: 'TR-2606-0001',
            transfer_date: '2026-06-01',
            type: 'branch',
            from: 'สาขาสำนักงานใหญ่',
            to: 'สาขาบางเขน',
            status: 'approved',
            user: 'admin'
          },
          {
            id: 1002,
            transfer_no: 'TR-2606-0005',
            transfer_date: '2026-06-15',
            type: 'warehouse',
            from: 'คลังสินค้า A',
            to: 'คลังสินค้า B',
            status: 'pending',
            user: 'user1'
          }
        ] : [];

        const enriched = {
          ...foundMaster,
          sub_model: foundMaster.sub_model || 'Standard',
          transfer_history: history.length > 0 ? history : mockHistory,
          audit_logs: []
        };

        setHasResult(true);
        setVehicleInfo(enriched);
        setTransferHistory(enriched.transfer_history || []);
        setActiveResultTab('overview');
        Alert.toast('ค้นหาข้อมูลสำเร็จ', 'success');
      } else {
        setHasResult(false);
        setVehicleInfo(null);
        setTransferHistory([]);
        Alert.error('ไม่พบข้อมูล', 'ไม่พบหมายเลขตัวถังหรือเลขที่สัญญาที่ระบุ');
      }
    }, 500);
  };

  // Filter history records
  const filteredHistory = transferHistory.filter((item: any) => {
    if (historyFilterType !== 'all' && item.type !== historyFilterType) return false;
    if (historySearchQuery) {
      const q = historySearchQuery.toLowerCase().trim();
      const matchNo = item.transfer_no?.toLowerCase().includes(q);
      const matchFrom = item.from?.toLowerCase().includes(q);
      const matchTo = item.to?.toLowerCase().includes(q);
      const matchUser = item.user?.toLowerCase().includes(q);
      const matchDate = item.transfer_date?.toLowerCase().includes(q);
      if (!(matchNo || matchFrom || matchTo || matchUser || matchDate)) return false;
    }
    if (historyDateFrom && item.transfer_date < historyDateFrom) return false;
    if (historyDateTo && item.transfer_date > historyDateTo) return false;
    return true;
  });

  // Step items
  const stepItems = [
    {
      id: 'search',
      title: 'ค้นหาและสอบถาม',
      subtitle: hasResult ? 'เสร็จสิ้นขั้นตอนค้นหา' : 'กรุณาระบุเลขตัวถัง/สัญญา',
      isActive: !hasResult,
      onClick: resetSearchState
    },
    {
      id: 'result',
      title: 'ข้อมูลประวัติโอนย้าย',
      subtitle: hasResult ? `พบข้อมูลของ ${vehicleInfo?.brand_name || ''} ${vehicleInfo?.model_name || ''}` : 'ยังไม่ได้ระบุรถ',
      isActive: hasResult,
      disabled: !hasResult,
    }
  ];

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
    { id: 'timeline', label: 'ไทม์ไลน์ดำเนินงาน', icon: TbTimeline, badge: vehicleInfo?.audit_logs?.length },
  ];

  return (
    <>
      <StepFormLayout
        header={
          <StockStickyFormHeader 
            topOffset="top-0" 
            activeUsers={activeUsers}
            title="สอบถามประวัติการโอนย้ายรายคัน"
            icon={TbHistory}
            onBack={onBack}
            docNo={vehicleInfo?.chassis_no || '--'}
            docLabel="Document ID"
            recorderName={userName}
          />
        }
        steps={stepItems}
        tools={
          <InquirySearchPanel
            searchType={searchType}
            setSearchType={setSearchType}
            searchValue={searchValue}
            setSearchValue={setSearchValue}
            searchBranchId={searchBranchId}
            setSearchBranchId={setSearchBranchId}
            searchWarehouseId={searchWarehouseId}
            setSearchWarehouseId={setSearchWarehouseId}
            searchModelDesc={searchModelDesc}
            setSearchModelDesc={setSearchModelDesc}
            isSearching={isSearching}
            onSearch={handleSearch}
            onOpenLookup={() => setIsLookupOpen(true)}
            onResetResult={() => setHasResult(false)}
          />
        }
      >
        {hasResult ? (
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
            {/* Header with tabs */}
            <div className="px-6 py-5 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-zinc-800">
                <TbHistory className="text-primary-500 w-5 h-5" /> 
                <SectionTitle as="h2" className="text-base font-bold tracking-tight text-gray-800">
                  ข้อมูลประวัติการโอนย้ายและรายละเอียดรถ
                </SectionTitle>
              </div>

              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1 self-start sm:self-auto">
                {resultTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeResultTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveResultTab(tab.id as any)}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs transition-all cursor-pointer ${
                        isActive 
                          ? 'bg-slate-950 text-white shadow-sm' 
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <Icon size={14} className={isActive ? 'text-white' : 'text-slate-400'} />
                      <BodyText as="span" className={isActive ? 'text-white font-medium text-xs' : 'text-slate-500 font-medium text-xs'}>
                        {tab.label}
                      </BodyText>
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <BodyText as="span" className={`px-1.5 py-0.5 rounded-full text-[9px] font-medium ${
                          isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-650'
                        }`}>
                          {tab.badge}
                        </BodyText>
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
                  vehicleInfo={vehicleInfo}
                  transferHistory={transferHistory}
                  showCost={showCost}
                  setShowCost={setShowCost}
                />
              )}

              {activeResultTab === 'history' && (
                <TransferHistoryTab
                  transferHistory={transferHistory}
                  filteredHistory={filteredHistory}
                  historyFilterType={historyFilterType}
                  setHistoryFilterType={setHistoryFilterType}
                  historySearchQuery={historySearchQuery}
                  setHistorySearchQuery={setHistorySearchQuery}
                  historyDateFrom={historyDateFrom}
                  setHistoryDateFrom={setHistoryDateFrom}
                  historyDateTo={historyDateTo}
                  setHistoryDateTo={setHistoryDateTo}
                  historyShowAdvanced={historyShowAdvanced}
                  setHistoryShowAdvanced={setHistoryShowAdvanced}
                />
              )}

              {activeResultTab === 'timeline' && (
                <div className="space-y-6 animate-fadeIn">
                  <AuditLogTimeline logs={vehicleInfo.audit_logs || []} flat={true} />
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
              กรุณาระบุ หมายเลขตัวถัง หรือ เลขที่สัญญา ที่เครื่องมือค้นหาเมนูด้านซ้ายเพื่อเริ่มต้นค้นหาข้อมูล
            </BodyText>
          </div>
        )}
      </StepFormLayout>

      <LookupModal
        open={isLookupOpen}
        onClose={() => setIsLookupOpen(false)}
        onSelect={(item: any) => {
          const val = searchType === 'chassis' ? item.chassis_no : item.contract_no;
          setSearchValue(val);
          setIsLookupOpen(false);
          handleSearch(val);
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
