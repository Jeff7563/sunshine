import { FaBan, FaCheck, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbAlertCircle, TbPencil, TbBan } from 'react-icons/tb';
import { Pagination } from '../../components';
import { formatDate } from '../../utils/formatDate';

interface RepairMainTableProps {
  title: string;
  subtitle?: string;
  icon: any;
  headerActions?: React.ReactNode;
  paginatedItems: any[];
  onEdit: (item: any) => void;

  onCancelRequest: (id: number, reason: string) => void;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const RepairMainTable = ({
  title,
  subtitle,
  icon: Icon,
  headerActions,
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
      case 'pending':
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 shadow-sm uppercase tracking-wider"><TbAlertCircle className="w-3.5 h-3.5" /> รอดำเนินการ</span>;
      case 'cancelled':
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-100 shadow-sm uppercase tracking-wider"><FaBan className="w-3 h-3" /> ยกเลิกแล้ว</span>;
      case 'completed':
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm uppercase tracking-wider"><FaCheck className="w-3 h-3" /> เสร็จสิ้น</span>;
      default:
        return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-50 text-green-600 border border-green-100 shadow-sm uppercase tracking-wider"><FaCheck className="w-3 h-3" /> ปกติ</span>;
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden transition-all hover:shadow-md">
      {/* 🧾 Standard V4 Header Bar */}
      <div className="bg-gray-950 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500 rounded-full blur-[100px] opacity-10 -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover:opacity-20 transition-opacity" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 bg-gray-900 border border-gray-800 text-orange-500 rounded-2xl shadow-sm group-hover:scale-105 transition-transform">
            <Icon size={28} />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white tracking-tight leading-tight">{title}</h3>
            {subtitle && (
              <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-widest opacity-80 leading-none">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-6 relative z-10">
          {headerActions}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50/80 border-b border-gray-100">
            <tr className="bg-gray-50/80 text-sm font-bold text-gray-900 border-b border-gray-100 tracking-wider uppercase">
              <th className="px-6 py-5 w-48 text-left">เลขที่ JOB</th>
              <th className="px-6 py-5 w-40 text-center">สถานะ</th>
              <th className="px-6 py-5 w-52">เลขตัวถัง</th>
              <th className="px-6 py-5 w-36">ทะเบียน</th>
              <th className="px-6 py-5 w-52">ยี่ห้อ / รุ่น</th>
              <th className="px-6 py-5 w-32 text-center">แบบ</th>
              <th className="px-6 py-5 w-32 text-center">สีรถ</th>
              <th className="px-6 py-5 w-36 text-center">วันที่บันทึก</th>
              <th className="px-6 py-5 w-40 text-right">ยอดสุทธิ</th>
              <th className="px-6 py-5 w-32 text-center">เครื่องมือ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginatedItems.map(item => {
              const total = (item.repair_items || []).reduce((s: number, l: any) => s + (l.quantity * (l.unit_cost || 0)), 0) * (1 + (item.vat_rate / 100));
              const isInactive = item.current_status === 'cancelled';

              return (
                <tr key={item.id} className={`hover:bg-gray-50 transition-all group ${isInactive ? 'opacity-60 bg-red-50/10 grayscale-[0.2]' : ''}`}>
                  <td className="px-6 py-6">
                    <div className="font-semibold text-orange-600 text-base tracking-tight">{item.job_no}</div>
                    <div className="text-xs font-bold text-gray-400 mt-1 uppercase">โดย: {item.created_by || 'system'}</div>
                  </td>
                  <td className="px-6 py-6 text-center">
                    {getStatusBadge(item.current_status)}
                  </td>
                  <td className="px-6 py-6">
                    <div className="font-semibold text-gray-950 text-base font-mono tracking-wider">{item.chassis_no}</div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="text-base text-gray-950 font-semibold uppercase">{item.license_plate || '-'}</div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="font-semibold text-gray-950 text-base truncate max-w-[200px]">{item.model_desc || item.model_name}</div>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <div className="text-base font-semibold text-gray-950 uppercase">{item.sub_model || '-'}</div>
                  </td>
                  <td className="px-6 py-6 text-center">
                    <div className="text-base font-semibold text-gray-950 uppercase">{item.color || '-'}</div>
                  </td>
                  <td className="px-6 py-6 text-center text-gray-800 font-semibold text-base tabular-nums">
                    {formatDate(item.record_date)}
                  </td>
                  <td className="px-6 py-6 text-right font-semibold text-gray-950 text-lg">
                    {total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex justify-center gap-3">
                      {!isInactive ? (
                        <>
                          <button
                            onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                            className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white border border-gray-100 shadow-sm hover:bg-blue-50 hover:border-blue-100 transition-all active:scale-90 group/btn"
                            title="แก้ไขข้อมูล"
                          >
                            <TbPencil className="w-5 h-5 text-blue-600 group-hover/btn:scale-110 transition-transform" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); onCancelRequest(item.id, ''); }}
                            className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white border border-gray-100 shadow-sm hover:bg-red-600 hover:border-red-600 transition-all active:scale-90 group/btn shadow-red-50"
                            title="ยกเลิกรายการ"
                          >
                            <TbBan className="w-5 h-5 text-red-600 group-hover/btn:text-white group-hover/btn:scale-110 transition-all" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                          className="w-10 h-10 rounded-2xl flex items-center justify-center bg-slate-600 text-white shadow-lg shadow-slate-200 hover:bg-slate-700 hover:scale-105 transition-all active:scale-90 group/btn"
                          title="ดูข้อมูล"
                        >
                          <FaMagnifyingGlass className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        </button>
                      )}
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
