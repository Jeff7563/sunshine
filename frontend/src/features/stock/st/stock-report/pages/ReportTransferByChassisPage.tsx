import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbChartBar, TbPrinter, TbDownload, TbUser } from 'react-icons/tb';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import { useStockTransfer } from '../../../tf/stock-transfer/hooks/useStockTransfer';
import { PageHeader, ScrollToTop  } from '@/components';
import { DashboardMainTable } from '@/components/data-display';

import { useAuth } from '@/features/auth/hooks/useAuth';
import { exportRawToExcel } from '@/features/stock/utils/excelUtils';
import { usePagination } from '../../../hooks/usePagination';
import type { Account } from '@/features/auth/types';
import { StockTransferItem, TransferVehicle } from '../../../tf/stock-transfer/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface ChassisTransferHistory extends TransferVehicle {
  transfer_no: string;
  transfer_date: string;
  from_branch_name: string;
  current_status: string;
}

const ReportTransferByChassisPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const { items } = useStockTransfer();
  const auth = useAuth();
  const account = auth?.account as Account | null;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const [searchTerm, setSearchTerm] = useState('');
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const vehicleTransfers: ChassisTransferHistory[] = items.flatMap((item: StockTransferItem) => 
    item.vehicles.map((v) => ({
      ...v,
      transfer_no: item.transfer_no,
      transfer_date: item.transfer_date,
      from_branch_name: item.from_branch_name || '-',
      current_status: item.status === 'completed' ? 'transferred' : 'pending'
    }))
  );

  const filteredTransfers: ChassisTransferHistory[] = vehicleTransfers.filter((item) => {
    if (!searchTerm) return true;
    return item.chassis_no.toLowerCase().includes(searchTerm.toLowerCase()) || 
           item.transfer_no.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const {
    currentPage, pageSize, paginatedItems: paginatedResults, totalItems: totalResults,
    setCurrentPage, setPageSize,
  } = usePagination(filteredTransfers);

  const handleSearch = () => {
    setShouldScroll(true);
  };

  const inputClass = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-white transition-all shadow-sm';
  const labelCls = 'text-base font-semibold text-gray-700 ml-1 mb-1';

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <div className="flex items-baseline gap-4">
            <PageHeader icon={TbChartBar} title="รายงานการโอนย้ายตามเลขตัวถัง" />
            <div className="flex items-center gap-2 text-gray-400 border-l border-gray-200 pl-4 h-6 self-center">
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(filteredTransfers, 'TransferByChassisReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => globalThis.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8">
        <section className="bg-white rounded-[2.5rem] border border-gray-100 p-10 space-y-8 shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
          <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-950 rounded-2xl text-primary-500 shadow-lg border border-gray-800"><FaMagnifyingGlass size={24} /></div>
              <div>
                  <SectionTitle as="h3" className="text-[16px] font-bold tracking-tight text-gray-950 uppercase">ระบุเงื่อนไขการค้นหา <BodyText as="span" className="text-gray-400 font-medium ml-2 opacity-60">Search Criteria</BodyText></SectionTitle>
                  <BodyText as="p" className="text-[10px] font-medium text-primary-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Vehicle Movement History Lookup</BodyText>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="relative group/field">
              <BodyText as="label" className={labelCls}>เลขตัวถัง หรือ เลขที่โอน</BodyText>
              <div className="relative">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} placeholder="ระบุเลขเพื่อค้นหา..." className={`${inputClass} pl-12 h-14 bg-gray-50/50 border-gray-100 group-focus-within/field:bg-white transition-all`} />
                <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/field:text-primary-500 transition-colors" size={20} />
              </div>
            </div>
          </div>
        </section>

        <section ref={tableRef} className="mt-8 print-section">
          <DashboardMainTable
            title="ประวัติการเคลื่อนย้ายรายคัน"
            subtitle={`รวมทั้งสิ้น: ${filteredTransfers.length} รายการ`}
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
                header: 'เลขตัวถัง (VIN)',
                render: (v) => <BodyText as="span" className="text-[14px] font-medium text-gray-950 tracking-tight leading-none">{v.chassis_no}</BodyText>
              },
              {
                header: 'เลขเครื่อง',
                render: (v) => <BodyText as="span" className="text-[12px] text-gray-400 font-medium tabular-nums">{v.engine_no}</BodyText>
              },
              {
                header: 'ยี่ห้อ / รุ่น / สี',
                render: (v) => (
                  <div className="flex flex-col">
                    <BodyText as="span" className="text-[14px] font-medium text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand} {v.model}</BodyText>
                    <BodyText as="span" className="text-[11px] font-medium text-gray-400 uppercase tracking-widest">{v.color}</BodyText>
                  </div>
                )
              },
              {
                header: 'เลขที่ใบโอน',
                render: (v) => <BodyText as="span" className="text-primary-600 font-medium text-[14px] tracking-tight">{v.transfer_no}</BodyText>
              },
              {
                header: 'วันที่โอน',
                render: (v) => <BodyText as="span" className="text-gray-700 font-medium text-[14px]">{v.transfer_date}</BodyText>
              },
              {
                header: 'จากสาขา',
                render: (v) => <BodyText as="span" className="text-gray-700 font-medium text-[14px]">{v.from_branch_name}</BodyText>
              },
              {
                header: 'สถานะ',
                align: 'center',
                render: (v) => v.current_status === 'transferred' ? (
                  <BodyText as="span" className="px-3 py-1 rounded-lg text-[10px] font-medium bg-gray-950 text-primary-500 border border-gray-800 uppercase tracking-widest shadow-md">โอนแล้ว</BodyText>
                ) : (
                  <BodyText as="span" className="px-3 py-1 rounded-lg text-[10px] font-medium bg-primary-50 text-primary-600 border border-primary-100 uppercase tracking-widest shadow-sm">รอโอน</BodyText>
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
          />
        </section>
        <div className="max-w-[300px]">
          <div className="bg-gray-50/60 rounded-2xl border border-gray-100 p-4 space-y-1">
            <div className="flex items-center gap-2 text-gray-600"><TbUser size={16} /><BodyText as="span" className="text-[11px] font-medium uppercase tracking-widest">เจ้าหน้าที่ผู้ออกรายงาน</BodyText></div>
            <BodyText as="p" className="text-[13px] font-medium text-gray-800">{userName}</BodyText>
          </div>
        </div>
      </div>
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportTransferByChassisPage;
