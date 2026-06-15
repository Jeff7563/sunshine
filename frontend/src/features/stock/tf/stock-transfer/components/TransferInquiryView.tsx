import React, { useState } from 'react';
import { FaListUl } from 'react-icons/fa6';
import { 
  TbHistory, 
  TbSearch, 
  TbArrowsTransferDown, 
  TbBuildingWarehouse, 
  TbUserCircle,
  TbEye,
  TbEyeOff,
  TbEngine,
  TbPalette,
  TbGauge,
  TbKey,
  TbCalendar,
  TbFileInvoice,
  TbCreditCard,
  TbMapPin,
  TbInfoCircle,
  TbListDetails,
  TbTimeline,
  TbFilter
} from 'react-icons/tb';
import { LookupModal, StickyFormHeader, StepFormLayout } from '@/components';
import { AuditLogTimeline } from '@/features/stock/components';
import { Alert } from '@/utils/sweetalert';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import DatePicker from '@/components/forms/DatePicker';

// Mock Vehicles Database containing rich details to show hidden/hidden features
const mockVehicles = [
  {
    vehicle_id: 'VEH-MOCK-001',
    chassis_no: 'MLHCL500JK123456',
    engine_no: 'PC64E-100234',
    brand_name: 'HONDA',
    model_name: 'CL500 (2025)',
    sub_model: 'Standard',
    color_name: 'ดำ-เทา (Matt Gunpowder Black Metallic)',
    engine_size: 471,
    manufacture_year: 2025,
    license_plate: '1กข 1234 กรุงเทพ',
    branch_id: 1,
    branch_name: 'สำนักงานใหญ่ (HQ)',
    warehouse_id: 101,
    warehouse_name: 'คลังหน้าร้าน (Main Store)',
    stock_status: 'พร้อมขาย',
    condition: 'ใหม่',
    cost_price: 185000,
    vat_amount: 12950,
    total_cost: 197950,
    sale_price_vat: 226800,
    contract_no: 'CON-2026-0001',
    sale_date: '2026-05-12',
    sale_type: 'เช่าซื้อ',
    mileage: 5,
    key_no: 'KEY-CL500-09',
    receive_date: '2026-01-10',
    created_by: 'สมพงษ์ ใจดี (RCV01)',
    ref_no: 'INV-2601009',
    transfer_history: [
      {
        id: 1,
        transfer_no: 'TRF-2026-0001',
        transfer_date: '2026-01-15',
        type: 'warehouse',
        from: 'คลังพักรถ (PDI)',
        to: 'คลังหน้าร้าน (Main Store)',
        status: 'completed',
        user: 'STAFF01'
      }
    ],
    audit_logs: [
      {
        log_id: 'L002',
        action_type: 'TRANSFER_INT',
        module_name: 'stock-transfer',
        ref_no: 'MLHCL500JK123456',
        doc_no: 'TRF-2026-0001',
        performed_by: 'สมชาย สายซ่อม (S001)',
        performed_at: '2026-01-15T10:30:00.000Z',
        reason: 'โอนย้ายภายใน: ย้ายรถจากคลังพักรถ (PDI) เข้าคลังหน้าร้าน (Main Store)',
        changes: [
          { field_name: 'warehouse_id', field_label: 'คลังสินค้า', old_value: 'คลังพักรถ (PDI)', new_value: 'คลังหน้าร้าน (Main Store)' }
        ]
      },
      {
        log_id: 'L001',
        action_type: 'RECEIVE',
        module_name: 'stock-receive',
        ref_no: 'MLHCL500JK123456',
        doc_no: 'RCV-2026-0002',
        performed_by: 'สมพงษ์ ใจดี (RCV01)',
        performed_at: '2026-01-10T09:15:00.000Z',
        reason: 'รับเข้า: รับรถใหม่เข้าสต็อกครั้งแรก (ใบรับเลขที่ RCV-2026-0002)'
      }
    ]
  },
  {
    vehicle_id: 'VEH-MOCK-002',
    chassis_no: 'MLHSG7210LK987654',
    engine_no: 'H342E-009823',
    brand_name: 'YAMAHA',
    model_name: 'XMAX 300 (2025)',
    sub_model: 'Connected',
    color_name: 'แดง (Red Metallic)',
    engine_size: 292,
    manufacture_year: 2025,
    license_plate: '2กข 5678 ชลบุรี',
    branch_id: 2,
    branch_name: 'สาขาชลบุรี (CHB)',
    warehouse_id: 102,
    warehouse_name: 'คลังสินค้าโชว์รูม (Showroom)',
    stock_status: 'จองแล้ว',
    condition: 'ใหม่',
    cost_price: 155000,
    vat_amount: 10850,
    total_cost: 165850,
    sale_price_vat: 189900,
    contract_no: 'CON-2026-0002',
    sale_date: '2026-06-05',
    sale_type: 'ส่งไฟแนนซ์',
    mileage: 2,
    key_no: 'KEY-XM-88',
    receive_date: '2026-02-15',
    created_by: 'สมพงษ์ ใจดี (RCV01)',
    ref_no: 'INV-2602011',
    transfer_history: [
      {
        id: 2,
        transfer_no: 'TRF-2026-0015',
        transfer_date: '2026-03-02',
        type: 'branch',
        from: 'สำนักงานใหญ่ (HQ)',
        to: 'สาขาชลบุรี (CHB)',
        status: 'completed',
        user: 'ADMIN'
      },
      {
        id: 1,
        transfer_no: 'TRF-2026-0010',
        transfer_date: '2026-02-20',
        type: 'warehouse',
        from: 'คลังหน้าร้าน',
        to: 'คลังสินค้าโชว์รูม (Showroom)',
        status: 'completed',
        user: 'STAFF02'
      }
    ],
    audit_logs: [
      {
        log_id: 'L005',
        action_type: 'TRANSFER_EXT',
        module_name: 'stock-transfer',
        ref_no: 'MLHSG7210LK987654',
        doc_no: 'TRF-2026-0015',
        performed_by: 'กิตติศักดิ์ รักดี (S003)',
        performed_at: '2026-03-02T14:45:00.000Z',
        reason: 'ส่งออก: โอนย้ายรถต่างสาขาจากสำนักงานใหญ่ ไปยังสาขาชลบุรี',
        changes: [
          { field_name: 'branch_id', field_label: 'สาขา', old_value: 'สำนักงานใหญ่ (HQ)', new_value: 'สาขาชลบุรี (CHB)' }
        ]
      },
      {
        log_id: 'L004',
        action_type: 'TRANSFER_INT',
        module_name: 'stock-transfer',
        ref_no: 'MLHSG7210LK987654',
        doc_no: 'TRF-2026-0010',
        performed_by: 'สมชาย สายซ่อม (S001)',
        performed_at: '2026-02-20T11:00:00.000Z',
        reason: 'โอนย้ายภายใน: ย้ายรถเข้าคลังสินค้าโชว์รูม (Showroom)',
        changes: [
          { field_name: 'warehouse_id', field_label: 'คลังสินค้า', old_value: 'คลังหน้าร้าน', new_value: 'คลังสินค้าโชว์รูม (Showroom)' }
        ]
      },
      {
        log_id: 'L003',
        action_type: 'RECEIVE',
        module_name: 'stock-receive',
        ref_no: 'MLHSG7210LK987654',
        doc_no: 'RCV-2026-0005',
        performed_by: 'สมพงษ์ ใจดี (RCV01)',
        performed_at: '2026-02-15T09:30:00.000Z',
        reason: 'รับเข้า: รับรถใหม่เข้าสต็อกครั้งแรก (ใบรับเลขที่ RCV-2026-0005)'
      }
    ]
  },
  {
    vehicle_id: 'VEH-MOCK-003',
    chassis_no: 'MLHVESPA150MX777888',
    engine_no: 'MA31M-778899',
    brand_name: 'VESPA',
    model_name: 'SPRINT 150 (2024)',
    sub_model: 'Sporty',
    color_name: 'เหลือง (Yellow Sole)',
    engine_size: 155,
    manufacture_year: 2024,
    license_plate: '3กข 9999 นนทบุรี',
    branch_id: 3,
    branch_name: 'สาขานนทบุรี (NTB)',
    warehouse_id: 103,
    warehouse_name: 'คลังมือสอง (Used Store)',
    stock_status: 'ขายแล้ว',
    condition: 'มือสอง',
    cost_price: 85000,
    vat_amount: 5950,
    total_cost: 90950,
    sale_price_vat: 115000,
    contract_no: 'CON-2026-0003',
    sale_date: '2026-04-20',
    sale_type: 'ขายสด',
    mileage: 12450,
    key_no: 'KEY-VP-12',
    receive_date: '2026-03-20',
    created_by: 'SYSTEM AUTO',
    ref_no: 'INV-2603050',
    transfer_history: [
      {
        id: 3,
        transfer_no: 'TRF-2026-0025',
        transfer_date: '2026-04-10',
        type: 'branch',
        from: 'สาขาชลบุรี (CHB)',
        to: 'สาขานนทบุรี (NTB)',
        status: 'completed',
        user: 'ADMIN'
      },
      {
        id: 2,
        transfer_no: 'TRF-2026-0020',
        transfer_date: '2026-03-25',
        type: 'warehouse',
        from: 'คลังหน้าร้าน',
        to: 'คลังมือสอง (Used Store)',
        status: 'completed',
        user: 'STAFF01'
      }
    ],
    audit_logs: [
      {
        log_id: 'L008',
        action_type: 'TRANSFER_EXT',
        module_name: 'stock-transfer',
        ref_no: 'MLHVESPA150MX777888',
        doc_no: 'TRF-2026-0025',
        performed_by: 'กิตติศักดิ์ รักดี (S003)',
        performed_at: '2026-04-10T16:00:00.000Z',
        reason: 'ส่งออก: โอนย้ายต่างสาขา ชลบุรี -> นนทบุรี',
        changes: [
          { field_name: 'branch_id', field_label: 'สาขา', old_value: 'สาขาชลบุรี (CHB)', new_value: 'สาขานนทบุรี (NTB)' }
        ]
      },
      {
        log_id: 'L007',
        action_type: 'TRANSFER_INT',
        module_name: 'stock-transfer',
        ref_no: 'MLHVESPA150MX777888',
        doc_no: 'TRF-2026-0020',
        performed_by: 'สมชาย สายซ่อม (S001)',
        performed_at: '2026-03-25T13:15:00.000Z',
        reason: 'โอนย้ายภายใน: ย้ายรถไปเก็บที่คลังมือสอง',
        changes: [
          { field_name: 'warehouse_id', field_label: 'คลังสินค้า', old_value: 'คลังหน้าร้าน', new_value: 'คลังมือสอง (Used Store)' }
        ]
      },
      {
        log_id: 'L006',
        action_type: 'RECEIVE',
        module_name: 'stock-receive',
        ref_no: 'MLHVESPA150MX777888',
        doc_no: 'RCV-2026-0018',
        performed_by: 'SYSTEM AUTO',
        performed_at: '2026-03-20T10:00:00.000Z',
        reason: 'รับเทิร์น: รับรถเทิร์นมือสองเข้าสต็อกครั้งแรก (ใบรับเลขที่ RCV-2026-0018)'
      }
    ]
  }
];

