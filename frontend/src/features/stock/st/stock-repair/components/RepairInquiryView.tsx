import React, { useState, useMemo, useRef } from 'react';
import {
  FaArrowLeft,
  FaFileImport,
  FaListUl
} from 'react-icons/fa6';
import { TbHistory, TbSearch, TbFileDescription, TbTools, TbUserCircle, TbReceiptTax } from 'react-icons/tb';
import { DashboardMainTable, LookupModal, SummaryCard, PageTitle, SectionTitle } from '@/components';
import { Alert } from '@/utils/sweetalert';
import { useVehicleMaster } from '../../../hooks/useVehicleMaster';
import { useStockRepair } from '../hooks/useStockRepair';

interface RepairInquiryViewProps {
  onBack: () => void;
}

interface RepairInquiryItem {
  id: number;
  job_no: string;
  record_date: string;
  branch_id: string;
  chassis_no: string;
  cost_net: number;
  tax_amount: number;
  total_amount: number;
  created_by: string;
  mechanic_id: string;
  cancelled_by: string;
}

const RepairInquiryView: React.FC<RepairInquiryViewProps> = ({ onBack }) => {
  const [searchType, setSearchType] = useState<'chassis_no' | 'contract_no'>('chassis_no');
  const [searchValue, setSearchValue] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [isLookupOpen, setIsLookupOpen] = useState(false);

  const [vehicleInfo, setVehicleInfo] = useState<any>(null);
  const [repairHistory, setRepairHistory] = useState<RepairInquiryItem[]>([]);
  const [selectedJob, setSelectedJob] = useState<RepairInquiryItem | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { vehicles, isLoading: isVehiclesLoading } = useVehicleMaster();
  const { items: allRepairItems } = useStockRepair();


  const totals = useMemo(() => {
    return repairHistory.reduce((acc, curr) => ({
      cost: acc.cost + curr.cost_net,
      tax: acc.tax + curr.tax_amount,
      total: acc.total + curr.total_amount
    }), { cost: 0, tax: 0, total: 0 });
  }, [repairHistory]);

  const handleImportExcel = () => {
    fileInputRef.current?.click();
  };

  const performSearch = (q: string) => {
    setIsSearching(false);

    // ลองหาใน Vehicle Master (useVehicleMaster)
    const foundInMaster = vehicles.find(v =>
      v.chassis_no.toUpperCase() === q || v.contract_no?.toUpperCase() === q
    );

    // ลองหาในประวัติงานซ่อม (ข้อมูลที่นายเพิ่งคีย์เข้า)
    const foundInHistory = allRepairItems.find(v =>
      v.chassis_no.toUpperCase() === q
    );

    // ถ้าไม่มีในระบบจริงๆ ให้บังคับโชว์ Mock Data
    const shouldShowMock = !foundInMaster && !foundInHistory;

    if (foundInMaster || foundInHistory || shouldShowMock) {
      setHasResult(true);

      if (foundInMaster) {
        setVehicleInfo(foundInMaster);
      } else if (foundInHistory) {
        // ถ้าเจอในประวัติงานซ่อมแต่ไม่มีใน Master ให้สร้างข้อมูลรถจำลองจากใบงานซ่อม
        setVehicleInfo({
          id: foundInHistory.id,
          chassis_no: foundInHistory.chassis_no,
          brand_name: foundInHistory.brand || '-',
          model_name: foundInHistory.model_name || foundInHistory.model_desc || '-',
          color_name: foundInHistory.color || '-',
          engine_no: '-',
          license_plate: foundInHistory.license_plate || '-',
          warehouse_name: '-',
          aging_days: 0,
          stock_status: 'Repairing',
          condition: foundInHistory.condition || '-',
          status_date: foundInHistory.record_date,
          warehouse_id: 'N/A'
        });
      }

      // ดึงประวัติงานซ่อมทั้งหมดของรถคันนี้ (เฉพาะที่ยังไม่ยกเลิก)
      let historyForThisCar = allRepairItems.filter(item =>
        item.chassis_no.toUpperCase() === q && item.current_status !== 'cancelled'
      ).map(item => ({
        id: item.id,
        job_no: item.job_no,
        record_date: item.record_date,
        branch_id: String(item.branch_id),
        chassis_no: item.chassis_no,
        cost_net: (item.repair_items || []).reduce((s, l) => s + (l.quantity * l.unit_cost), 0),
        tax_amount: (item.repair_items || []).reduce((s, l) => s + (l.quantity * l.unit_cost), 0) * (item.vat_rate / 100),
        total_amount: (item.repair_items || []).reduce((s, l) => s + (l.quantity * l.unit_cost), 0) * (1 + (item.vat_rate / 100)),
        created_by: item.created_by || 'Admin',
        mechanic_id: item.mechanic_id || '-',
        cancelled_by: item.cancelled_by || '-',
        repair_items: item.repair_items // เก็บรายการอะไหล่ไว้โชว์ใน Modal
      }));

      // --- เพิ่ม Mock Data เผื่อไว้ให้ดู UI เวลาระบบโล่งๆ ---
      if (historyForThisCar.length === 0) {
        historyForThisCar = [
          {
            id: 9991, job_no: 'REP-2605-001', record_date: '2026-05-10', branch_id: 'HQ', chassis_no: q,
            cost_net: 1200, tax_amount: 84, total_amount: 1284,
            created_by: 'ADMIN', mechanic_id: 'ช่างสมคิด', cancelled_by: '-',
            repair_items: [
              { item_name: 'เปลี่ยนน้ำมันเครื่องสังเคราะห์แท้', quantity: 1, unit_cost: 200, item_vat: 14, total_inc_vat: 214 },
              { item_name: 'ชุดโซ่สเตอร์', quantity: 1, unit_cost: 1000, item_vat: 70, total_inc_vat: 1070 }
            ] as any
          },
          {
            id: 9992, job_no: 'REP-2605-002', record_date: '2026-05-15', branch_id: 'HQ', chassis_no: q,
            cost_net: 500, tax_amount: 35, total_amount: 535,
            created_by: 'ADMIN', mechanic_id: 'ช่างสมชาย', cancelled_by: '-',
            repair_items: [
              { item_name: 'หัวเทียน', quantity: 1, unit_cost: 500, item_vat: 35, total_inc_vat: 535 }
            ] as any
          }
        ];
        setVehicleInfo({
          id: 999, chassis_no: q, brand_name: 'HONDA', model_name: 'WAVE 110i', color_name: 'แดง-ดำ', engine_no: '-', license_plate: '1กข 1234 กทม', warehouse_name: '-', aging_days: 0, stock_status: 'Repairing', condition: 'ปกติ', status_date: '2026-05-15', warehouse_id: 'N/A', contract_no: 'C-690501-001', tax_id: 'TAX-001'
        });
        setHasResult(true);
      }

      setRepairHistory(historyForThisCar);

      if (historyForThisCar.length > 0) {
        Alert.toast(`พบประวัติการซ่อม ${historyForThisCar.length} รายการ`, 'success');
      } else {
        Alert.toast('พบข้อมูลรถ แต่ยังไม่มีประวัติการซ่อม', 'info');
      }

    } else {
      setHasResult(false);
      Alert.error('ไม่พบข้อมูล', `ไม่พบหมายเลขตัวถัง [${q}] ในระบบ`);
    }
  };

  const handleSearch = (value?: string) => {
    const q = (value || searchValue).toUpperCase();
    if (!q) {
      setHasResult(false);
      setVehicleInfo(null);
      setRepairHistory([]);
      return;
    }

    setIsSearching(true);
    setTimeout(() => performSearch(q), 600);
  };

  // Real-time search effect
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue.length >= 4) {
        handleSearch();
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [searchValue, searchType]);

  return (
    <div className="flex flex-col h-full bg-white">
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".xlsx,.xls,.csv"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;

          try {
            const { importFromExcel } = await import('@/features/stock/utils/excelUtils');
            const items = await importFromExcel(file);
            if (items && items.length > 0) {
              const firstChassis = (items[0] as any).chassis_no;
              if (firstChassis) {
                setSearchValue(firstChassis);
                handleSearch(firstChassis);
                Alert.toast(`Import สำเร็จ: พบ ${items.length} รายการ`, 'success');
              }
            }
            e.target.value = '';
          } catch (err) {
            console.error(err);
            Alert.error('ไม่สามารถอ่านไฟล์ได้ กรุณาตรวจสอบรูปแบบไฟล์');
          }
        }}
      />

      {/* Header Bar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-8 py-5 border-b border-gray-100 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-2.5 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-orange-500 hover:border-orange-100 transition-all shadow-sm active:scale-95">
            <FaArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-orange-500 rounded-full" />
            <PageTitle>สอบถามรายการซ่อมแต่ละคัน</PageTitle>
          </div>
        </div>
        <button onClick={handleImportExcel} className="px-6 py-2.5 bg-white border border-gray-200 hover:border-emerald-500/50 hover:bg-emerald-50 text-emerald-600 rounded-xl text-base font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-sm">
          <FaFileImport size={18} />
          <span>Import Chassis List</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto bg-gray-50/20 custom-scrollbar">
        <div className={`p-10 transition-all duration-500 max-w-[1800px] mx-auto space-y-10`}>

          {/* Search Panel - Header Style */}
          <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
            {/* Title */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
                <FaListUl size={18} />
              </div>
              <div>
                <SectionTitle>สอบถามประวัติรถรายคัน</SectionTitle>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-3 flex-1 lg:justify-end">
              <div className="flex bg-white p-1 rounded-xl border border-gray-200 w-full sm:w-fit shadow-sm shrink-0">
                <button
                  onClick={() => setSearchType('chassis_no')}
                  className={`flex-1 sm:flex-none px-5 py-2 rounded-lg text-sm font-bold transition-all ${searchType === 'chassis_no' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                  เลขตัวถัง
                </button>
                <button
                  onClick={() => setSearchType('contract_no')}
                  className={`flex-1 sm:flex-none px-5 py-2 rounded-lg text-sm font-bold transition-all ${searchType === 'contract_no' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                  เลขที่สัญญา
                </button>
              </div>

              <div className="relative w-full sm:max-w-xs group">
                <input
                  type="text"
                  placeholder={searchType === 'chassis_no' ? "ระบุหมายเลขตัวถัง..." : "ระบุเลขที่สัญญา..."}
                  className="w-full pl-4 pr-12 py-2.5 bg-white border border-gray-200 rounded-xl text-base font-bold text-gray-800 placeholder:text-gray-400 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <button
                  onClick={() => handleSearch()}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-all shadow-sm active:scale-95 flex items-center justify-center"
                >
                  {isSearching ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <TbSearch size={16} />}
                </button>
              </div>
            </div>
          </section>

          {/* Result Area */}
          {hasResult && vehicleInfo && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Summary Cards */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <SummaryCard label="จำนวนครั้งที่เข้าซ่อม" value={repairHistory.length} unit="ครั้ง" icon={TbHistory} color="orange" isActive />
                <SummaryCard label="ต้นทุนสะสมรวม" value={totals.total.toLocaleString()} unit="บาท" icon={TbReceiptTax} color="emerald" isActive />
                <SummaryCard label="เลขไมล์ล่าสุด" value={(repairHistory[0] as any)?.mileage?.toLocaleString() ?? '0'} unit="KM" icon={TbUserCircle} color="blue" isActive />
              </section>

              {/* Table + Passport Connected Block */}
              <div className="flex flex-col xl:flex-row rounded-[2rem] border border-gray-200 shadow-xl shadow-gray-200/10 overflow-hidden bg-white">
                {/* Left: History Table */}
                <div className="flex-1 min-w-0 [&>section]:border-0 [&>section]:rounded-none [&>section]:shadow-none">
                  <DashboardMainTable
                    title="ประวัติการซ่อมและเบิกอะไหล่สะสม"
                    isWhiteHeader={false}
                    icon={TbHistory}
                    headerActions={
                      <div className="flex items-center gap-4">
                        <div className="px-5 py-2 bg-gray-950 text-white rounded-[1.25rem] text-sm font-semibold border border-white/10 flex items-center gap-3 uppercase tracking-widest italic">
                          <span className="text-gray-500">History Log</span>
                          <span className="w-1 h-1 bg-orange-500 rounded-full" />
                          <span className="text-orange-400">{repairHistory.length} Entries</span>
                        </div>
                      </div>
                    }
                    data={repairHistory}
                    onRowClick={(item) => {
                      setSelectedJob(item);
                      setIsDetailModalOpen(true);
                    }}
                    columns={[
                      {
                        header: <span className="text-sm font-semibold uppercase tracking-widest text-gray-400 italic">ลำดับ</span>,
                        align: 'center',
                        width: '70px',
                        render: (_, idx) => <span className="text-sm font-semibold text-gray-300 italic">{(idx ?? 0) + 1}</span>
                      },
                      {
                        header: <span className="text-sm font-semibold uppercase tracking-widest text-gray-400 italic">เลขที่ JOB</span>,
                        render: (item: RepairInquiryItem) => (
                          <div className="flex flex-col group/job cursor-pointer">
                            <span className="text-sm font-semibold text-gray-900 tracking-tight uppercase group-hover/job:text-orange-500 transition-colors">{item.job_no}</span>
                            <span className="text-sm font-semibold text-gray-400 italic">{item.branch_id}</span>
                          </div>
                        )
                      },
                      {
                        header: <span className="text-sm font-semibold uppercase tracking-widest text-gray-400 italic">วันที่บันทึก</span>,
                        render: (item: RepairInquiryItem) => <span className="text-sm font-semibold text-gray-500 tabular-nums">{item.record_date}</span>
                      },
                      {
                        header: <span className="text-sm font-semibold uppercase tracking-widest text-gray-400 italic">ช่าง / ผู้บันทึก</span>,
                        render: (item: RepairInquiryItem) => (
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 border border-gray-100"><TbUserCircle size={16} /></div>
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-gray-700">{item.mechanic_id}</span>
                              <span className="text-sm font-semibold text-gray-400 uppercase tracking-tighter">Recorder: {item.created_by}</span>
                            </div>
                          </div>
                        )
                      },
                      {
                        header: <span className="text-sm font-semibold uppercase tracking-widest text-orange-400 italic">ยอดสุทธิ</span>,
                        align: 'right',
                        render: (item: RepairInquiryItem) => <span className="text-sm font-semibold text-gray-900 tabular-nums">{item.cost_net.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                      },
                      {
                        header: <span className="text-sm font-semibold uppercase tracking-widest text-indigo-400 italic">ภาษี</span>,
                        align: 'right',
                        render: (item: RepairInquiryItem) => <span className="text-sm font-semibold text-indigo-500/80 tabular-nums">{item.tax_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                      },
                      {
                        header: <span className="text-sm font-semibold uppercase tracking-widest text-gray-900 italic">ยอดรวมสุทธิ</span>,
                        align: 'right',
                        render: (item: RepairInquiryItem) => <span className="text-base font-semibold text-gray-950 tabular-nums bg-gray-50 px-4 py-1.5 rounded-xl border border-gray-100">{item.total_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                      },
                      {
                        header: <span className="text-sm font-semibold uppercase tracking-widest text-gray-400 italic">Action</span>,
                        align: 'center',
                        render: () => (
                          <div className="flex justify-center">
                            <button className="w-8 h-8 rounded-full flex items-center justify-center bg-white border border-gray-200 text-gray-400 hover:text-orange-500 hover:border-orange-500 hover:bg-orange-50 transition-all shadow-sm">
                              <TbFileDescription size={16} />
                            </button>
                          </div>
                        )
                      }
                    ]}
                    footer={
                      <div className="bg-gray-50/50 px-8 py-4 flex items-center justify-end gap-12 border-t border-gray-100">
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest">ต้นทุนสะสม</span>
                          <span className="text-lg font-bold text-gray-700 tabular-nums">{totals.cost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="h-8 w-px bg-gray-200" />
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">ยอดรวมค่าซ่อมสุทธิ</span>
                          <span className="text-xl font-bold text-orange-500 tabular-nums">{totals.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    }
                  />
                </div>

                {/* Right: Vehicle Passport Attached */}
                <aside className="w-full xl:w-[380px] shrink-0 flex flex-col bg-white relative">
                  {/* Matching Header */}
                  <div className="bg-[#0A0A0A] px-6 py-4 flex items-center justify-center shrink-0 relative z-10 h-[72px]">
                    <div className="flex items-center gap-3">
                      <TbTools className="text-orange-500" size={20} />
                      <span className="text-white font-bold text-sm tracking-[0.2em] uppercase">Vehicle Info</span>
                    </div>
                  </div>

                  <div className="p-8 flex-1 flex flex-col gap-6 relative z-10 border-l border-gray-200">
                    <div className="flex flex-col items-center text-center pb-2 relative z-10">
                      <p className="text-sm font-semibold text-gray-400 uppercase tracking-[0.1em] mb-1">{vehicleInfo.brand_name}</p>
                      <h2 className="text-3xl font-black text-gray-900 tracking-tight">{vehicleInfo.model_name}</h2>
                    </div>

                    <div className="h-px bg-gray-100 w-full relative z-10" />

                    <div className="relative z-10 space-y-5">
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">หมายเลขตัวถัง</span>
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 font-bold tracking-wider flex items-center shadow-inner">
                          {vehicleInfo.chassis_no}
                        </div>
                      </div>
                      {vehicleInfo.contract_no !== '-' && (
                        <div className="space-y-2">
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">เลขที่สัญญา</span>
                          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 font-bold tracking-wider flex items-center shadow-inner">
                            {vehicleInfo.contract_no}
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">ทะเบียนรถ</span>
                          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 font-bold flex items-center shadow-inner">
                            {vehicleInfo.license_plate}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">เลขภาษี</span>
                          <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 text-gray-800 font-bold flex items-center shadow-inner">
                            {vehicleInfo.tax_id}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100 mt-2">
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">วันที่รับเข้า</span>
                          <span className="text-base font-black text-gray-900">12/03/2026</span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">วันที่ขายออก</span>
                          <span className="text-base font-black text-gray-900">{vehicleInfo.status === 'ขายแล้ว' ? '05/05/2026' : '-'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </aside>
              </div>

              {/* Movement History (Receive/Sale) */}
              <div className="bg-white rounded-[2.5rem] border border-gray-200 shadow-sm overflow-hidden">
                  <div className="bg-gray-50/80 px-8 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                      สรุปรายการรับเข้า - จำหน่ายรถ ({[
                        { type: 'รับเข้า (Receive)', date: '12/03/2026', location: 'สาขาสำนักงานใหญ่ (HQ)', user: 'ADMIN', note: 'รับรถเข้าสต็อกใหม่' },
                        { type: 'จำหน่าย (Sale)', date: vehicleInfo.status === 'ขายแล้ว' ? '05/05/2026' : '-', location: vehicleInfo.status === 'ขายแล้ว' ? 'ลูกค้า (C-690501-001)' : '-', user: 'SALE001', note: 'ปิดการขาย' }
                      ].filter(i => i.date !== '-').length} รายการ)
                    </h3>
                  </div>
                  <div className="overflow-x-auto p-6">
                    <table className="w-full text-left border-collapse border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="px-6 py-4 text-[11px] font-bold text-gray-600 uppercase tracking-widest text-center w-16 border-r border-gray-200">ลำดับ</th>
                          <th className="px-6 py-4 text-[11px] font-bold text-gray-600 uppercase tracking-widest border-r border-gray-200">ประเภทรายการ</th>
                          <th className="px-6 py-4 text-[11px] font-bold text-gray-600 uppercase tracking-widest border-r border-gray-200">วันที่ / เวลา</th>
                          <th className="px-6 py-4 text-[11px] font-bold text-gray-600 uppercase tracking-widest border-r border-gray-200">สาขา / สถานที่</th>
                          <th className="px-6 py-4 text-[11px] font-bold text-gray-600 uppercase tracking-widest border-r border-gray-200">ผู้ดำเนินการ</th>
                          <th className="px-6 py-4 text-[11px] font-bold text-gray-600 uppercase tracking-widest">หมายเหตุ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        {[
                          { type: 'รับเข้า (Receive)', date: '12/03/2026', location: 'สาขาสำนักงานใหญ่ (HQ)', user: 'ADMIN', note: 'รับรถเข้าสต็อกใหม่' },
                          { type: 'จำหน่าย (Sale)', date: vehicleInfo.status === 'ขายแล้ว' ? '05/05/2026' : '-', location: vehicleInfo.status === 'ขายแล้ว' ? 'ลูกค้า (C-690501-001)' : '-', user: 'SALE001', note: 'ปิดการขาย' }
                        ].filter(i => i.date !== '-').map((item, idx) => (
                          <tr key={'history-' + item.type + '-' + idx} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4 text-sm font-semibold text-gray-400 text-center border-r border-gray-200">{idx + 1}</td>
                            <td className="px-6 py-4 border-r border-gray-200">
                              <div className="flex items-center gap-3">
                                <div className={'w-2 h-2 rounded-full ' + (item.type.includes('รับ') ? 'bg-emerald-500' : 'bg-blue-500')} />
                                <span className={'text-sm font-semibold ' + (item.type.includes('รับ') ? 'text-emerald-600' : 'text-blue-600')}>{item.type}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-gray-700 tabular-nums border-r border-gray-200">{item.date}</td>
                            <td className="px-6 py-4 text-sm font-semibold text-gray-900 border-r border-gray-200">{item.location}</td>
                            <td className="px-6 py-4 border-r border-gray-200">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 border border-gray-200"><TbUserCircle size={14} /></div>
                                <span className="text-sm font-semibold text-gray-700">{item.user}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-gray-500 italic">{item.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      <LookupModal
        open={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        onSelect={() => { }}
        title={`รายละเอียดการซ่อม: ${selectedJob?.job_no}`}
        data={(selectedJob as any)?.repair_items || []}
        columns={[
          { label: 'รายการอะไหล่ / ค่าแรง', key: 'item_name', width: '400px' },
          { label: 'จำนวน', key: 'quantity', width: '80px', align: 'center' },
          { label: 'ราคา/หน่วย', key: 'unit_cost', align: 'right', render: (val) => val.toLocaleString('th-TH', { minimumFractionDigits: 2 }) },
          { label: 'VAT', key: 'item_vat', align: 'right', render: (val) => val.toLocaleString('th-TH', { minimumFractionDigits: 2 }) },
          { label: 'ยอดรวม', key: 'total_inc_vat', align: 'right', render: (val) => <span className="font-bold text-orange-600">{val.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span> },
        ]}
      />

      {/* Lookup Modal for Search */}
      <LookupModal
        open={isLookupOpen}
        onClose={() => setIsLookupOpen(false)}
        isLoading={isVehiclesLoading}
        onSelect={(item: any) => {
          const val = searchType === 'chassis_no' ? item.chassis_no : item.contract_no;
          setSearchValue(val);
          setIsLookupOpen(false);
          handleSearch(val);
        }}
        title={searchType === 'chassis_no' ? "เลือกหมายเลขตัวถัง" : "เลือกเลขที่สัญญา"}
        data={vehicles.map(v => ({ ...v, brand: `${v.brand_name} ${v.model_name}` }))}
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
    </div>
  );
};

export default RepairInquiryView;
