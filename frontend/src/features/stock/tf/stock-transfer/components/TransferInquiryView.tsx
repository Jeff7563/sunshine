import { usePresence } from '@/regionAPI/presence/hook';
import React, { useState, useMemo } from 'react';
import { 
  TbHistory,
  TbInfoCircle,
  TbTimeline,
  TbArrowsTransferDown,
  TbSearch,
  TbFilter,
  TbColumns
} from 'react-icons/tb';
import { LookupModal, Button } from '@/components';
import { ColumnVisibilitySelector } from '@/components/data-display/ColumnVisibilitySelector';
import DatePicker from '@/components/forms/DatePicker';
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
  const [showSearchPopover, setShowSearchPopover] = useState(false);

  // Result tab state
  const [activeResultTab, setActiveResultTab] = useState<'overview' | 'history' | 'timeline'>('overview');

  // History filter state
  const [historyFilterType, setHistoryFilterType] = useState<'all' | 'warehouse' | 'branch'>('all');
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [historyDateFrom, setHistoryDateFrom] = useState<string | null>(null);
  const [historyDateTo, setHistoryDateTo] = useState<string | null>(null);
  const [historyShowAdvanced, setHistoryShowAdvanced] = useState(false);

  const allHistoryColumns = [
    { key: 'transfer_date', header: 'วันที่โอน' },
    { key: 'transfer_no', header: 'เลขที่เอกสาร' },
    { key: 'type', header: 'ประเภทการโอน' },
    { key: 'from', header: 'ต้นทาง' },
    { key: 'to', header: 'ปลายทาง' },
    { key: 'user', header: 'ผู้ทำรายการ' },
  ];
  const [historyVisibleCols, setHistoryVisibleCols] = useState<string[]>(allHistoryColumns.map(c => c.key));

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
    setHistoryVisibleCols(allHistoryColumns.map(c => c.key));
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
      <div className="flex flex-col min-h-screen bg-slate-50/50 pb-10">
      <StockStickyFormHeader 
        topOffset="top-0" 
        activeUsers={activeUsers}
        title="สอบถามประวัติการโอนย้ายรายคัน"
        icon={TbHistory}
        onBack={onBack}
        docNo={vehicleInfo?.chassis_no || '--'}
        docLabel="Document ID"
        recorderName={userName}
        leftActions={
          <div className="flex items-center gap-2">
            <div className="relative w-[280px]">
              <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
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
              onClick={() => handleSearch()} 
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

              {/* History Filters Dropdown */}
              {activeResultTab === 'history' && (
                <div className="relative pb-3 flex items-center justify-end gap-2">
                  <ColumnVisibilitySelector
                    columns={allHistoryColumns}
                    visibleKeys={historyVisibleCols}
                    onChange={setHistoryVisibleCols}
                    hideIcon={true}
                    buttonClassName="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border bg-white border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
                  />
                  
                  <div className="w-[120px]">
                    <DatePicker value={historyDateFrom || ''} onChange={(v) => setHistoryDateFrom(v || null)} placeholder="จากวันที่" />
                  </div>
                  <div className="w-[120px]">
                    <DatePicker value={historyDateTo || ''} onChange={(v) => setHistoryDateTo(v || null)} placeholder="ถึงวันที่" />
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => setHistoryShowAdvanced(!historyShowAdvanced)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                      historyShowAdvanced || historySearchQuery || historyFilterType !== 'all'
                        ? 'bg-slate-900 border-slate-900 text-white shadow-sm' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <TbFilter size={16} />
                    ตัวกรองประวัติ
                    {(historySearchQuery || historyFilterType !== 'all') && (
                      <span className="w-2 h-2 rounded-full bg-red-500 ml-1"></span>
                    )}
                  </button>
                  
                  {historyShowAdvanced && (
                    <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-slate-200 shadow-xl rounded-xl p-4 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                        <BodyText className="text-sm font-bold text-gray-800">ค้นหาและกรองประวัติ</BodyText>
                        {(historySearchQuery || historyFilterType !== 'all') && (
                          <button
                            type="button"
                            onClick={() => { setHistorySearchQuery(''); setHistoryFilterType('all'); }}
                            className="text-[11px] font-bold text-red-500 hover:text-red-600 underline"
                          >
                            ล้างทั้งหมด
                          </button>
                        )}
                      </div>
                      <div className="space-y-4">
                        <div className="relative">
                          <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                          <input
                            type="text"
                            value={historySearchQuery}
                            onChange={(e) => setHistorySearchQuery(e.target.value)}
                            placeholder="ค้นหาเลขที่, คลัง..."
                            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:bg-white focus:border-primary-500 outline-none transition-all placeholder:text-slate-400"
                          />
                        </div>
                        <div className="space-y-2">
                          <BodyText className="text-xs font-semibold text-slate-500">ประเภทการโอนย้าย</BodyText>
                          <div className="flex bg-slate-100 p-1 rounded-lg gap-1 border border-slate-200">
                            {[{ id: 'all', label: 'ทั้งหมด' }, { id: 'warehouse', label: 'คลัง' }, { id: 'branch', label: 'สาขา' }].map((item) => (
                              <button
                                key={item.id}
                                onClick={() => setHistoryFilterType(item.id as any)}
                                className={`flex-1 px-3 py-1.5 rounded text-xs font-bold transition-all ${
                                  historyFilterType === item.id ? 'bg-white text-slate-800 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <Button variant="dark" onClick={() => setHistoryShowAdvanced(false)} className="w-full justify-center">
                          ยืนยันตัวกรอง
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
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
                  visibleCols={historyVisibleCols}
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
