import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription, TbSearch, TbPrinter, TbDownload } from 'react-icons/tb';
import { useStockTransfer } from '../../stock-transfer/hooks/useStockTransfer';
import { PageHeader } from '../../components';
import { exportRawToExcel } from '../../utils/excelUtils';

const ReportTransferByChassisPage = () => {
  const navigate = useNavigate();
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

  const inputClass = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-semibold text-gray-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all';

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="shrink-0 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/stock/report')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
          <div className="flex items-center gap-3">
            <PageHeader icon={TbReportAnalytics} title="รายงานการโอนย้ายตามเลขตัวถัง" breadcrumbs={[{ label: 'Stock' }, { label: 'Report' }, { label: 'Transfer by Chassis', active: true }]} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportRawToExcel(filteredTransfers, 'TransferByChassisReport.xlsx')} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-semibold text-[10px] text-gray-500 shadow-sm"><TbDownload size={14} /></div> Export
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-semibold text-[10px] text-gray-500 shadow-sm"><TbPrinter size={14} /></div> Print
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8">
        <section className="bg-white rounded-3xl border border-gray-100 p-8 space-y-8 shadow-sm">
          <h3 className="text-[11px] font-bold text-gray-400 flex items-center gap-2 uppercase tracking-widest leading-none"><TbFileDescription className="w-4 h-4 text-indigo-500" />ระบุเงื่อนไขการค้นหา (Search Criteria)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="relative group">
              <label className="text-[12px] font-bold text-gray-500 uppercase tracking-widest leading-relaxed mb-2 block">เลขตัวถัง หรือ เลขที่โอน</label>
              <div className="relative">
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="ระบุเลขเพื่อค้นหา..." className={`${inputClass} pl-10`} />
                <TbSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors" size={18} />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/20">
            <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest leading-none">ประวัติการเคลื่อนย้ายรายคัน</h3>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-100 uppercase tracking-widest">{filteredTransfers.length} รายการ</span>
          </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/30 text-gray-400 text-[10px] font-bold uppercase tracking-widest border-b">
              <tr>
                <th className="px-8 py-5">เลขตัวถัง</th>
                <th className="px-4 py-5 font-bold">เลขเครื่อง</th>
                <th className="px-4 py-5 font-bold">ยี่ห้อ / รุ่น</th>
                <th className="px-4 py-5 font-bold">สี</th>
                <th className="px-4 py-5 font-bold">เลขที่โอน</th>
                <th className="px-4 py-5 font-bold">วันที่โอน</th>
                <th className="px-4 py-5 font-bold">จากสาขา</th>
                <th className="px-8 py-5 font-bold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransfers.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-300 font-semibold italic">ไม่พบประวัติการเคลื่อนย้ายตามระบุ</td></tr>
              ) : (
                filteredTransfers.map((v, idx) => (
                  <tr key={`${v.chassis_no}-${idx}`} className="hover:bg-gray-50/50 transition-colors cursor-default">
                    <td className="px-8 py-4 font-mono text-xs font-semibold text-gray-900 leading-tight">{v.chassis_no}</td>
                    <td className="px-4 py-4 font-mono text-[10px] text-gray-400">{v.engine_no}</td>
                    <td className="px-4 py-4"><span className="text-sm font-semibold text-gray-800">{v.brand} {v.model}</span></td>
                    <td className="px-4 py-4 text-gray-400 font-bold uppercase text-[10px] tracking-widest">{v.color}</td>
                    <td className="px-4 py-4 text-indigo-600 font-semibold text-xs tracking-tight">{v.transfer_no}</td>
                    <td className="px-4 py-4 text-gray-700 font-medium text-sm">{v.transfer_date}</td>
                    <td className="px-4 py-4 text-gray-700 font-medium text-sm">{v.from_branch_name}</td>
                    <td className="px-8 py-4 text-center">
                        {v.current_status === 'transferred'
                            ? <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest">โอนแล้ว</span>
                            : <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 uppercase tracking-widest">รอโอน</span>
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
    </div>
  );
};

export default ReportTransferByChassisPage;
