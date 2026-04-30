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
    const base = "px-3 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-widest shadow-sm border whitespace-nowrap";
    switch (status) {
      case 'A': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-100`}>Open JOB / Pending</span>;
      case 'B': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-100`}>Completed / Dispatched</span>;
      case 'S': return <span className={`${base} bg-indigo-50 text-indigo-600 border-indigo-100`}>Special Service</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
                <th className="px-8 py-5 w-16 text-center">No.</th>
                <th className="px-6 py-5">JOB Reference</th>
                <th className="px-6 py-5">Vehicle Details</th>
                <th className="px-6 py-5">Assigned Technician</th>
                <th className="px-6 py-5 text-right">Landed Cost (Total)</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-8 py-5 w-32 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 uppercase tracking-tight">
              {paginatedItems.length === 0 ? (
                <tr><td colSpan={7} className="px-8 py-20 text-center text-gray-300 font-semibold italic">ไม่พบประวัติการทำรายการในระบบ</td></tr>
              ) : (
                paginatedItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-accent-50/20 transition-all group">
                    <td className="px-8 py-5 text-center text-[10px] font-semibold text-gray-300 group-hover:text-accent-500">{(currentPage - 1) * pageSize + idx + 1}</td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-800 text-[14px] tracking-tight group-hover:text-accent-600 transition-colors uppercase">{item.job_no}</span>
                        <div className="flex items-center gap-1.5 mt-1 opacity-40">
                          <TbCalendar className="w-3 h-3 text-gray-500" />
                          <span className="text-[10px] font-semibold text-gray-500 tracking-[0.15em]">{item.record_date}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-700 text-xs tracking-tight">{item.chassis_no}</span>
                        <span className="text-[10px] font-medium text-gray-400 mt-1 uppercase tracking-wider">{item.brand} {item.model_desc} • {item.license_plate || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-gray-100 border border-white flex items-center justify-center text-[11px] font-semibold text-gray-500 shadow-sm shadow-black/5 group-hover:bg-accent-500 group-hover:text-white transition-all">
                          {item.mechanic_id?.charAt(0) || 'M'}
                        </div>
                        <span className="text-xs font-semibold text-gray-600 tracking-tight">{item.mechanic_id || 'Not Assigned'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <span className="font-semibold text-gray-800 tabular-nums text-sm bg-gray-50 group-hover:bg-white px-3 py-1 rounded-lg border border-transparent group-hover:border-gray-200 transition-all">
                        {(item.repair_items || []).reduce((s: number, i: any) => s + (i.quantity * i.unit_cost * (1 + (item.vat_rate / 100))), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      {getStatusBadge(item.current_status)}
                    </td>
                    <td className="px-8 py-5 text-center">
                      <div className="flex items-center justify-center gap-3 whitespace-nowrap">
                        <button onClick={() => onEdit(item)} className="p-2.5 bg-white border border-gray-100 text-accent-500 hover:bg-accent-500 hover:text-white rounded-xl transition-all active:scale-90 shadow-sm" title="Edit Detailed Job">
                          <TbEdit size={18} />
                        </button>
                        <button onClick={() => onCancelRequest(item.id)} className="p-2.5 bg-white border border-gray-100 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all active:scale-90 shadow-sm" title="Cancel/Void Request">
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
      </div>

      <div className="px-2">
        <Pagination currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />
      </div>
    </div>
  );
};

export default RepairMainTable;
