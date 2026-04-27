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
    switch (status) {
      case 'A': return <span className="px-2.5 py-1 bg-amber-50 text-amber-600 border border-amber-100 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm">กำลังเปิด JOB / รอยืนยัน</span>;
      case 'B': return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm">ส่งมอบรถ / ซ่อมเสร็จ</span>;
      case 'S': return <span className="px-2.5 py-1 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm">งานซ่อมพิเศษ</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                <th className="px-6 py-4 w-12 text-center">#</th>
                <th className="px-6 py-4">ข้อมูล JOB & วันที่</th>
                <th className="px-6 py-4">ข้อมูลรถ (Vehicle)</th>
                <th className="px-6 py-4">ช่างเทคนิค</th>
                <th className="px-6 py-4 text-right">จำนวนต้นทุน</th>
                <th className="px-6 py-4">สถานะ</th>
                <th className="px-6 py-4 w-28 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-400 font-medium italic">
                    -- ยังไม่มีประวัติงานซ่อมในระบบ --
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-blue-50/20 transition-colors group">
                    <td className="px-6 py-4 text-center text-xs font-bold text-gray-300">{(currentPage - 1) * pageSize + idx + 1}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-black text-gray-800 text-sm group-hover:text-blue-600 transition-colors">{item.job_no}</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <TbCalendar className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-[10px] font-bold text-gray-400 tracking-wider uppercase">{item.record_date}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-700 text-xs">{item.chassis_no}</span>
                        <span className="text-[10px] font-medium text-gray-400 mt-0.5 uppercase tracking-tight">{item.brand} {item.model} / {item.license_plate}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gray-100 border border-white flex items-center justify-center text-[10px] font-bold text-gray-500 shadow-sm">
                          {item.mechanic_id?.charAt(0) || 'M'}
                        </div>
                        <span className="text-xs font-bold text-gray-600">{item.mechanic_id || '-'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-black text-gray-700 tabular-nums">
                        {(item.repair_items || []).reduce((s: number, i: any) => s + (i.quantity * i.unit_cost * (1 + (item.vat_rate / 100))), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(item.current_status)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => onEdit(item)}
                          className="p-2 bg-white border border-gray-100 text-blue-500 hover:bg-blue-500 hover:text-white rounded-xl transition-all active:scale-90 shadow-sm"
                          title="แก้ไข JOB"
                        >
                          <TbEdit size={18} />
                        </button>
                        <button 
                          onClick={() => onCancelRequest(item.id)}
                          className="p-2 bg-white border border-gray-100 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl transition-all active:scale-90 shadow-sm"
                          title="ยกเลิก/ลบ"
                        >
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

      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
};

export default RepairMainTable;
