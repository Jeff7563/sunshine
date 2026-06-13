import { LookupModal, PageHeader, ScrollToTop } from '@/components';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbChartBar, TbFilter, TbPrinter, TbPlayerPlay, TbUser, TbDownload, TbFolder } from 'react-icons/tb';
import { useStockTransfer } from '../../../tf/stock-transfer/hooks/useStockTransfer';
import { useSetupBranch as useStockBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSetupWarehouse as useStockWarehouse } from '../../../../parameters/setup-organization/warehouse/hooks/useSetupWarehouse';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { DashboardMainTable } from '@/components/data-display';

import { usePagination } from '../../../hooks/usePagination';
import type { Account } from '@/features/auth/types';
import type { StockTransferItem } from '../../../tf/stock-transfer/types';
import type { WarehouseItem } from '../../../types';

type SortOrder = 'by_branch' | 'by_date' | 'by_brand_product' | 'by_type';
type PrintType = 'horizontal' | 'vertical';
type TransferStatus = 'all' | 'transferred' | 'pending';

interface WarehouseTransferVehicle {
  id: number;
  transfer_no: string;
  transfer_date: string;
  from_branch_name: string;
  from_warehouse_name: string;
  to_warehouse_name: string;
  brand: string;
  model: string;
  chassis_no: string;
  status: string;
}
import { stockReportApi } from '../services/reportApi';
import { createAuditEntry } from '../../../utils/auditLogger';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const ReportTransferWarehousePage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const [processedData, setProcessedData] = useState<WarehouseTransferVehicle[]>([]);

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(processedData);
  const { items } = useStockTransfer();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const [filters, setFilters] = useState({
    from_branch_id: '', from_branch_name: '',
    from_warehouse_id: '', from_warehouse_name: '',
    to_warehouse_id: '', to_warehouse_name: '',
    date_from: '',
    date_to: '',
  });

  const [sortOrder, setSortOrder] = useState<SortOrder>('by_branch');
  const [printType, setPrintType] = useState<PrintType>('horizontal');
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
  const [transferStatus, setTransferStatus] = useState<TransferStatus>('all');
  const didMountRef = useRef(false);

  const [modals, setModals] = useState({
    from_branch: false,
    from_warehouse: false, to_warehouse: false,
  });
  const setModal = (key: keyof typeof modals, val: boolean) => setModals((p) => ({ ...p, [key]: val }));

  const memoizedData = useMemo(() => {
    return items
      .flatMap((item: StockTransferItem) => item.vehicles.map((v) => ({
        ...v,
        model: v.model_name || v.model || v.model_desc || '-',
        transfer_no: item.transfer_no,
        transfer_date: item.transfer_date,
        from_branch_name: item.from_branch_name || '-',
        from_warehouse_name: item.from_warehouse_name || '-',
        to_warehouse_name: item.to_warehouse_name || '-',
        status: item.status,
      })))
      .filter((v: WarehouseTransferVehicle) => {
        if (filters.date_from && v.transfer_date < filters.date_from) return false;
        if (filters.date_to && v.transfer_date > filters.date_to) return false;
        if (transferStatus !== 'all' && (transferStatus === 'transferred' ? v.status !== 'completed' : v.status === 'completed')) return false;
        if (filters.from_warehouse_name && !v.from_warehouse_name.includes(filters.from_warehouse_name)) return false;
        if (filters.to_warehouse_name && !v.to_warehouse_name.includes(filters.to_warehouse_name)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'by_date') return a.transfer_date.localeCompare(b.transfer_date);
        if (sortOrder === 'by_branch') return a.from_branch_name.localeCompare(b.from_branch_name);
        return 0;
      });
  }, [items, filters, transferStatus, sortOrder]);

  useEffect(() => {
    setProcessedData(memoizedData);
  }, [memoizedData]);

  // Auto-run filters when user changes any filter/sort/status (skip initial mount)
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    setShowResults(true);
    setCurrentPage(1);
  }, [filters, transferStatus, sortOrder, items]);

  const inputCls = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-white transition-all shadow-sm group-hover/field:border-primary-300';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  const LookupInput = ({ label, value, onClick, fullWidth }: { label: string; value: string; onClick: () => void; fullWidth?: boolean }) => (
    <div className={`flex flex-col group/field ${fullWidth ? 'col-span-2' : ''}`}>
      <BodyText as="label" className={labelCls}>{label}</BodyText>
      <div className="relative flex overflow-hidden rounded-xl border border-gray-200 bg-white transition-all group-hover/field:border-primary-300 focus-within:ring-4 focus-within:ring-primary-500/10 focus-within:border-primary-500">
        <input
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

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader icon={TbChartBar} title="รายงานการโอนย้ายระหว่างคลัง" />
            <div className="flex items-center gap-2 text-gray-400 border-l border-gray-200 pl-4 h-6 self-center">
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(processedData, 'TransferWarehouseReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => globalThis.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
          <button
            onClick={() => {
              setShowResults(true);
              setShouldScroll(true);
            }}
            className="flex items-center gap-3 px-8 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-[13px] font-bold border border-primary-600 shadow-lg shadow-primary-200/50 transition-all"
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
            <LookupInput label="สาขาที่โอนออก" value={filters.from_branch_name} onClick={() => setModal('from_branch', true)} fullWidth />

            {/* Row 2 */}
            <LookupInput label="คลังที่โอนออก" value={filters.from_warehouse_name} onClick={() => setModal('from_warehouse', true)} />
            <LookupInput label="คลังที่รับโอน" value={filters.to_warehouse_name} onClick={() => setModal('to_warehouse', true)} />

            {/* Row 3 */}
            <div className="space-y-2"><BodyText as="label" className={labelCls}>จากวันที่</BodyText><input type="date" value={filters.date_from} onChange={(e) => setFilters(p => ({ ...p, date_from: e.target.value }))} className={inputCls} /></div>
            <div className="space-y-2"><BodyText as="label" className={labelCls}>ถึงวันที่</BodyText><input type="date" value={filters.date_to} onChange={(e) => setFilters(p => ({ ...p, date_to: e.target.value }))} className={inputCls} /></div>
          </div>

          {/* Result Table Section */}
          {showResults && (
            <div ref={tableRef} className="mt-8 print-section">
              {processedData.length > 0 ? (
                <DashboardMainTable
                  title="ผลลัพธ์รายงานการโอนย้ายระหว่างคลัง"
                  subtitle={`รวมทั้งสิ้น: ${processedData.length} รายการ`}
                  icon={TbChartBar}
                  data={paginatedResults}
                  columns={[
                    {
                      header: '#',
                      width: '60px',
                      align: 'center',
                      render: (_, idx) => <BodyText as="span" className="text-gray-400 font-medium">{(currentPage - 1) * pageSize + idx + 1}</BodyText>
                    },
                    {
                      header: 'เลขที่ใบโอน',
                      render: (row) => <BodyText as="span" className="text-primary-600 font-medium tracking-tight">{row.transfer_no}</BodyText>
                    },
                    {
                      header: 'วันที่โอน',
                      render: (row) => <BodyText as="span" className="text-gray-600 font-medium">{row.transfer_date}</BodyText>
                    },
                    {
                      header: 'คลังต้นทาง',
                      render: (row) => <BodyText as="span" className="text-gray-700 font-medium">{row.from_warehouse_name}</BodyText>
                    },
                    {
                      header: 'คลังปลายทาง',
                      render: (row) => <BodyText as="span" className="text-gray-700 font-medium">{row.to_warehouse_name}</BodyText>
                    },
                    {
                      header: 'รถ (ยี่ห้อ/รุ่น)',
                      render: (row) => <BodyText as="span" className="text-gray-950 font-medium uppercase tracking-tight">{row.brand} {row.model}</BodyText>
                    },
                    {
                      header: 'เลขตัวถัง (VIN)',
                      render: (row) => <BodyText as="span" className="text-gray-950 font-medium tracking-tight">{row.chassis_no}</BodyText>
                    },
                    {
                      header: 'สถานะ',
                      align: 'center',
                      render: (row) => row.status === 'completed' ? (
                        <BodyText as="span" className="px-3 py-1 rounded-lg text-xs font-medium bg-primary-50 text-primary-600 border border-primary-100 uppercase tracking-widest shadow-sm">โอนแล้ว</BodyText>
                      ) : (
                        <BodyText as="span" className="px-3 py-1 rounded-lg text-xs font-medium bg-primary-50 text-primary-600 border border-primary-100 uppercase tracking-widest shadow-sm">รอโอน</BodyText>
                      )
                    }
                  ]}
                  pagination={{
                    currentPage,
                    totalItems: totalResults,
                    pageSize,
                    onPageChange: setCurrentPage,
                    onPageSizeChange: (size) => { setPageSize(size); setCurrentPage(1); }
                  }}
                  footer={
                    <div className="bg-gray-50/80 px-10 py-6 border-t-2 border-gray-100 flex justify-end items-center gap-4">
                      <BodyText as="span" className="text-sm font-medium text-gray-400 uppercase tracking-widest">สรุปยอดรวมทั้งสิ้น:</BodyText>
                      <BodyText as="span" className="text-[20px] font-medium text-primary-600 tracking-tighter uppercase">{processedData.length} คัน</BodyText>
                    </div>
                  }
                />
              ) : (
                <div className="bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 p-20 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
                    <TbFilter size={40} />
                  </div>
                  <SectionTitle as="h3" className="text-xl font-bold text-gray-900 mb-2">ไม่พบข้อมูลตามเงื่อนไขที่ระบุ</SectionTitle>
                  <BodyText as="p" className="text-gray-500 font-medium">กรุณาตรวจสอบการเลือกวันที่หรือคลังสินค้าอีกครั้ง</BodyText>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          <div className="flex items-center gap-2"><TbFilter size={18} className="text-gray-400" /><SectionTitle as="h3" className="!text-[14px] font-bold text-gray-700">ตัวกรองข้อมูล</SectionTitle></div>

          {/* เรียงข้อมูลตาม */}
          <div className="space-y-3">
            <BodyText as="label" className="text-base font-medium text-gray-700 ml-1">เรียงข้อมูลตาม</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'by_branch', label: 'สาขาที่โอนออก' },
                { val: 'by_date', label: 'วันที่โอนออก' },
                { val: 'by_brand_product', label: 'กลุ่มยี่ห้อ,สินค้า' },
                { val: 'by_type', label: 'แบบสินค้า' }
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setSortOrder(val as SortOrder)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${sortOrder === val
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
                      : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
                    }`}
                >
                  {sortOrder === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* การวางแนว */}
          <div className="space-y-3">
            <BodyText as="label" className="text-base font-medium text-gray-700 ml-1">การวางแนวพิมพ์</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'horizontal', label: 'แนวนอน' },
                { val: 'vertical', label: 'แนวตั้ง' }
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setPrintType(val as PrintType)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${printType === val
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

          {/* สถานะการโอน */}
          <div className="space-y-3">
            <BodyText as="label" className="text-base font-medium text-gray-700 ml-1">สถานะการโอน</BodyText>
            <div className="grid grid-cols-1 gap-2">
              {[
                { val: 'all', label: 'ทั้งหมด' },
                { val: 'transferred', label: 'โอนแล้ว' },
                { val: 'pending', label: 'รอโอน' }
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => setTransferStatus(val as TransferStatus)}
                  className={`w-full text-left px-5 py-3 rounded-xl text-[13px] font-bold transition-all border-2 flex items-center gap-3 ${transferStatus === val
                      ? 'bg-gray-950 text-white border-gray-800 shadow-xl'
                      : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200 hover:text-primary-600'
                    }`}
                >
                  {transferStatus === val && <div className="w-1 h-5 bg-primary-500 rounded-full" />}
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
            <div className="space-y-2">
              <BodyText as="label" className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">สรุปผล</BodyText>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-[12px] font-medium text-gray-400">โอนย้ายแล้ว</BodyText>
                  <BodyText as="span" className="text-[14px] font-medium text-primary-600">{processedData.filter(v => v.status === 'completed').length} รายการ</BodyText>
                </div>
                <div className="flex justify-between items-center">
                  <BodyText as="span" className="text-[12px] font-medium text-gray-400">รอโอนย้าย</BodyText>
                  <BodyText as="span" className="text-[14px] font-medium text-amber-600">{processedData.filter(v => v.status !== 'completed').length} รายการ</BodyText>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookup Modals */}
      <LookupModal open={modals.from_branch} title="เลือกสาขาต้นทาง" columns={[{ key: 'branch_code', label: 'รหัส' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branches} onClose={() => setModal('from_branch', false)} onSelect={(b: any) => { setFilters(p => ({ ...p, from_branch_id: String(b.branch_id), from_branch_name: String(b.branch_name) })); setModal('from_branch', false); }} />
      <LookupModal open={modals.from_warehouse} title="เลือกคลังต้นทาง" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses.filter(w => !filters.from_branch_id || w.branch_id === Number(filters.from_branch_id))} onClose={() => setModal('from_warehouse', false)} onSelect={(w: any) => { setFilters(p => ({ ...p, from_warehouse_id: String(w.warehouse_id), from_warehouse_name: String(w.warehouse_name) })); setModal('from_warehouse', false); }} />
      <LookupModal open={modals.to_warehouse} title="เลือกคลังปลายทาง" columns={[{ key: 'warehouse_code', label: 'รหัส' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }]} data={warehouses} onClose={() => setModal('to_warehouse', false)} onSelect={(w: any) => { setFilters(p => ({ ...p, to_warehouse_id: String(w.warehouse_id), to_warehouse_name: String(w.warehouse_name) })); setModal('to_warehouse', false); }} />
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportTransferWarehousePage;
