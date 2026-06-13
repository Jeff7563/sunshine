import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbReportAnalytics, TbDownload, TbPlayerPlay, TbHistory, TbUser, TbFilter } from 'react-icons/tb';
import { PageHeader, ScrollToTop  } from '@/components';
import { DashboardMainTable } from '@/components/data-display';

import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface CancelLogItem {
  id: number;
  cancel_no: string;      // เลขที่ใบยกเลิก
  cancel_date: string;    // วันที่ยกเลิก
  cancel_type: string;    // ประเภทการยกเลิก
  ref_doc_no: string;     // เลขที่เอกสารอ้างอิง
  ref_doc_date: string;   // วันที่เอกสารอ้างอิง
  chassis_no: string;     // เลขตัวถัง
  amount: number;         // จำนวนเงิน
  contract_no: string;    // เลขที่สัญญา
  remark: string;         // เหตุผลการยกเลิก
  created_by: string;     // ผู้ทำรายการ
}

const uiLogs: CancelLogItem[] = [
  { 
    id: 1, 
    cancel_no: 'CAN-2604001', 
    cancel_date: '2026-04-28 10:45', 
    created_by: 'EMP001', 
    cancel_type: 'STOCK_RECEIVE', 
    ref_doc_no: 'DIRC-260400001', 
    ref_doc_date: '25/04/2026',
    chassis_no: 'MLHJC6112P5000123',
    amount: 540000,
    contract_no: '-',
    remark: 'ระบุเลขตัวถังผิดพลาด ข้อมูลไม่ตรงตามใบส่งของ' 
  },
  { 
    id: 2, 
    cancel_no: 'CAN-2604002', 
    cancel_date: '2026-04-27 15:20', 
    created_by: 'EMP042', 
    cancel_type: 'STOCK_TRANSFER', 
    ref_doc_no: '01TS-260400002', 
    ref_doc_date: '26/04/2026',
    chassis_no: 'MLHJC7505R9000888',
    amount: 0,
    contract_no: '-',
    remark: 'ยกเลิกเนื่องจากคลังปลายทางเต็มกะทันหัน' 
  },
];

const ReportCancelLogPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const userName = (auth?.account as any)?.display_name || 'แอดมินระบบ';

  const [filters, setFilters] = useState({ date_from: '', date_to: '', cancel_type: '' });
  const [processedData, setProcessedData] = useState<CancelLogItem[]>([]);
  const [shouldScroll, setShouldScroll] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const filteredLogs = uiLogs.filter((log: CancelLogItem) => {
    if (filters.date_from && log.cancel_date.substring(0, 10) < filters.date_from) return false;
    if (filters.date_to && log.cancel_date.substring(0, 10) > filters.date_to) return false;
    if (filters.cancel_type && log.cancel_type !== filters.cancel_type) return false;
    return true;
  });

  const paginatedLogs = processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const inputClass = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-white transition-all shadow-sm';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'STOCK_RECEIVE': return 'ยกเลิกรับสินค้า';
      case 'STOCK_TRANSFER': return 'ยกเลิกโอนย้าย';
      case 'STOCK_COST': return 'ยกเลิกปรับต้นทุน';
      default: return type;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader icon={TbHistory} title="รายงานการยกเลิกเอกสารสต๊อก" breadcrumbs={[{ label: 'สต็อกสินค้า', onClick: () => navigate('/stock') }, { label: 'รายงาน', onClick: () => navigate('/stock/report') }, { label: 'รายงานการยกเลิก', active: true }]} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(processedData, 'CancelLogReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button 
            onClick={() => {
              setProcessedData(filteredLogs);
              setShowResults(true);
              setShouldScroll(true);
            }} 
            className="flex items-center gap-3 px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-[13px] font-bold border border-primary-400 transition-all shadow-xl shadow-primary-200/50"
          >
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Form */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 border-r border-gray-100 flex flex-col space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-gray-100 p-10 shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <div className="flex flex-col"><BodyText as="label" htmlFor="filter-date-from" className={labelCls}>ตั้งแต่วันที่ยกเลิก</BodyText><input id="filter-date-from" type="date" value={filters.date_from} onChange={(e) => setFilters((p: any) => ({ ...p, date_from: e.target.value }))} className={inputClass} /></div>
              <div className="flex flex-col"><BodyText as="label" htmlFor="filter-date-to" className={labelCls}>ถึงวันที่ยกเลิก</BodyText><input id="filter-date-to" type="date" value={filters.date_to} onChange={(e) => setFilters((p: any) => ({ ...p, date_to: e.target.value }))} className={inputClass} /></div>
              <div className="flex flex-col">
                <BodyText as="label" htmlFor="filter-cancel-type" className={labelCls}>ประเภทเอกสารที่มีการยกเลิก</BodyText>
                <select id="filter-cancel-type" value={filters.cancel_type} onChange={(e) => setFilters((p: any) => ({ ...p, cancel_type: e.target.value }))} className={`${inputClass} cursor-pointer`}>
                  <option value="">ทั้งหมด</option>
                  <option value="STOCK_RECEIVE">การรับสินค้าเข้า (Stock Receive)</option>
                  <option value="STOCK_TRANSFER">การโอนย้ายสินค้า (Stock Transfer)</option>
                  <option value="STOCK_COST">การปรับต้นทุนรถ (Stock Cost)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Result Table Section */}
          {showResults && (
            <div ref={tableRef} className="mt-8 print-section">
              {processedData.length > 0 ? (
                <DashboardMainTable
                  title="ประวัติการยกเลิกเอกสาร"
                  subtitle={`พบข้อมูลทั้งหมด: ${processedData.length} รายการ`}
                  icon={TbHistory}
                  data={paginatedLogs}
                  columns={[
                    {
                      header: 'วันที่ยกเลิก / ผู้ทำรายการ',
                      render: (row) => (
                        <div className="flex flex-col">
                          <BodyText as="span" className="text-gray-950 font-medium">{row.cancel_date}</BodyText>
                          <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest leading-none mt-1">BY: {row.created_by}</BodyText>
                        </div>
                      )
                    },
                    {
                      header: 'เลขที่เอกสารยกเลิก',
                      key: 'cancel_no',
                      render: (row) => <BodyText as="span" className="text-primary-600 font-medium tracking-tight">{row.cancel_no}</BodyText>
                    },
                    {
                      header: 'เอกสารอ้างอิง / วันที่เอกสาร',
                      render: (row) => (
                        <div className="flex flex-col">
                          <BodyText as="span" className="text-indigo-600 font-medium">{row.ref_doc_no}</BodyText>
                          <BodyText as="span" className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mt-0.5">{row.ref_doc_date}</BodyText>
                        </div>
                      )
                    },
                    {
                      header: 'ประเภทเอกสาร',
                      render: (row) => (
                        <BodyText as="span" className={`px-3 py-1 rounded-lg text-[10px] font-medium border ${row.cancel_type === 'STOCK_RECEIVE' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-purple-50 text-purple-700 border-purple-200'} uppercase tracking-widest`}>
                          {getDocTypeLabel(row.cancel_type)}
                        </BodyText>
                      )
                    },
                    {
                      header: 'เลขตัวถัง (VIN) / เลขที่สัญญา',
                      render: (row) => (
                        <div className="flex flex-col">
                          <BodyText as="span" className="text-gray-950 font-medium tracking-tight">{row.chassis_no}</BodyText>
                          {row.contract_no !== '-' && <BodyText as="span" className="text-[10px] font-medium text-primary-600 uppercase tracking-widest mt-0.5">CONTRACT: {row.contract_no}</BodyText>}
                        </div>
                      )
                    },
                    {
                      header: 'ยอดเงิน',
                      align: 'right',
                      render: (row) => <BodyText as="span" className="text-gray-950 font-medium tabular-nums">{row.amount.toLocaleString()} ฿</BodyText>
                    },
                    {
                      header: 'สาเหตุการยกเลิก',
                      render: (row) => <BodyText as="span" className="text-gray-500 font-medium text-[13px] leading-tight block max-w-[200px]">{row.remark}</BodyText>
                    }
                  ]}
                  pagination={{
                    currentPage,
                    totalItems: processedData.length,
                    pageSize,
                    onPageChange: setCurrentPage,
                    onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); }
                  }}
                />
              ) : (
                <div className="bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 p-20 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
                    <TbFilter size={40} />
                  </div>
                  <SectionTitle as="h3" className="!text-xl font-bold text-gray-900 mb-2">ไม่พบประวัติการยกเลิก</SectionTitle>
                  <BodyText className="text-gray-500 font-medium">กรุณาตรวจสอบการเลือกวันที่อีกครั้ง</BodyText>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Info Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><SectionTitle as="h3" className="!text-[14px] font-bold text-gray-700">ข้อมูลผู้ใช้งาน</SectionTitle></div>
          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><BodyText as="span" className="text-[11px] font-medium uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</BodyText></div>
            <BodyText as="p" className="text-[13px] font-medium text-gray-800">{userName}</BodyText>
          </div>

          <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-4">
            <div className="p-2 bg-amber-500 text-white rounded-lg shrink-0"><TbReportAnalytics size={20} /></div>
            <div>
              <SectionTitle as="h4" className="!text-[14px] font-bold text-amber-900">คำแนะนำ</SectionTitle>
              <BodyText as="p" className="text-[12px] font-medium text-amber-700/80 mt-1 leading-relaxed">รายงานนี้จะแสดงเฉพาะเอกสารที่มีการกดยกเลิกในระบบแล้วเท่านั้น เพื่อใช้ในการตรวจสอบสาเหตุและผู้ทำรายการย้อนหลัง</BodyText>
            </div>
          </div>
        </div>
      </div>
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportCancelLogPage;
