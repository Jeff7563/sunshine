import { LookupModal, PageHeader, ScrollToTop } from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, TbUser, TbDownload, TbFolder } from 'react-icons/tb';
import { useStockTransfer } from '../../../tf/stock-transfer/hooks/useStockTransfer';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useAuth } from '@/features/auth/hooks/useAuth';

import { DashboardMainTable } from '@/components/data-display';

import type { Account } from '@/features/auth/types';
import { StockTransferItem, TransferVehicle } from '../../../tf/stock-transfer/types';

type PrintType = 'horizontal' | 'vertical';

interface InTransitVehicle extends TransferVehicle {
  transfer_no: string;
  transfer_date: string;
  from_branch_name: string;
  to_branch_name: string;
  status: string;
}
import { stockReportApi } from '../services/reportApi';
import { createAuditEntry } from '../../../utils/auditLogger';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-primary-300';
const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1 block';

const LookupInput = ({ label, value, onClick, id }: { label: string; value: string; onClick: () => void; id?: string }) => (
  <div className="flex flex-col group/field">
    <BodyText as="label" htmlFor={id} className={labelCls}>{label}</BodyText>
    <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-primary-300 focus-within:ring-4 focus-within:ring-primary-500/10 focus-within:border-primary-500">
      <input 
        id={id}
        readOnly 
        value={value} 
        placeholder="-- ทั้งหมด --" 
        onClick={onClick} 
        className="w-full px-4 py-3 text-[14px] font-normal text-gray-950 outline-none cursor-pointer bg-transparent" 
      />
      <button 
        onClick={onClick}
        className="px-4 bg-primary-500 text-white flex items-center justify-center hover:bg-primary-600 transition-colors"
      >
        <TbFolder size={20} />
      </button>
    </div>
  </div>
);

const ReportInTransitPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<InTransitVehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const { items } = useStockTransfer();
  const { items: branches } = useSetupBranch();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'แอดมินระบบ';

  const [filters, setFilters] = useState({
    from_branch_id: '', from_branch_name: '',
    to_branch_id: '', to_branch_name: '',
    date_from: '',
    date_to: '',
  });

  const [printType, setPrintType] = useState<PrintType>('horizontal');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const [modals, setModals] = useState({
    from_branch: false, to_branch: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const inTransitVehicles: InTransitVehicle[] = useMemo(() => {
    return items
      .flatMap((item: StockTransferItem) => item.vehicles.map((v) => ({
        ...v,
        transfer_no: item.transfer_no,
        transfer_date: item.transfer_date,
        from_branch_name: item.from_branch_name || '-',
        to_branch_name: item.to_branch_name || '-',
        status: item.status,
      })))
      .filter((v: InTransitVehicle) => {
        if (filters.date_from && v.transfer_date < filters.date_from) return false;
        if (filters.date_to && v.transfer_date > filters.date_to) return false;
        if (filters.from_branch_name && !v.from_branch_name.includes(filters.from_branch_name)) return false;
        if (filters.to_branch_name && !v.to_branch_name.includes(filters.to_branch_name)) return false;
        return true;
      });
  }, [items, filters]);

  const handleProcess = async () => {
    setLoading(true);
    try {
      // 📡 เรียกใช้ API Service สำหรับรายงานรถค้างส่ง
      const apiData = await stockReportApi.getInTransit(filters);

      if (apiData && apiData.length > 0) {
        setProcessedData(apiData);
      } else {
        // Fallback: ใช้ Logic เดิมในหน้าจอ
        setProcessedData(inTransitVehicles);
      }
      setShowResults(true);
      setShouldScroll(true);
    } catch (error) {
      console.error('Report processing failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    exportRawToExcel(processedData, 'InTransitReport.xlsx');

    // 🛡️ SECURITY: บันทึก Audit Log เมื่อมีการส่งออกข้อมูลรายงานรถค้างส่ง
    const auditLog = createAuditEntry({
      action_type: 'EXPORT',
      module_name: 'report-in-transit',
      ref_no: `FROM-${filters.from_branch_name || 'ALL'}-TO-${filters.to_branch_name || 'ALL'}`,
      performed_by: userName,
      reason: 'ส่งออกรายงานรถค้างส่ง (Excel)',
      changes: [{ field_name: 'record_count', field_label: 'จำนวนรายการที่ส่งออก', old_value: '-', new_value: String(processedData.length) }]
    });
    console.log('[SECURITY AUDIT]: In-Transit Report Exported', auditLog);
  };

  const paginatedInTransit = processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden relative">
      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-[100] bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 animate-in fade-in duration-300">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <SectionTitle as="p" className="!text-base text-primary-600 font-bold animate-pulse">กำลังดึงข้อมูลรายการรถค้างส่ง...</SectionTitle>
        </div>
      )}

      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader icon={TbChartBar} title="รายงาน Stock Intransit" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={handleExportExcel} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => globalThis.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button 
            disabled={loading}
            onClick={handleProcess} 
            className={`flex items-center gap-3 px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-[13px] font-bold border border-primary-400 transition-all shadow-xl shadow-primary-200/50 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">

          <div className="grid grid-cols-2 gap-5">
            {/* Row 1 */}
            <LookupInput label="จากสาขา" id="from_branch_id" value={filters.from_branch_name} onClick={() => setModal('from_branch', true)} />
            <LookupInput label="ให้สาขา" id="to_branch_id" value={filters.to_branch_name} onClick={() => setModal('to_branch', true)} />

            {/* Row 2 */}
            <div className="space-y-2"><BodyText as="label" htmlFor="date_from" className={labelCls}>จากวันที่</BodyText><input id="date_from" type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><BodyText as="label" htmlFor="date_to" className={labelCls}>ถึงวันที่</BodyText><input id="date_to" type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>
          </div>

          <BodyText className="text-[11px] font-medium text-gray-400 italic">**การเลือก ค่าเริ่มต้นไม่ต้องมีวันที่</BodyText>

          {/* Result Table Section */}
          {showResults && (
            <div ref={tableRef} className="mt-8 print-section">
              {processedData.length > 0 ? (
                <DashboardMainTable
                  title="ผลลัพธ์สินค้าระหว่างทาง"
                  subtitle={`สินค้าระหว่างทางรวม: ${processedData.length} คัน`}
                  icon={TbChartBar}
                  data={paginatedInTransit.map((v, i) => ({ ...v, id: i }))}
                  columns={[
                    {
                      header: '#',
                      width: '60px',
                      align: 'center',
                      render: (_, i) => <BodyText as="span" className="text-gray-400 font-medium">{(currentPage - 1) * pageSize + i + 1}</BodyText>
                    },
                    {
                      header: 'เลขที่ใบโอน',
                      render: (v: any) => <BodyText as="span" className="text-primary-600 font-medium tracking-tight">{(v as InTransitVehicle).transfer_no}</BodyText>
                    },
                    {
                      header: 'วันที่โอน',
                      render: (v: any) => <BodyText as="span" className="text-gray-600 font-medium tabular-nums">{(v as InTransitVehicle).transfer_date}</BodyText>
                    },
                    {
                      header: 'ต้นทาง (From)',
                      render: (v: any) => <BodyText as="span" className="text-gray-700 font-medium">{(v as InTransitVehicle).from_branch_name}</BodyText>
                    },
                    {
                      header: 'ปลายทาง (To)',
                      render: (v: any) => <BodyText as="span" className="text-gray-700 font-medium">{(v as InTransitVehicle).to_branch_name}</BodyText>
                    },
                    {
                      header: 'รถ (ยี่ห้อ/รุ่น)',
                      render: (v: any) => <BodyText as="span" className="text-gray-950 font-medium uppercase tracking-tight">{(v as InTransitVehicle).brand} {(v as InTransitVehicle).model}</BodyText>
                    },
                    {
                      header: 'เลขตัวถัง (VIN)',
                      render: (v: any) => <BodyText as="span" className="text-gray-950 font-medium tracking-tight">{(v as InTransitVehicle).chassis_no}</BodyText>
                    },
                    {
                      header: 'สถานะ',
                      align: 'center',
                      render: () => <BodyText as="span" className="px-3 py-1 rounded-lg text-[10px] font-medium bg-gray-950 text-primary-500 border border-gray-800 uppercase tracking-widest shadow-md">In-Transit</BodyText>
                    }
                  ]}
                  pagination={{
                    currentPage,
                    totalItems: processedData.length,
                    pageSize,
                    onPageChange: setCurrentPage,
                    onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); }
                  }}
                  footer={
                    <div className="bg-gray-50/80 px-10 py-6 border-t-2 border-gray-100 flex justify-end items-center gap-4">
                      <BodyText as="span" className="text-sm font-medium text-gray-400 uppercase tracking-widest">สรุปยอดระหว่างทางทั้งสิ้น:</BodyText>
                      <BodyText as="span" className="text-2xl font-medium text-primary-600 tracking-tighter uppercase">{processedData.length} คัน</BodyText>
                    </div>
                  }
                />
              ) : (
                <div className="bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 p-20 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
                    <TbFilter size={40} />
                  </div>
                  <SectionTitle as="h3" className="!text-xl font-bold text-gray-900 mb-2">ไม่พบข้อมูลสินค้าระหว่างทาง</SectionTitle>
                  <BodyText className="text-gray-500 font-medium">กรุณาตรวจสอบการเลือกวันที่หรือสาขาอีกครั้ง</BodyText>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><SectionTitle as="h3" className="!text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</SectionTitle></div>

          {/* การวางแนว */}
          <div className="space-y-3">
            <BodyText as="label" id="print-orientation-label" className="text-base font-medium text-gray-700 ml-1">การวางแนวพิมพ์</BodyText>
            <div className="grid grid-cols-1 gap-2" role="group" aria-labelledby="print-orientation-label">
              {[
                { val: 'horizontal', label: 'แนวนอน' },
                { val: 'vertical', label: 'แนวตั้ง' }
              ].map(({ val, label }) => (
                <button 
                  key={val} 
                  onClick={() => setPrintType(val as PrintType)} 
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${
                    printType === val 
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl' 
                      : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
                  }`}
                >
                  {printType === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><BodyText as="span" className="text-[11px] font-medium uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</BodyText></div>
            <BodyText as="p" className="text-[13px] font-medium text-gray-800">{userName}</BodyText>
          </div>

          {processedData.length > 0 && (
            <div className="space-y-3">
              <BodyText as="label" id="summary-label" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] ml-1">สรุปข้อมูล</BodyText>
              <div className="bg-gray-950 rounded-2xl border border-gray-800 p-5 space-y-4 shadow-xl" role="region" aria-labelledby="summary-label">
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-[11px] font-medium text-gray-500 uppercase tracking-widest">In-Transit</BodyText>
                  <div className="flex items-baseline gap-1">
                    <BodyText as="span" className="text-[24px] font-medium text-white tracking-tighter">{processedData.length}</BodyText>
                    <BodyText as="span" className="text-[10px] font-medium text-primary-500 uppercase">คัน</BodyText>
                  </div>
                </div>
                <div className="w-full h-px bg-gray-800" />
                <BodyText as="p" className="text-[10px] font-medium text-gray-400 italic text-center">สินค้าทั้งหมดกำลังอยู่ระหว่างการขนส่ง</BodyText>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.from_branch} title="เลือกสาขาต้นทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('from_branch', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, from_branch_id: String(b.branch_id), from_branch_name: String(b.branch_name) })); setModal('from_branch', false); }} />
      <LookupModal open={modals.to_branch} title="เลือกสาขาปลายทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('to_branch', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, to_branch_id: String(b.branch_id), to_branch_name: String(b.branch_name) })); setModal('to_branch', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportInTransitPage;
