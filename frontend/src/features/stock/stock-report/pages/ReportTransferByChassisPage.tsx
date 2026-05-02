import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbChartBar, TbFileDescription, TbPrinter, TbDownload } from 'react-icons/tb';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { PageHeader, ScrollToTop } from '../../components';
import { exportRawToExcel } from '../../utils/excelUtils';

const ReportTransferByChassisPage = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items } = useStockTransfer();
  const [searchTerm, setSearchTerm] = useState('');

  const vehicleTransfers = items.flatMap(item => 
    item.vehicles.map(v => ({
      ...v,
      transfer_no: item.transfer_no,
      transfer_date: item.transfer_date,
      from_branch_name: item.from_branch_name,
      current_status: item.status === 'completed' ? 'transferred' : 'pending'
    }))
  );

  const filteredTransfers = vehicleTransfers.filter((item) => {
    if (!searchTerm) return true;
    return item.chassis_no.toLowerCase().includes(searchTerm.toLowerCase()) || 
           item.transfer_no.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const inputClass = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-bold text-gray-950 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none bg-white transition-all shadow-sm';

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all  border border-gray-100 shadow-inner"><FaArrowLeft size={16} /></button>
          <PageHeader icon={TbChartBar} title="รายงานการโอนย้ายตามเลขตัวถัง" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Transfer by Chassis', active: true }]} />
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => exportRawToExcel(filteredTransfers, 'TransferByChassisReport.xlsx')} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all  shadow-sm">
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8">
        <section className="bg-white rounded-[2.5rem] border border-gray-100 p-10 space-y-8 shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
          <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-950 rounded-2xl text-orange-500 shadow-lg border border-gray-800"><FaMagnifyingGlass size={24} /></div>
              <div>
                  <h3 className="text-[16px] font-bold tracking-tight text-gray-950 uppercase">ระบุเงื่อนไขการค้นหา <span className="text-gray-400 font-medium ml-2 opacity-60">Search Criteria</span></h3>
                  <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Vehicle Movement History Lookup</p>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="relative group/field">
              <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-3 ml-1 block">เลขตัวถัง หรือ เลขที่โอน</label>
              <div className="relative">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="ระบุเลขเพื่อค้นหา..." className={`${inputClass} pl-12 h-14 bg-gray-50/50 border-gray-100 group-focus-within/field:bg-white transition-all`} />
                <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within/field:text-orange-500 transition-colors" size={20} />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm transition-all hover:shadow-xl hover:shadow-gray-200/30">
          <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500 relative">
              <div className="flex items-center gap-5 text-white">
                <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner"><TbChartBar size={24} /></div>
                <div>
                    <h3 className="text-[16px] font-bold tracking-tight uppercase">ประวัติการเคลื่อนย้ายรายคัน <span className="text-gray-500 font-medium ml-2 opacity-60">Movement History</span></h3>
                    <p className="text-[10px] font-bold text-orange-500 mt-0.5 uppercase tracking-[0.2em] leading-none">Total: {filteredTransfers.length} รายการ</p>
                </div>
              </div>
              <div className="px-5 py-2 bg-orange-500/10 rounded-full border border-orange-500/20 backdrop-blur-md">
                <span className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.2em] whitespace-nowrap">V4 Premium Data</span>
              </div>
          </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead className="sticky top-0 z-20 bg-gray-50/95 backdrop-blur-md border-b border-gray-100">
              <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                <th className="px-10 py-5">เลขตัวถัง (VIN)</th>
                <th className="px-4 py-5">เลขเครื่อง (Engine No.)</th>
                <th className="px-4 py-5">ยี่ห้อ / รุ่น / สี</th>
                <th className="px-4 py-5">เลขที่ใบโอน</th>
                <th className="px-4 py-5">วันที่โอน</th>
                <th className="px-4 py-5">จากสาขา</th>
                <th className="px-10 py-5 text-center">สถานะ (Status)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransfers.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-300 font-semibold italic">ไม่พบประวัติการเคลื่อนย้ายตามระบุ</td></tr>
              ) : (
                filteredTransfers.map((v, idx) => (
                  <tr key={`${v.chassis_no}-${idx}`} className="hover:bg-orange-50/20 transition-all border-b border-gray-50 last:border-0 group">
                    <td className="px-10 py-5 font-mono text-[14px] font-bold text-gray-950 tracking-tight leading-none">{v.chassis_no}</td>
                    <td className="px-4 py-5 font-mono text-[12px] text-gray-400 font-bold">{v.engine_no}</td>
                    <td className="px-4 py-5">
                        <div className="flex flex-col">
                            <span className="text-[14px] font-bold text-gray-950 uppercase tracking-tight leading-none mb-1">{v.brand} {v.model}</span>
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{v.color}</span>
                        </div>
                    </td>
                    <td className="px-4 py-5 text-orange-600 font-bold text-[14px] font-mono tracking-tight">{v.transfer_no}</td>
                    <td className="px-4 py-5 text-gray-700 font-bold text-[14px]">{v.transfer_date}</td>
                    <td className="px-4 py-5 text-gray-700 font-bold text-[14px]">{v.from_branch_name}</td>
                    <td className="px-10 py-5 text-center">
                        {v.current_status === 'transferred'
                            ? <span className="px-3 py-1 rounded-lg text-[10px] font-bold bg-gray-950 text-orange-500 border border-gray-800 uppercase tracking-widest shadow-md">โอนแล้ว</span>
                            : <span className="px-3 py-1 rounded-lg text-[10px] font-bold bg-orange-50 text-orange-600 border border-orange-100 uppercase tracking-widest shadow-sm">รอโอน</span>
                        }
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      </div>
      <ScrollToTop containerRef={scrollRef} />
    </div>
  );
};

export default ReportTransferByChassisPage;
