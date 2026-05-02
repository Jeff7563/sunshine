import { TbEdit, TbTrash, TbCalendar } from 'react-icons/tb';
import { Pagination } from '../../components';

interface RepairMainTableProps {
  paginatedItems: any[];
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  onCancelRequest: (id: number) => void;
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
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: RepairMainTableProps) => {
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
              <th className="px-8 py-4 text-center">No.</th>
              <th className="px-6 py-4">JOB Reference</th>
              <th className="px-6 py-4">Vehicle Details</th>
              <th className="px-6 py-4">Assigned Technician</th>
              <th className="px-6 py-4 text-right">Landed Cost (Total)</th>
              <th className="px-6 py-4 text-center">Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-10 py-24 text-center text-gray-300 font-bold italic opacity-60">
                  ไม่พบประวัติการทำรายการในระบบ
                </td>
              </tr>
            ) : (
              paginatedItems.map((item, idx) => (
                <tr key={item.id} className="hover:bg-orange-50/30 transition-all group border-b border-gray-50 last:border-0 cursor-pointer">
                  <td className="px-8 py-6 text-center text-[11px] font-bold text-gray-300">{(currentPage - 1) * pageSize + idx + 1}</td>
                  <td className="px-6 py-6" onClick={() => onEdit(item)}>
                    <div className="flex flex-col">
                      <span className="font-bold text-orange-600 font-mono tracking-tight text-[15px] group-hover:text-orange-700 transition-colors uppercase">{item.job_no}</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <TbCalendar className="w-3 h-3 text-gray-400" />
                        <span className="text-[10px] font-bold text-gray-400 tracking-widest">{item.record_date}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6" onClick={() => onEdit(item)}>
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-800 text-[14px] tracking-tight">{item.chassis_no}</span>
                      <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{item.brand} {item.model_desc} • {item.license_plate || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-gray-100 border border-white flex items-center justify-center text-[11px] font-bold text-gray-500 shadow-sm transition-all group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-600">
                        {item.mechanic_id?.charAt(0) || 'M'}
                      </div>
                      <span className="text-[14px] font-bold text-gray-800 tracking-tight">{item.mechanic_id || 'Not Assigned'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <span className="bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-[13px] font-bold border border-gray-200 shadow-sm tabular-nums">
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