interface TransferInquiryViewProps {
  onBack: () => void;
}

const TransferInquiryView: React.FC<TransferInquiryViewProps> = ({ onBack }) => {
  const { account } = useAuth();
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const [searchType, setSearchType] = useState<'chassis_no' | 'contract_no'>('chassis_no');
  const [searchValue, setSearchValue] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [showCost, setShowCost] = useState(false);

  // New tab state for inquiry results
  const [activeResultTab, setActiveResultTab] = useState<'overview' | 'history' | 'timeline'>('overview');

  // Filter states for Transfer History tab
  const [historyFilterType, setHistoryFilterType] = useState<'all' | 'warehouse' | 'branch'>('all');
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [historyDateFrom, setHistoryDateFrom] = useState<string | null>(null);
  const [historyDateTo, setHistoryDateTo] = useState<string | null>(null);
  const [historyShowAdvanced, setHistoryShowAdvanced] = useState(false);

  const [vehicleInfo, setVehicleInfo] = useState<any>(null);
  const [transferHistory, setTransferHistory] = useState<any[]>([]);
  const { vehicles } = useVehicleMaster();

  // Combine Master Vehicles from hook with rich mock data
  const combinedVehiclesForLookup = [
    ...vehicles,
    ...mockVehicles.filter(mv => !vehicles.some(v => v.chassis_no === mv.chassis_no))
  ].map(v => ({ ...v, brand: `${v.brand_name} ${v.model_name}` }));

  const handleSearch = (value?: string) => {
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
      
      // 1. Search in enriched mock list
      let found = mockVehicles.find(v => 
        v.chassis_no.includes(q) || v.contract_no?.includes(q)
      );

      // 2. Fallback to hook's vehicles
      if (!found) {
        const foundMaster = vehicles.find(v => 
          v.chassis_no.includes(q) || v.contract_no?.includes(q)
        );
        if (foundMaster) {
          found = {
            ...foundMaster,
            sub_model: foundMaster.sub_model || 'Standard',
            engine_no: foundMaster.engine_no || 'ENG-MOCK-9999',
            color_name: foundMaster.color_name || 'ไม่ระบุสี',
            engine_size: foundMaster.engine_size || 110,
            manufacture_year: foundMaster.manufacture_year || 2025,
            license_plate: foundMaster.license_plate || 'กข-9999',
            branch_name: foundMaster.branch_name || 'สำนักงานใหญ่ (HQ)',
            warehouse_name: foundMaster.warehouse_name || 'คลังหน้าร้าน',
            stock_status: foundMaster.stock_status || 'พร้อมขาย',
            condition: foundMaster.condition || 'ใหม่',
            cost_price: foundMaster.cost_price || 45000,
            vat_amount: foundMaster.vat_amount || 3150,
            total_cost: foundMaster.total_cost || 48150,
            sale_price_vat: foundMaster.sale_price_vat || 55000,
            contract_no: foundMaster.contract_no || '-',
            sale_date: foundMaster.sale_date || '-',
            mileage: foundMaster.mileage || 0,
            key_no: foundMaster.key_no || 'KEY-MOCK-99',
            receive_date: foundMaster.receive_date || '2026-01-01',
            created_by: foundMaster.created_by || 'SYSTEM AUTO',
            ref_no: foundMaster.ref_no || 'RCV-2026-9999',
            transfer_history: [
              {
                id: 1,
                transfer_no: 'TRF-2026-0005',
                transfer_date: '2026-02-15',
                type: 'warehouse',
                from: 'คลังพักรถ (PDI)',
                to: 'คลังหน้าร้าน',
                status: 'completed',
                user: 'STAFF01'
              }
            ],
            audit_logs: [
              {
                log_id: 'L-GEN-01',
                action_type: 'RECEIVE',
                module_name: 'stock-receive',
                ref_no: foundMaster.chassis_no,
                doc_no: foundMaster.ref_no || 'RCV-2026-9999',
                performed_by: foundMaster.created_by || 'SYSTEM AUTO',
                performed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
                reason: 'รับเข้า: รับรถใหม่เข้าสต็อกครั้งแรก'
              }
            ]
          } as any;
        }
      }

      if (found) {
        setHasResult(true);
        setVehicleInfo(found);
        setTransferHistory(found.transfer_history || []);
        setActiveResultTab('overview'); // Reset tab to overview on new search
        setHistoryFilterType('all'); // Reset history type filter
        setHistorySearchQuery(''); // Reset history search filter
        setHistoryDateFrom(null); // Reset date from filter
        setHistoryDateTo(null); // Reset date to filter
        setHistoryShowAdvanced(false); // Close advanced filters
        Alert.toast('ค้นหาข้อมูลสำเร็จ', 'success');
      } else {
        setHasResult(false);
        setVehicleInfo(null);
        setTransferHistory([]);
        setHistoryFilterType('all');
        setHistorySearchQuery('');
        setHistoryDateFrom(null);
        setHistoryDateTo(null);
        setHistoryShowAdvanced(false);
        Alert.error('ไม่พบข้อมูล', 'ไม่พบหมายเลขตัวถังหรือเลขที่สัญญาที่ระบุ');
      }
    }, 500);
  };

  const getStepperSteps = (status: string) => {
    const steps = [
      { key: 'receive', label: 'รับเข้าสต็อก', desc: 'รับเข้าระบบสำเร็จ' },
      { key: 'transfer_wh', label: 'โอนย้ายคลัง', desc: 'จัดเก็บในคลังสินค้า' },
      { key: 'transfer_br', label: 'โอนย้ายสาขา', desc: 'เคลื่อนย้ายระหว่างสาขา' },
      { key: 'sale', label: 'จำหน่าย / ส่งมอบ', desc: 'ทำสัญญา/ขายแล้ว' }
    ];

    let activeIndex = 0;
    if (status === 'พร้อมขาย') activeIndex = 1;
    else if (status === 'จองแล้ว') activeIndex = 2;
    else if (status === 'ขายแล้ว') activeIndex = 3;

    return { steps, activeIndex };
  };

  // Filter history records
  const filteredHistory = transferHistory.filter((item: any) => {
    if (historyFilterType !== 'all' && item.type !== historyFilterType) {
      return false;
    }
    if (historySearchQuery) {
      const q = historySearchQuery.toLowerCase().trim();
      const matchNo = item.transfer_no?.toLowerCase().includes(q);
      const matchFrom = item.from?.toLowerCase().includes(q);
      const matchTo = item.to?.toLowerCase().includes(q);
      const matchUser = item.user?.toLowerCase().includes(q);
      const matchDate = item.transfer_date?.toLowerCase().includes(q);
      if (!(matchNo || matchFrom || matchTo || matchUser || matchDate)) {
        return false;
      }
    }
    if (historyDateFrom && item.transfer_date < historyDateFrom) {
      return false;
    }
    if (historyDateTo && item.transfer_date > historyDateTo) {
      return false;
    }
    return true;
  });

  // Steps Items on the left side card
  const stepItems = [
    {
      id: 'search',
      title: 'ค้นหาและสอบถาม',
      subtitle: hasResult ? 'เสร็จสิ้นขั้นตอนค้นหา' : 'กรุณาระบุเลขตัวถัง/สัญญา',
      isActive: !hasResult,
      onClick: () => {
        setHasResult(false);
        setVehicleInfo(null);
        setTransferHistory([]);
        setSearchValue('');
        setHistoryFilterType('all');
        setHistorySearchQuery('');
        setHistoryDateFrom(null);
        setHistoryDateTo(null);
        setHistoryShowAdvanced(false);
      }
    },
    {
      id: 'result',
      title: 'ข้อมูลประวัติโอนย้าย',
      subtitle: hasResult ? `พบข้อมูลของ ${vehicleInfo?.brand_name || ''} ${vehicleInfo?.model_name || ''}` : 'ยังไม่ได้ระบุรถ',
      isActive: hasResult,
      disabled: !hasResult,
    }
  ];

  // Search Tool on the left side card (using standard Typography)
  const InquirySearch = (
    <div className="space-y-4">
      <div className="bg-slate-50 p-1 rounded-lg flex items-center gap-1 border border-slate-100">
        {['chassis_no', 'contract_no'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setSearchType(type as any)}
            className={`flex-1 text-center py-1.5 rounded-md text-xs font-bold transition-all ${
              searchType === type 
                ? 'bg-white text-slate-800 shadow-sm border border-slate-200' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <BodyText as="span" className="font-semibold text-xs text-gray-800">
              {type === 'chassis_no' ? 'เลขตัวถัง' : 'เลขที่สัญญา'}
            </BodyText>
          </button>
        ))}
      </div>

      <div className="relative">
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder={searchType === 'chassis_no' ? 'ระบุหมายเลขตัวถัง...' : 'ระบุเลขที่สัญญา...'}
          className="w-full pl-3 pr-20 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-primary-500 transition-all shadow-sm placeholder:text-slate-350 font-bold"
        />
        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <button 
            type="button"
            onClick={() => setIsLookupOpen(true)} 
            className="w-7 h-7 bg-slate-50 border border-slate-200 text-slate-400 rounded-lg flex items-center justify-center hover:text-primary-500 transition-all cursor-pointer"
          >
            <FaListUl size={12} />
          </button>
          <button 
            type="button"
            onClick={() => handleSearch()} 
            disabled={isSearching} 
            className="w-7 h-7 bg-slate-950 text-white rounded-lg flex items-center justify-center hover:bg-slate-900 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isSearching ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <TbSearch size={14} />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <StepFormLayout
        header={
          <StickyFormHeader
            title="สอบถามประวัติการโอนย้ายรายคัน"
            icon={TbHistory}
            onBack={onBack}
            docNo={vehicleInfo?.chassis_no || '--'}
            docLabel="เลขตัวถัง"
            recorderName={userName}
          />
        }
        steps={stepItems}
        tools={InquirySearch}
      >
        {/* Right Column Content */}
        {hasResult ? (
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
            {/* Main Header / Navigation inside the White Box */}
            <div className="px-6 py-5 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-zinc-800">
                <TbHistory className="text-primary-500 w-5 h-5" /> 
                <SectionTitle as="h2" className="text-base font-bold tracking-tight text-gray-800">
                  ข้อมูลประวัติการโอนย้ายและรายละเอียดรถ
                </SectionTitle>
              </div>

              {/* Tab navigation on top right */}
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1 self-start sm:self-auto">
                {[
                  { id: 'overview', label: 'ภาพรวม & ข้อมูลรถ', icon: TbInfoCircle },
                  { id: 'history', label: 'ประวัติเคลื่อนย้าย', icon: TbArrowsTransferDown, badge: transferHistory.length },
                  { id: 'timeline', label: 'ไทม์ไลน์ดำเนินงาน', icon: TbTimeline, badge: vehicleInfo.audit_logs?.length },
                ].map((tab) => {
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
                          isActive 
                            ? 'bg-white/20 text-white' 
                            : 'bg-slate-200 text-slate-650'
                        }`}>
                          {tab.badge}
                        </BodyText>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Content inside the White Box */}
            <div className="p-6 space-y-6">
              
              {/* Dynamic Content: Overview Tab */}
              {activeResultTab === 'overview' && (
                <div className="space-y-6 animate-fadeIn">
                  
                  {/* Top Stats Row: Unified Stats Block without gray cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-6 border-b border-slate-100 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                    <div className="px-1">
                      <div className="flex items-center gap-1.5 mb-2">
                        <TbArrowsTransferDown size={14} className="text-gray-400" /> 
                        <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">
                          จำนวนครั้งที่โอนย้าย
                        </BodyText>
                      </div>
                      <BodyText className="text-base font-bold text-gray-800 tracking-tight">
                        {transferHistory.length}{' '}
                        <BodyText as="span" className="text-xs font-normal text-gray-500">
                          ครั้ง
                        </BodyText>
                      </BodyText>
                    </div>

                    <div className="px-1 md:pl-6 pt-4 md:pt-0">
                      <div className="flex items-center gap-1.5 mb-2">
                        <TbInfoCircle size={14} className="text-emerald-500" />
                        <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">
                          สถานะปัจจุบัน
                        </BodyText>
                      </div>
                      <BodyText className="text-base font-bold text-gray-850 tracking-tight flex items-center gap-2">
                        <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                          vehicleInfo.stock_status === 'พร้อมขาย' ? 'bg-emerald-500 animate-pulse' :
                          vehicleInfo.stock_status === 'จองแล้ว' ? 'bg-amber-500' : 'bg-indigo-500'
                        }`} />
                        {vehicleInfo.stock_status || vehicleInfo.status || '-'}
                      </BodyText>
                    </div>

                    <div className="px-1 md:pl-6 pt-4 md:pt-0">
                      <div className="flex items-center gap-1.5 mb-2">
                        <TbBuildingWarehouse size={14} className="text-indigo-500" />
                        <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">
                          คลังสินค้าปัจจุบัน
                        </BodyText>
                      </div>
                      <BodyText className="text-base font-bold text-gray-850 truncate" title={vehicleInfo.warehouse_name}>
                        {vehicleInfo.warehouse_name || '-'}
                      </BodyText>
                    </div>

                    <div className="px-1 md:pl-6 pt-4 md:pt-0">
                      <div className="flex items-center gap-1.5 mb-2">
                        <TbUserCircle size={14} className="text-blue-500" />
                        <BodyText className="text-gray-500 text-xs font-medium uppercase tracking-wider">
                          สาขาปัจจุบัน
                        </BodyText>
                      </div>
                      <BodyText className="text-base font-bold text-gray-850 truncate" title={vehicleInfo.branch_name}>
                        {vehicleInfo.branch_name || '-'}
                      </BodyText>
                    </div>
                  </div>

                  {/* Stepper Status Route - Flat and Clean, NO outer box border */}
                  <div className="space-y-4">
                    <SectionTitle as="h3" className="text-gray-800 font-bold text-sm uppercase tracking-wide flex items-center gap-2">
                      <TbMapPin size={16} className="text-gray-800" />
                      <span>สถานะเส้นทางและการดำเนินงานรถ</span>
                    </SectionTitle>
                    
                    {/* Fixed Stepper Line Alignment: Aligning columns to start so circles start at Y=0 and center exactly at top-[16px] */}
                    <div className="relative flex justify-between items-start w-full px-6 py-2">
                      {(() => {
                        const { steps, activeIndex } = getStepperSteps(vehicleInfo.stock_status || vehicleInfo.status);
                        return (
                          <>
                            <div className="absolute left-[72px] right-[72px] top-[24px] h-0.5 bg-slate-100 z-0">
                              <div 
                                className="h-full bg-slate-950 transition-all duration-500" 
                                style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
                              />
                            </div>
                            
                            {steps.map((step, idx) => {
                              const isCompleted = idx <= activeIndex;
                              const isActive = idx === activeIndex;
                              return (
                                <div key={step.key} className="flex flex-col items-center relative z-10 w-24">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all duration-300 ${
                                    isCompleted 
                                      ? 'bg-slate-950 border-slate-950 text-white shadow-md' 
                                      : 'bg-white border-slate-200 text-slate-400'
                                  } ${isActive ? 'ring-4 ring-slate-100' : ''}`}>
                                    {idx + 1}
                                  </div>
                                  <BodyText className={`text-xs font-medium mt-2.5 text-center leading-tight ${isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                                    {step.label}
                                  </BodyText>
                                  <BodyText className="text-xs text-gray-500 font-normal text-center mt-1">
                                    {step.desc}
                                  </BodyText>
                                </div>
                              );
                            })}
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Main Specifications Area - Structured side-by-side using CSS grid inside the card */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6 border-t border-slate-100 items-start">
                    
                    {/* Specifications List (Left Column, 2/3 Width) */}
                    <div className="lg:col-span-2 space-y-6">
                      <div>
                        <SectionTitle as="h3" className="text-gray-800 font-bold text-sm uppercase tracking-wide flex items-center gap-2 mb-4">
                          <TbListDetails size={16} className="text-gray-800" />
                          <span>ข้อมูลจำเพาะทางเทคนิค (Technical Specs)</span>
                        </SectionTitle>
                        
                        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                          {[
                            { label: 'หมายเลขเครื่องยนต์', value: vehicleInfo.engine_no, icon: <TbEngine size={14} /> },
                            { label: 'ขนาดกระบอกสูบ', value: vehicleInfo.engine_size ? `${vehicleInfo.engine_size} CC` : '-', icon: <TbGauge size={14} /> },
                            { label: 'ปีผลิตสินค้า (Model Year)', value: vehicleInfo.manufacture_year || '-', icon: <TbCalendar size={14} /> },
                            { label: 'เลขไมล์ปัจจุบัน', value: vehicleInfo.mileage !== undefined ? `${vehicleInfo.mileage.toLocaleString()} กม.` : '-', icon: <TbGauge size={14} /> },
                            { label: 'เฉดสีรถสินค้า (Color)', value: vehicleInfo.color_name, icon: <TbPalette size={14} />, colSpan: 2 },
                            { label: 'หมายเลขกุญแจรถ', value: vehicleInfo.key_no || '-', icon: <TbKey size={14} /> },
                            { label: 'สภาพตัวรถ (Condition)', value: vehicleInfo.condition || '-', icon: <TbInfoCircle size={14} /> },
                          ].map((item, idx) => (
                            <div key={idx} className={`space-y-1 ${item.colSpan ? 'col-span-2' : ''}`}>
                              <BodyText className="text-xs font-medium text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                                <span className="text-gray-400">{item.icon}</span>
                                {item.label}
                              </BodyText>
                              <BodyText className="text-sm font-semibold text-gray-800 border-b border-slate-100 pb-1.5 mt-0.5">
                                {item.value}
                              </BodyText>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Receiving details */}
                      <div className="pt-4 border-t border-slate-100">
                        <SectionTitle as="h3" className="text-gray-800 font-bold text-sm uppercase tracking-wide flex items-center gap-2 mb-4">
                          <TbFileInvoice size={16} className="text-gray-800" />
                          <span>ข้อมูลการรับรถเข้าคลัง</span>
                        </SectionTitle>
                        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                          {[
                            { label: 'วันที่รับเข้า', value: vehicleInfo.receive_date || '-' },
                            { label: 'ผู้ทำรายการรับ', value: vehicleInfo.created_by || '-' },
                            { label: 'เลขที่เอกสารรับเข้า', value: vehicleInfo.ref_no || '-' },
                          ].map((item, idx) => (
                            <div key={idx} className="space-y-1">
                              <BodyText className="text-xs font-medium text-gray-500 uppercase tracking-wide block">{item.label}</BodyText>
                              <BodyText className="text-sm font-semibold text-gray-800 border-b border-slate-100 pb-1.5 mt-0.5 block">{item.value}</BodyText>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Costing & Prices (Right Column, 1/3 Width) */}
                    <div className="space-y-6 lg:border-l lg:border-slate-100 lg:pl-8">
                      {/* Vehicle Brand/Model Header */}
                      <div className="flex flex-col items-center text-center pb-5 border-b border-slate-100">
                        <div className="w-14 h-14 bg-slate-950 text-white rounded-2xl flex items-center justify-center mb-3 shadow-md shadow-slate-200">
                          <TbBuildingWarehouse size={28} />
                        </div>
                        <BodyText className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-0.5">
                          {vehicleInfo.brand_name}
                        </BodyText>
                        <SectionTitle as="h3" className="text-lg font-bold text-gray-800 tracking-tight">
                          {vehicleInfo.model_name}
                        </SectionTitle>
                        {vehicleInfo.sub_model && (
                          <BodyText className="text-xs text-gray-500 font-medium mt-0.5">
                            รุ่นย่อย: {vehicleInfo.sub_model}
                          </BodyText>
                        )}
                      </div>

                      {/* Important Identifiers */}
                      <div className="space-y-4">
                        <SectionTitle as="h4" className="text-xs font-bold uppercase tracking-wider text-gray-550 flex items-center gap-1.5">
                          <TbInfoCircle size={14} className="text-gray-400" /> ข้อมูลสำคัญระบุรถ
                        </SectionTitle>
                        <div className="space-y-3.5">
                          {[
                            { label: 'หมายเลขตัวถัง', value: vehicleInfo.chassis_no, highlight: false },
                            { label: 'เลขที่สัญญาขาย', value: vehicleInfo.contract_no || '-', highlight: true },
                            { label: 'ป้ายทะเบียนรถ', value: vehicleInfo.license_plate || '-', highlight: false },
                          ].map((row, idx) => (
                            <div key={idx} className="space-y-1.5">
                              <BodyText className="text-xs font-medium text-gray-500">{row.label}</BodyText>
                              <BodyText className={`text-sm font-semibold px-3.5 py-2.5 rounded-xl border ${
                                row.highlight 
                                  ? 'text-primary-600 bg-primary-50/55 border-primary-100' 
                                  : 'text-gray-800 bg-slate-50 border-slate-200'
                              }`}>{row.value}</BodyText>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Finance & Prices (Togglable) */}
                      <div className="pt-4 border-t border-slate-100 space-y-4">
                        <div className="flex justify-between items-center">
                          <SectionTitle as="h4" className="text-xs font-bold uppercase tracking-wider text-gray-550 flex items-center gap-1.5">
                            <TbCreditCard size={14} className="text-gray-400" /> ข้อมูลต้นทุนและราคาขาย
                          </SectionTitle>
                          <button 
                            type="button"
                            onClick={() => setShowCost(!showCost)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-200 shadow-sm cursor-pointer"
                            title={showCost ? "ซ่อนต้นทุน" : "แสดงต้นทุน"}
                          >
                            {showCost ? <TbEyeOff size={16} /> : <TbEye size={16} />}
                          </button>
                        </div>

                        <div className="space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <BodyText className="text-gray-550 font-medium">ราคาขายแนะนำ (รวม VAT)</BodyText>
                            <BodyText className="text-gray-900 font-bold text-sm">
                              {vehicleInfo.sale_price_vat ? `${vehicleInfo.sale_price_vat.toLocaleString('th-TH')} บาท` : '-'}
                            </BodyText>
                          </div>
                          
                          <div className="flex justify-between items-center text-xs">
                            <BodyText className="text-gray-550 font-medium">ราคาต้นทุน (ไม่รวม VAT)</BodyText>
                            <BodyText className="text-gray-800 font-medium tabular-nums">
                              {showCost 
                                ? vehicleInfo.cost_price ? `${vehicleInfo.cost_price.toLocaleString('th-TH')} บาท` : '-' 
                                : '•••••• บาท'}
                            </BodyText>
                          </div>

                          <div className="flex justify-between items-center text-xs">
                            <BodyText className="text-gray-550 font-medium">ภาษีมูลค่าเพิ่ม (VAT 7%)</BodyText>
                            <BodyText className="text-gray-800 font-medium tabular-nums">
                              {showCost 
                                ? vehicleInfo.vat_amount ? `${vehicleInfo.vat_amount.toLocaleString('th-TH')} บาท` : '-' 
                                : '•••••• บาท'}
                            </BodyText>
                          </div>

                          <div className="flex justify-between items-center text-xs pt-2 border-t border-dashed border-slate-100">
                            <BodyText className="text-gray-900 font-semibold">ต้นทุนรวม (สุทธิ)</BodyText>
                            <BodyText className="text-gray-900 font-bold text-sm tabular-nums">
                              {showCost 
                                ? vehicleInfo.total_cost ? `${vehicleInfo.total_cost.toLocaleString('th-TH')} บาท` : '-' 
                                : '•••••• บาท'}
                            </BodyText>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Dynamic Content: History Tab */}
              {activeResultTab === 'history' && (
                <div className="space-y-4 animate-fadeIn">
                  {(() => {
                    let activeCount = 0;
                    if (historyFilterType !== 'all') activeCount++;
                    if (historyDateFrom) activeCount++;
                    if (historyDateTo) activeCount++;

                    return (
                      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-col gap-2 shadow-sm">
                        <div className="w-full flex flex-col lg:flex-row gap-2 items-center">
                          {/* Search Field */}
                          <div className="flex-1 relative w-full">
                            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                              type="text"
                              value={historySearchQuery}
                              onChange={(e) => setHistorySearchQuery(e.target.value)}
                              placeholder="ค้นหาเลขที่เอกสาร, คลังต้นทาง, คลังปลายทาง..."
                              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-normal focus:bg-white focus:border-slate-400 outline-none transition-all placeholder:text-slate-400 text-gray-800"
                            />
                          </div>

                          {/* Date Pickers and Funnel Button */}
                          <div className="flex items-center gap-2 w-full lg:w-auto overflow-visible flex-wrap justify-end">
                            <div className="w-[140px] shrink-0">
                              <DatePicker 
                                value={historyDateFrom || ''} 
                                onChange={(v) => setHistoryDateFrom(v || null)} 
                                placeholder="จากวันที่" 
                              />
                            </div>
                            <div className="w-[140px] shrink-0">
                              <DatePicker 
                                value={historyDateTo || ''} 
                                onChange={(v) => setHistoryDateTo(v || null)} 
                                placeholder="ถึงวันที่" 
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => setHistoryShowAdvanced(!historyShowAdvanced)}
                              className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-bold border transition-colors cursor-pointer ${
                                historyShowAdvanced
                                  ? 'bg-slate-950 border-slate-950 text-white hover:bg-slate-900'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                              }`}
                            >
                              <TbFilter size={18} />
                              <BodyText as="span" className={`font-semibold text-xs ${historyShowAdvanced ? 'text-white' : 'text-slate-700'}`}>
                                ตัวกรองเพิ่มเติม
                              </BodyText>
                              {activeCount > 0 && (
                                <span className="bg-primary-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold ml-1">
                                  {activeCount}
                                </span>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Expandable Advanced Filters (Inline Slide-Down) */}
                        {historyShowAdvanced && (
                          <div className="border-t border-slate-100 pt-3 pb-1 px-1 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <BodyText as="span" className="text-xs font-semibold text-slate-500">
                                ประเภทการโอนย้าย:
                              </BodyText>
                              <div className="flex bg-slate-100 p-1 rounded-xl gap-1 border border-slate-200">
                                {[
                                  { id: 'all', label: 'ทั้งหมด' },
                                  { id: 'warehouse', label: 'โอนย้ายคลัง' },
                                  { id: 'branch', label: 'โอนต่างสาขา' }
                                ].map((item) => (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setHistoryFilterType(item.id as any)}
                                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                      historyFilterType === item.id 
                                        ? 'bg-slate-950 text-white shadow-sm' 
                                        : 'text-slate-500 hover:text-slate-700'
                                    }`}
                                  >
                                    <BodyText as="span" className={historyFilterType === item.id ? 'text-white font-semibold text-xs' : 'text-slate-500 font-semibold text-xs'}>
                                      {item.label}
                                    </BodyText>
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Reset Filters Link */}
                            {(historySearchQuery || historyDateFrom || historyDateTo || historyFilterType !== 'all') && (
                              <button
                                type="button"
                                onClick={() => {
                                  setHistorySearchQuery('');
                                  setHistoryDateFrom(null);
                                  setHistoryDateTo(null);
                                  setHistoryFilterType('all');
                                }}
                                className="text-xs font-bold text-slate-400 hover:text-red-500 underline transition-colors cursor-pointer"
                              >
                                ล้างทั้งหมด
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="px-5 py-3.5 border-r border-slate-200">
                            <BodyText className="text-xs font-semibold text-gray-655 uppercase tracking-wider">วันที่โอน</BodyText>
                          </th>
                          <th className="px-5 py-3.5 border-r border-slate-200">
                            <BodyText className="text-xs font-semibold text-gray-655 uppercase tracking-wider">เลขที่เอกสาร</BodyText>
                          </th>
                          <th className="px-5 py-3.5 border-r border-slate-200">
                            <BodyText className="text-xs font-semibold text-gray-655 uppercase tracking-wider">ประเภทการโอน</BodyText>
                          </th>
                          <th className="px-5 py-3.5 border-r border-slate-200">
                            <BodyText className="text-xs font-semibold text-gray-655 uppercase tracking-wider">ต้นทาง</BodyText>
                          </th>
                          <th className="px-5 py-3.5 border-r border-slate-200">
                            <BodyText className="text-xs font-semibold text-gray-655 uppercase tracking-wider">ปลายทาง</BodyText>
                          </th>
                          <th className="px-5 py-3.5">
                            <BodyText className="text-xs font-semibold text-gray-655 uppercase tracking-wider">ผู้ทำรายการ</BodyText>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        {filteredHistory.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-5 py-8 text-center">
                              <BodyText className="text-sm text-gray-400 italic">
                                {transferHistory.length === 0 
                                  ? 'ไม่มีประวัติการโอนย้ายสำหรับรถคันนี้' 
                                  : 'ไม่พบประวัติการโอนย้ายที่ตรงกับตัวกรอง'}
                              </BodyText>
                            </td>
                          </tr>
                        ) : (
                          filteredHistory.map((item, idx) => (
                            <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                              <td className="px-5 py-3.5 border-r border-slate-100">
                                <BodyText className="text-sm font-medium text-gray-700">{item.transfer_date}</BodyText>
                              </td>
                              <td className="px-5 py-3.5 border-r border-slate-100">
                                <BodyText className="text-sm font-semibold text-gray-800">{item.transfer_no}</BodyText>
                              </td>
                              <td className="px-5 py-3.5 border-r border-slate-100">
                                <BodyText as="span" className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase border ${
                                  item.type === 'branch' 
                                    ? 'bg-blue-50 text-blue-600 border-blue-100' 
                                    : 'bg-purple-50 text-purple-600 border-purple-100'
                                }`}>
                                  {item.type === 'branch' ? 'โอนต่างสาขา' : 'โอนย้ายคลัง'}
                                </BodyText>
                              </td>
                              <td className="px-5 py-3.5 border-r border-slate-100">
                                <BodyText className="text-sm font-medium text-gray-600">{item.from}</BodyText>
                              </td>
                              <td className="px-5 py-3.5 border-r border-slate-100">
                                <BodyText className="text-sm font-semibold text-gray-800">{item.to}</BodyText>
                              </td>
                              <td className="px-5 py-3.5">
                                <BodyText className="text-sm font-normal text-gray-400 italic">{item.user}</BodyText>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Dynamic Content: Timeline Tab */}
              {activeResultTab === 'timeline' && (
                <div className="space-y-6 animate-fadeIn">
                  <AuditLogTimeline logs={vehicleInfo.audit_logs || []} flat={true} />
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Empty State: Cohesive Single White Box */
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
          const val = searchType === 'chassis_no' ? item.chassis_no : item.contract_no;
          setSearchValue(val);
          setIsLookupOpen(false);
          handleSearch(val);
        }}
        title={searchType === 'chassis_no' ? "เลือกหมายเลขตัวถัง" : "เลือกเลขที่สัญญา"}
        data={combinedVehiclesForLookup}
        columns={searchType === 'chassis_no' ? [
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
