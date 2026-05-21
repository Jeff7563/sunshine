<<<<<<< HEAD:frontend/src/features/stock/stock-repair/components/RepairMainTable.tsx
import { FaTrash, FaBan, FaCheck } from 'react-icons/fa6';
import { TbFileDescription, TbAlertCircle } from 'react-icons/tb';
import { Pagination } from '../../components';
import Swal from 'sweetalert2';
=======
import { FaBan, FaCheck, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbAlertCircle, TbPencil, TbBan } from 'react-icons/tb';
import { Pagination } from '../../../components';
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/components/RepairMainTable.tsx

interface RepairMainTableProps {
  paginatedItems: any[];
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  onCancelRequest: (id: number, reason: string) => void;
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
  onCancelRequest,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange
}: RepairMainTableProps) => {
  const handleCancelClick = (item: any) => {
    Swal.fire({
      title: 'ระบุเหตุผลการยกเลิก',
      input: 'text',
      inputPlaceholder: 'กรอกเหตุผลที่ต้องการยกเลิก...',
      showCancelButton: true,
      confirmButtonText: 'ยืนยันส่งคำขอ',
      cancelButtonText: 'ปิด',
      confirmButtonColor: '#f59e0b',
      inputValidator: (value) => {
        if (!value) return 'กรุณาระบุเหตุผลการยกเลิก';
        return null;
      }
    }).then((result) => {
      if (result.isConfirmed && typeof result.value === 'string') {
        onCancelRequest(item.id, result.value);
        Swal.fire({
          title: 'ส่งคำขอแล้ว',
          text: 'ส่งคำขอยกเลิกรายการเรียบร้อยแล้ว รอการอนุมัติ',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false
        });
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'W':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100"><TbAlertCircle className="w-3 h-3" /> รออนุมัติยกเลิก</span>;
      case 'C':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-100"><FaBan className="w-2.5 h-2.5" /> ยกเลิกแล้ว</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-600 border border-green-100"><FaCheck className="w-2.5 h-2.5" /> ปกติ</span>;
    }
  };

  return (
<<<<<<< HEAD:frontend/src/features/stock/stock-repair/components/RepairMainTable.tsx
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
=======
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

>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/components/RepairMainTable.tsx
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50/80 border-b border-gray-100">
            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <th className="px-6 py-5">เลขที่ JOB / สถานะ / ผู้จัดการ</th>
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
              const isInactive = item.current_status === 'W' || item.current_status === 'C';

              return (
                <tr key={item.id} className={`hover:bg-gray-50 transition-all group ${isInactive ? 'opacity-60 bg-gray-50/30' : ''}`}>
                  <td className="px-6 py-5">
                    <div className="font-black text-gray-800">{item.job_no}</div>
                    <div className="flex flex-wrap gap-1 mt-1.5 items-center">
                      {getStatusBadge(item.current_status)}
                      <span className="text-[9px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200" title={`บันทึกเมื่อ: ${item.created_date}`}>
                        โดย: {item.created_by || 'system'}
                      </span>
                    </div>
                    {item.cancel_reason && (
                      <div className="mt-2 p-1.5 bg-amber-50/50 border-l-2 border-amber-300 text-[10px] text-amber-700 italic flex flex-col gap-0.5">
                        <span className="font-bold">เหตุผล: {item.cancel_reason}</span>
                        <span className="text-[9px] text-amber-500">โดย: {item.cancelled_by}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-5">
                    <div className="font-bold text-gray-700">{item.chassis_no}</div>
                    <div className="text-[10px] text-accent-500 font-black uppercase">{item.license_plate}</div>
                  </td>
<<<<<<< HEAD:frontend/src/features/stock/stock-repair/components/RepairMainTable.tsx
                  <td className="px-6 py-5">
                    <div className="font-bold text-gray-600 truncate max-w-[150px]">{item.model}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{item.sub_model} | {item.color}</div>
                  </td>
                  <td className="px-6 py-5 text-center text-gray-400 font-medium">{item.record_date}</td>
                  <td className="px-6 py-5 text-right font-black text-gray-900 border-r border-gray-50/50 tabular-nums">
=======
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
                  <td className="px-6 py-6 text-center text-gray-950 font-semibold text-base tabular-nums">
                    {item.record_date}
                  </td>
                  <td className="px-6 py-6 text-right font-semibold text-gray-950 tabular-nums text-lg">
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/components/RepairMainTable.tsx
                    {total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      {!isInactive && (
                        <>
<<<<<<< HEAD:frontend/src/features/stock/stock-repair/components/RepairMainTable.tsx
                          <button onClick={() => onEdit(item)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="แก้ไข">
                            <TbFileDescription className="w-5 h-5" />
                          </button>
                          <button onClick={() => handleCancelClick(item)} className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors" title="ขอยกเลิก">
                            <FaTrash className="w-5 h-5" />
                          </button>
                        </>
                      )}
                      {item.current_status === 'W' && (
                        <div className="text-[10px] font-bold text-amber-500 bg-amber-50 px-2 py-1 rounded-md border border-amber-100">รออนุมัติ...</div>
=======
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
>>>>>>> 44f17c4e4a49ce39adba1ae11a3165b483a92c4b:frontend/src/features/stock/st/stock-repair/components/RepairMainTable.tsx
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
