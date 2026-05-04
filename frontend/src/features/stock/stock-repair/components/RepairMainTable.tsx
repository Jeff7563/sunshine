import { TbEdit, TbTrash, TbCalendar, TbPlus } from 'react-icons/tb';
import { Pagination } from '../../components';

interface RepairMainTableProps {
  paginatedItems: any[];
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  onCancelRequest: (id: number) => void;
  onNew: () => void;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const RepairMainTable = ({
  paginatedItems,
  onEdit,
  onCancelRequest,
  onNew,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: RepairMainTableProps) => {
  const totalNet = paginatedItems.reduce((s, item) => s + (item.repair_items || []).reduce((ls: number, li: any) => ls + (li.quantity * li.unit_cost), 0), 0);
  const totalTax = paginatedItems.reduce((s, item) => s + (item.repair_items || []).reduce((ls: number, li: any) => ls + (li.quantity * li.unit_cost * (item.vat_rate / 100)), 0), 0);
  const totalGrand = totalNet + totalTax;

  const getStatusBadge = (status: string) => {
    const base = "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm border whitespace-nowrap";
    switch (status) {
      case 'A': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>◷ Open JOB / Pending</span>;
      case 'B': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>✓ Completed / Dispatched</span>;
      case 'S': return <span className={`${base} bg-indigo-50 text-indigo-600 border-indigo-200`}>Special Service</span>;
      case 'C': return <span className={`${base} bg-red-50 text-red-500 border-red-200`}>✕ Cancelled</span>;
      default: return null;
    }
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
              <th className="px-8 py-5 text-center">ลำดับ</th>
              <th className="px-6 py-5">เลขที่ JOB</th>
              <th className="px-6 py-5">วันที่</th>
              <th className="px-6 py-5">เลขตัวถัง</th>
              <th className="px-6 py-5">รถ / ทะเบียน</th>
              <th className="px-6 py-5">ผู้รับผิดชอบ</th>
              <th className="px-6 py-5 text-right">Net Amount</th>
              <th className="px-6 py-5 text-right">VAT (7%)</th>
              <th className="px-6 py-5 text-right">Grand Total</th>
              <th className="px-6 py-5 text-center">สถานะ</th>
              <th className="px-6 py-5 text-right">เครื่องมือ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={11} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">
                  ไม่พบประวัติการทำรายการในระบบ
                </td>
              </tr>
            ) : (
              paginatedItems.map((item, idx) => (
                <tr key={item.id} className="hover:bg-orange-50/30 transition-all group border-b border-gray-50 last:border-0 cursor-pointer">
                  <td className="px-8 py-6 text-center text-sm font-semibold text-gray-400">{(currentPage - 1) * pageSize + idx + 1}</td>
                  <td className="px-6 py-6" onClick={() => onEdit(item)}>
                    <span className="text-base font-semibold text-orange-600 tracking-tight group-hover:text-orange-700 transition-colors uppercase">{item.job_no}</span>
                  </td>
                  <td className="px-6 py-6">
                    <span className="text-base font-semibold text-gray-700">{item.record_date}</span>
                  </td>
                  <td className="px-6 py-6" onClick={() => onEdit(item)}>
                    <span className="text-base font-semibold text-gray-800 tracking-tight">{item.chassis_no}</span>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex flex-col">
                      <span className="text-base font-semibold text-gray-800 tracking-tight">{item.brand} {item.model_desc}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.license_plate || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-gray-100 border border-white flex items-center justify-center text-[11px] font-bold text-gray-500 shadow-sm transition-all group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-600">
                        {item.mechanic_id?.charAt(0) || 'M'}
                      </div>
                      <span className="text-base font-semibold text-gray-800 tracking-tight">{item.mechanic_id || 'Not Assigned'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <span className="text-base font-semibold text-gray-700 tabular-nums">
                      {(item.repair_items || []).reduce((ls: number, li: any) => ls + (li.quantity * li.unit_cost), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <span className="text-base font-semibold text-gray-500 tabular-nums">
                      {(item.repair_items || []).reduce((ls: number, li: any) => ls + (li.quantity * li.unit_cost * (item.vat_rate / 100)), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <span className="text-base font-semibold text-gray-950 tabular-nums">
                      {(item.repair_items || []).reduce((s: number, i: any) => s + (i.quantity * i.unit_cost * (1 + (item.vat_rate / 100))), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="px-6 py-6 text-center">
                    {getStatusBadge(item.current_status)}
                  </td>
                  <td className="px-6 py-6 text-right">
                    <div className="flex justify-end items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={() => onEdit(item)} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100 text-blue-600 hover:border-blue-200 hover:bg-blue-50 shadow-sm transition-all" title="Edit Detailed Job">
                        <TbEdit size={18} />
                      </button>
                      <button onClick={() => onCancelRequest(item.id)} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100 text-red-500 hover:border-red-200 hover:bg-red-50 shadow-sm transition-all" title="Cancel/Void Request">
                        <TbTrash size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-gray-50/80 px-10 py-8 flex flex-col md:flex-row md:items-center justify-between border-t border-gray-100 gap-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={onNew} 
            className="px-10 py-4 bg-orange-500 text-white rounded-2xl text-[15px] font-black flex items-center gap-3 active:bg-orange-600"
          >
            <TbPlus size={22} /> เพิ่มรายการ (Add Job)
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-10">
          <div className="flex flex-col items-end gap-1.5">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] leading-none">Net Amount</span>
            <div className="px-6 py-3 bg-white rounded-xl border border-gray-200 text-right tabular-nums text-sm font-bold text-gray-500 shadow-inner min-w-[160px]">
              {totalNet.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.2em] leading-none">VAT (7%)</span>
            <div className="px-6 py-3 bg-orange-50/50 rounded-xl border border-orange-100 text-right tabular-nums text-sm font-bold text-orange-600 shadow-inner min-w-[160px]">
              {totalTax.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="text-[10px] font-bold text-gray-950 uppercase tracking-[0.2em] leading-none">Grand Total</span>
            <div className="px-8 py-4 bg-white rounded-2xl border-4 border-orange-500 text-right tabular-nums text-[22px] font-black text-gray-950 shadow-xl shadow-orange-100 min-w-[220px]">
              {totalGrand.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        pageSizeOptions={[10, 20, 50]}
      />
    </>
  );
};

export default RepairMainTable;
