import { useState } from 'react';
import { FaPrint, FaFileExcel } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription } from 'react-icons/tb';
import { PageHeader } from '../../components';

interface CancelLogItem {
  id: number;
  void_date: string;
  created_by: string;
  ref_doc_type: string;
  ref_doc_no: string;
  void_remark: string;
}

const mockLogs: CancelLogItem[] = [
  { id: 1, void_date: '28/04/2026 10:45', created_by: 'EMP001', ref_doc_type: 'STOCK_RECEIVE', ref_doc_no: 'DIRC-260400001', void_remark: 'ระบุเลขตัวถังผิดพลาด ข้อมูลไม่ตรงตามใบส่งของ' },
  { id: 2, void_date: '27/04/2026 15:20', created_by: 'EMP042', ref_doc_type: 'STOCK_TRANSFER', ref_doc_no: '01TS-260400002', void_remark: 'ยกเลิกเนื่องจากคลังปลายทางเต็มกะทันหัน' },
  { id: 3, void_date: '25/04/2026 09:12', created_by: 'EMP001', ref_doc_type: 'STOCK_RECEIVE', ref_doc_no: 'DIRC-260400003', void_remark: 'ลูกค้าเปลี่ยนใจ ยกเลิกรถคัน PCX 160' },
];

const ReportCancelLogPage = () => {
  const [filters, setFilters] = useState({ date_from: '', date_to: '', ref_doc_type: '' });
  const [logs] = useState<CancelLogItem[]>(mockLogs);

  const filteredLogs = logs.filter((log) => {
    if (filters.date_from && log.void_date < filters.date_from) return false;
    if (filters.date_to && log.void_date > filters.date_to) return false;
    if (filters.ref_doc_type && log.ref_doc_type !== filters.ref_doc_type) return false;
    return true;
  });

  const inputClass = 'w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-sm font-bold bg-white';

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case 'STOCK_RECEIVE': return 'รับสินค้า';
      case 'STOCK_TRANSFER': return 'โอนย้ายสินค้า';
      case 'STOCK_COST': return 'ปรับต้นทุน';
      default: return type;
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-8 p-2 bg-gray-50/10 h-full overflow-y-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-6 md:px-0">
        <PageHeader icon={TbReportAnalytics} title="รายงานประวัติการยกเลิกรายการ" breadcrumbs={[{ label: 'เพิ่มเติม' }, { label: 'รายการที่ยกเลิก', active: true }]} />
        <div className="flex items-center gap-3">
           <button onClick={() => window.print()} className="px-6 py-2.5 bg-white border border-gray-200 rounded-2xl hover:bg-gray-50 text-[13px] font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95">
              <FaPrint className="text-gray-400" size={14} /> พิมพ์รายงาน
           </button>
           <button className="px-6 py-2.5 bg-emerald-50 border border-emerald-100 rounded-2xl hover:bg-emerald-100 text-[13px] font-bold text-emerald-700 flex items-center gap-2 transition-all active:scale-95">
              <FaFileExcel className="text-emerald-500" size={14} /> ส่งออก Excel
           </button>
        </div>
      </div>

      {/* Filter Section - Flat Style */}
      <section className="bg-white rounded-[32px] border border-gray-100 p-8 space-y-8 overflow-hidden relative group">
        <div className="flex items-center gap-3 border-b border-gray-50 pb-4 relative z-10">
           <div className="p-2.5 bg-indigo-50 text-indigo-500 rounded-xl border border-indigo-100"><TbFileDescription size={20} /></div>
           <h3 className="font-bold text-gray-800 tracking-tight">เงื่อนไขการค้นหา</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
          <div className="space-y-2.5">
            <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest ml-1">ตั้งแต่วันที่</label>
            <input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))} className={inputClass} />
          </div>
          <div className="space-y-2.5">
            <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest ml-1">ถึงวันที่</label>
            <input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))} className={inputClass} />
          </div>
          <div className="space-y-2.5">
            <label className="text-[12px] font-bold text-gray-400 uppercase tracking-widest ml-1">ประเภทประเภทเอกสาร</label>
            <select value={filters.ref_doc_type} onChange={(e) => setFilters((p) => ({ ...p, ref_doc_type: e.target.value }))} className={`${inputClass} cursor-pointer`}>
              <option value="">ทั้งหมด</option>
              <option value="STOCK_RECEIVE">การรับสินค้าเข้า (Stock Receive)</option>
              <option value="STOCK_TRANSFER">การโอนย้ายสินค้า (Stock Transfer)</option>
              <option value="STOCK_COST">การปรับต้นทุนรถ (Stock Cost)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Table Section - Flat Style */}
      <section className="bg-white rounded-[32px] border border-gray-100 overflow-hidden min-h-[400px]">
        <div className="px-8 py-6 border-b border-gray-100 bg-gray-50/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
             <h3 className="font-bold text-gray-800 text-lg tracking-tight">ประวัติการยกเลิกรายการในสต็อก</h3>
          </div>
          <div className="bg-white px-4 py-1.5 rounded-2xl border border-gray-200 text-xs font-bold text-indigo-600">
             พบ {filteredLogs.length} รายการ
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-400 text-[11px] font-bold uppercase tracking-[0.2em] border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 border-r border-gray-100/30">วันที่ / เวลายกเลิก</th>
                <th className="px-8 py-5 border-r border-gray-100/30">ผู้ทำรายการ</th>
                <th className="px-8 py-5 border-r border-gray-100/30">ประเภทเอกสาร</th>
                <th className="px-8 py-5 border-r border-gray-100/30 text-indigo-600 bg-indigo-50/20">เลขที่เอกสารอ้างอิง</th>
                <th className="px-8 py-5">เหตุผลการยกเลิก</th>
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
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-indigo-50/5 transition-all group">
                    <td className="px-8 py-5 text-gray-500 font-mono text-sm leading-none">
                       <span className="font-bold text-gray-900">{log.void_date}</span>
                    </td>
                    <td className="px-8 py-5">
                       <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 font-bold text-[10px] group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors uppercase">{log.created_by.slice(-2)}</div>
                          <span className="text-[13px] font-bold text-gray-700">{log.created_by}</span>
                       </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-4 py-1.5 rounded-xl text-[10px] font-bold tracking-widest ${
                        log.ref_doc_type === 'STOCK_RECEIVE' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                        log.ref_doc_type === 'STOCK_TRANSFER' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                        'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>{getDocTypeLabel(log.ref_doc_type)}</span>
                    </td>
                    <td className="px-8 py-5 font-mono font-bold text-sm text-indigo-700 bg-indigo-50/10 border-r border-indigo-50">
                       {log.ref_doc_no}
                    </td>
                    <td className="px-8 py-5 text-sm font-bold text-gray-500">
                       {log.void_remark}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default ReportCancelLogPage;
