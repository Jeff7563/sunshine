import { useState } from 'react';
import { FaPrint, FaFileExcel } from 'react-icons/fa6';
import { TbReportAnalytics, TbFileDescription } from 'react-icons/tb';
import { PageHeader } from '../../components';

interface CancelLogItem {
  id: number;
  cancel_date: string;
  cancelled_by: string;
  doc_type: string;
  doc_ref_no: string;
  doc_date: string;
  reason: string;
}

const mockLogs: CancelLogItem[] = [
  { id: 1, cancel_date: '2026-04-20', cancelled_by: 'admin', doc_type: 'ใบรับรถ', doc_ref_no: 'DIRC-260400001', doc_date: '2026-04-18', reason: 'ข้อมูลผิดพลาด ต้องลงใหม่' },
  { id: 2, cancel_date: '2026-04-19', cancelled_by: 'somchai', doc_type: 'ใบโอนย้าย', doc_ref_no: '01TS-260400002', doc_date: '2026-04-17', reason: 'ยกเลิกเนื่องจากคลังปลายทางเต็ม' },
  { id: 3, cancel_date: '2026-04-15', cancelled_by: 'admin', doc_type: 'ใบรับรถ', doc_ref_no: 'DIRC-260400003', doc_date: '2026-04-14', reason: 'ลูกค้าเปลี่ยนใจ ยกเลิกรถคัน PCX' },
];

const ReportCancelLogPage = () => {
  const [filters, setFilters] = useState({ date_from: '', date_to: '', doc_type: '' });
  const [logs] = useState<CancelLogItem[]>(mockLogs);

  const filteredLogs = logs.filter((log) => {
    if (filters.date_from && log.cancel_date < filters.date_from) return false;
    if (filters.date_to && log.cancel_date > filters.date_to) return false;
    if (filters.doc_type && log.doc_type !== filters.doc_type) return false;
    return true;
  });

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all';

  return (
    <div className="space-y-6">
      <PageHeader icon={TbReportAnalytics} title="รายงานการยกเลิกเกี่ยวกับสต๊อกรถ" breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'รายงาน' }, { label: 'ยกเลิกเอกสาร', active: true }]} />

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
        <h3 className="font-bold text-gray-700 flex items-center gap-2"><TbFileDescription className="w-4 h-4 text-indigo-500" />เงื่อนไขการออกรายงาน</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">จากวันที่ยกเลิก</label>
            <input type="date" value={filters.date_from} onChange={(e) => setFilters((p) => ({ ...p, date_from: e.target.value }))} className={inputClass} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">ถึงวันที่ยกเลิก</label>
            <input type="date" value={filters.date_to} onChange={(e) => setFilters((p) => ({ ...p, date_to: e.target.value }))} className={inputClass} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600">ประเภทเอกสาร</label>
            <select value={filters.doc_type} onChange={(e) => setFilters((p) => ({ ...p, doc_type: e.target.value }))} className={`${inputClass} bg-white cursor-pointer`}>
              <option value="">-- ทั้งหมด --</option>
              <option value="ใบรับรถ">ใบรับรถ</option>
              <option value="ใบโอนย้าย">ใบโอนย้าย</option>
              <option value="ใบเรียกเก็บ">ใบเรียกเก็บ</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button onClick={() => window.print()} className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2"><FaPrint className="w-3 h-3" />พิมพ์</button>
            <button className="px-5 py-2.5 rounded-xl text-sm font-bold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-all flex items-center gap-2"><FaFileExcel className="w-3 h-3" />Excel</button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-700">ประวัติการยกเลิก</h3>
          <span className="text-xs text-gray-400">{filteredLogs.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">วันที่ยกเลิก</th>
                <th className="px-4 py-3 font-bold">ผู้ยกเลิก</th>
                <th className="px-4 py-3 font-bold">ประเภท</th>
                <th className="px-4 py-3 font-bold">เลขที่เอกสาร</th>
                <th className="px-4 py-3 font-bold">วันที่เอกสาร</th>
                <th className="px-4 py-3 font-bold">เหตุผล</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLogs.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">ไม่พบข้อมูลการยกเลิก</td></tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-900">{log.cancel_date}</td>
                    <td className="px-4 py-3 text-gray-600">{log.cancelled_by}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        log.doc_type === 'ใบรับรถ' ? 'bg-blue-100 text-blue-700' :
                        log.doc_type === 'ใบโอนย้าย' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>{log.doc_type}</span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{log.doc_ref_no}</td>
                    <td className="px-4 py-3 text-gray-600">{log.doc_date}</td>
                    <td className="px-4 py-3 text-gray-600">{log.reason}</td>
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
