/**
 * หน้า "รายงานประวัติการยกเลิก" (Stock Cancel Log Report)
 * ทำหน้าที่: แสดงรายการเอกสารที่ถูกยกเลิกในระบบสต็อก เช่น ใบรับรถ, ใบโอน, หรือใบเบิก
 * พร้อมรายละเอียดเหตุผลการยกเลิก และผู้ที่ทำรายการ เพื่อตรวจสอบย้อนหลัง
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription, TbPrinter, TbDownload } from 'react-icons/tb';
import { PageHeader } from '../../components';
import { exportRawToExcel } from '../../utils/excelUtils';

interface CancelLogItem {
  id: number;
  cancel_no: string;      // เลขที่ใบยกเลิก
  cancel_date: string;    // วันที่ยกเลิก
  cancel_type: string;    // ประเภทการยกเลิก
  ref_doc_no: string;     // เลขที่เอกสารอ้างอิง
  remark: string;         // เหตุผลการยกเลิก
  created_by: string;     // ผู้ทำรายการ
}

const mockLogs: CancelLogItem[] = [
  { id: 1, cancel_no: 'CAN-2604001', cancel_date: '28/04/2026 10:45', created_by: 'EMP001', cancel_type: 'STOCK_RECEIVE', ref_doc_no: 'DIRC-260400001', remark: 'ระบุเลขตัวถังผิดพลาด ข้อมูลไม่ตรงตามใบส่งของ' },
  { id: 2, cancel_no: 'CAN-2604002', cancel_date: '27/04/2026 15:20', created_by: 'EMP042', cancel_type: 'STOCK_TRANSFER', ref_doc_no: '01TS-260400002', remark: 'ยกเลิกเนื่องจากคลังปลายทางเต็มกะทันหัน' },
  { id: 3, cancel_no: 'CAN-2604003', cancel_date: '25/04/2026 09:12', created_by: 'EMP001', cancel_type: 'STOCK_RECEIVE', ref_doc_no: 'DIRC-260400003', remark: 'ลูกค้าเปลี่ยนใจ ยกเลิกรถคัน PCX 160' },
];

const ReportCancelLogPage = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ date_from: '', date_to: '', cancel_type: '' });
  const [logs] = useState<CancelLogItem[]>(mockLogs);

  const filteredLogs = logs.filter((log: CancelLogItem) => {
    if (filters.date_from && log.cancel_date < filters.date_from) return false;
    if (filters.date_to && log.cancel_date > filters.date_to) return false;
    if (filters.cancel_type && log.cancel_type !== filters.cancel_type) return false;
    return true;
  });

  const inputClass = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-[14px] font-semibold text-gray-900 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white transition-all';

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'STOCK_RECEIVE': return 'ยกเลิกรับสินค้า';
      case 'STOCK_TRANSFER': return 'ยกเลิกโอนย้าย';
      case 'STOCK_COST': return 'ยกเลิกปรับต้นทุน';
      default: return type;
    }
  };

  return (
    <div className="animate-in fade-in duration-500 flex flex-col h-full bg-white overflow-hidden">
      {/* Top Bar */}
      <div className="shrink-0 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 bg-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/stock/extras')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
          <div className="flex items-center gap-3">
            <PageHeader icon={TbReportAnalytics} title="รายงานประวัติการยกเลิกรายการ" breadcrumbs={[{ label: 'Stock' }, { label: 'Extras' }, { label: 'Cancel Log', active: true }]} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportRawToExcel(filteredLogs, 'CancelLogReport.xlsx')} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-semibold text-[10px] text-gray-500 shadow-sm"><TbDownload size={14} /></div> Export
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-95">
            <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-semibold text-[10px] text-gray-500 shadow-sm"><TbPrinter size={14} /></div> Print
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-8">

        <section className="bg-white rounded-3xl border border-gray-100 p-8 space-y-8 shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-3 border-b border-gray-50 pb-4 relative z-10">
            <div className="p-2.5 bg-indigo-50 text-indigo-500 rounded-xl border border-indigo-100"><TbFileDescription size={20} /></div>
            <h3 className="font-bold text-gray-800 tracking-tight text-[16px]">เงื่อนไขการค้นหา</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
            <div className="space-y-2.5">
              <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest ml-1 leading-tight">ตั้งแต่วันที่</label>
              <input type="date" value={filters.date_from} onChange={(e) => setFilters((p: any) => ({ ...p, date_from: e.target.value }))} className={inputClass} />
            </div>
            <div className="space-y-2.5">
              <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest ml-1 leading-tight">ถึงวันที่</label>
              <input type="date" value={filters.date_to} onChange={(e) => setFilters((p: any) => ({ ...p, date_to: e.target.value }))} className={inputClass} />
            </div>
            <div className="space-y-2.5">
              <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest ml-1 leading-tight">ประเภทการยกเลิก</label>
            <select value={filters.cancel_type} onChange={(e) => setFilters((p: any) => ({ ...p, cancel_type: e.target.value }))} className={`${inputClass} cursor-pointer`}>
              <option value="">ทั้งหมด</option>
              <option value="STOCK_RECEIVE">การรับสินค้าเข้า (Stock Receive)</option>
              <option value="STOCK_TRANSFER">การโอนย้ายสินค้า (Stock Transfer)</option>
              <option value="STOCK_COST">การปรับต้นทุนรถ (Stock Cost)</option>
            </select>
          </div>
        </div>
      </section>

        {/* Table Section */}
        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden min-h-[400px] shadow-sm">
          <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
              <h3 className="font-bold text-gray-800 text-lg tracking-tight">ประวัติการยกเลิกรายการในสต็อก</h3>
            </div>
            <div className="bg-white px-4 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-indigo-600 shadow-sm">
              พบ {filteredLogs.length} รายการ
            </div>
          </div>
        
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 text-gray-400 text-[11px] font-bold uppercase tracking-[0.2em] border-b border-gray-100">
                <tr>
                  <th className="px-8 py-5 border-r border-gray-100/30 w-[180px]">เลขที่ใบยกเลิก</th>
                  <th className="px-8 py-5 border-r border-gray-100/30">วันที่ / เวลายกเลิก</th>
                  <th className="px-8 py-5 border-r border-gray-100/30">ประเภทการยกเลิก</th>
                  <th className="px-8 py-5 border-r border-gray-100/30 text-indigo-600 bg-indigo-50/20">เลขที่เอกสารอ้างอิง</th>
                  <th className="px-8 py-5">เหตุผล / ผู้ทำรายการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-2 opacity-10">
                        <TbReportAnalytics size={64} />
                        <span className="text-sm font-bold uppercase tracking-[0.3em]">No records found</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log: CancelLogItem) => (
                    <tr key={log.id} className="hover:bg-indigo-50/5 transition-all group">
                      <td className="px-8 py-5 border-r border-gray-100/30 font-mono font-bold text-gray-800 text-sm">
                        {log.cancel_no}
                      </td>
                      <td className="px-8 py-5 border-r border-gray-100/30 text-gray-500 font-mono text-sm leading-none">
                        <span className="font-bold text-gray-900">{log.cancel_date}</span>
                      </td>
                      <td className="px-8 py-5 border-r border-gray-100/30">
                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-bold tracking-widest ${log.cancel_type === 'STOCK_RECEIVE' ? 'bg-blue-50 text-blue-700 border border-blue-100' : log.cancel_type === 'STOCK_TRANSFER' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>{getDocTypeLabel(log.cancel_type)}</span>
                      </td>
                      <td className="px-8 py-5 font-mono font-bold text-sm text-indigo-700 bg-indigo-50/10 border-r border-indigo-50">
                        {log.ref_doc_no}
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-sm font-bold text-gray-500">{log.remark}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 font-bold text-[9px] uppercase">{log.created_by.slice(-2)}</div>
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Done by: {log.created_by}</span>
                          </div>
                        </div>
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

export default ReportCancelLogPage;
