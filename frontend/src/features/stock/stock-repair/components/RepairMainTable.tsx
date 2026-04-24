import { FaTrash } from 'react-icons/fa6';
import { TbFileDescription } from 'react-icons/tb';
import { Pagination } from '../../components';

interface RepairMainTableProps {
  paginatedItems: any[];
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const RepairMainTable = ({
  paginatedItems,
  onEdit,
  onDelete,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: RepairMainTableProps) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50/80 border-b border-gray-100">
            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <th className="px-6 py-5">เลขที่ JOB</th>
              <th className="px-6 py-5">เลขตัวถัง / ทะเบียน</th>
              <th className="px-6 py-5">รุ่น / แบบ / สี</th>
              <th className="px-6 py-5 text-center">วันที่</th>
              <th className="px-6 py-5 text-right">สุทธิ</th>
              <th className="px-6 py-5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginatedItems.map(item => {
              const total = (item.repair_items || []).reduce((s: number, l: any) => s + (l.quantity * (l.unit_cost || 0)), 0) * (1 + (item.vat_rate / 100));
              
              return (
                <tr key={item.id} className="hover:bg-gray-50 transition-all group">
                  <td className="px-6 py-5 font-black text-gray-800">{item.job_no}</td>
                  <td className="px-6 py-5">
                    <div className="font-bold text-gray-700">{item.chassis_no}</div>
                    <div className="text-[10px] text-accent-500 font-black uppercase">{item.license_plate}</div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="font-bold text-gray-600 truncate max-w-[150px]">{item.model}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{item.sub_model} | {item.color}</div>
                  </td>
                  <td className="px-6 py-5 text-center text-gray-400 font-medium">{item.record_date}</td>
                  <td className="px-6 py-5 text-right font-black text-gray-900 border-r border-gray-50/50 tabular-nums">
                    {total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={() => onEdit(item)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                        <TbFileDescription className="w-5 h-5" />
                      </button>
                      <button onClick={() => onDelete(item.id)} className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
                        <FaTrash className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-4 bg-gray-50/30 border-t border-gray-100">
        <Pagination 
          currentPage={currentPage} 
          totalItems={totalItems} 
          pageSize={pageSize} 
          onPageChange={onPageChange} 
          onPageSizeChange={onPageSizeChange} 
        />
      </div>
    </div>
  );
};

export default RepairMainTable;
