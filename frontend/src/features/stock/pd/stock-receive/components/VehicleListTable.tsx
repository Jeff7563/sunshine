import { useState, useEffect } from 'react';
import { FaTrash, FaPencil, FaAngleLeft, FaAngleRight } from 'react-icons/fa6';
import type { ReceiveVehicleItem } from '../types';

type Props = {
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  onEditVehicle: (vehicle: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
  isReadOnly?: boolean;
  defaultCondition?: string;
};

const getConditionClass = (condition: string | undefined, defaultCondition: string) => {
  const cond = condition || defaultCondition;
  if (cond === 'รถใหม่') return 'bg-orange-50 text-orange-600 border border-orange-100';
  if (cond === 'รถมือสอง') return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
  return 'bg-gray-50 text-gray-400 border border-gray-200';
};

const getStatusClass = (status: string | undefined) => {
  if (status === 'พร้อมขาย') return 'bg-emerald-50 text-emerald-600 border-emerald-100';
  if (status === 'จองแล้ว') return 'bg-amber-50 text-amber-600 border-amber-100';
  return 'bg-gray-50 text-gray-500 border-gray-100';
};

const VehicleListTable = ({ vehicleList = [], editingVehicleId, onEditVehicle, onDeleteVehicle, isReadOnly = false, defaultCondition = 'รถใหม่' }: Props) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Reset to page 1 if list length significantly changes or becomes shorter than current range
  useEffect(() => {
    const totalPages = Math.ceil(vehicleList.length / itemsPerPage);
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [vehicleList.length, currentPage]);

  const totalPages = Math.ceil(vehicleList.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = vehicleList.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => setCurrentPage(p => Math.max(1, p - 1));
  const handleNextPage = () => setCurrentPage(p => Math.min(totalPages, p + 1));

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white mt-6 flex flex-col">
      <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
        <h5 className="text-base font-semibold text-gray-700">สรุปรายการรถ ({vehicleList.length} รายการ)</h5>
        {totalPages > 1 && (
          <span className="text-sm font-semibold text-gray-500 bg-white px-2 py-0.5 rounded-full border border-gray-200">
            หน้า {currentPage} จาก {totalPages}
          </span>
        )}
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 text-gray-700 border-b border-gray-100">
            <tr className="text-base font-semibold">
              <th className="px-3 py-4 w-12 text-center">ลำดับ</th>
              <th className="px-3 py-4">ยี่ห้อ</th>
              <th className="px-3 py-4">รุ่น / รุ่นย่อย</th>
              <th className="px-3 py-4">เลขที่ใบกำกับภาษี</th>
              <th className="px-3 py-4">วันที่ใบกำกับ</th>
              <th className="px-3 py-4 text-center">CC</th>
              <th className="px-3 py-4 text-center">ปีผลิต</th>
              <th className="px-3 py-4">เลขตัวถัง</th>
              <th className="px-3 py-4">เลขเครื่อง</th>
              <th className="px-3 py-4 text-center">สีรถ</th>
              <th className="px-3 py-4 text-center">สถานที่เก็บ</th>
              <th className="px-3 py-4 text-center">เลขไมล์</th>
              <th className="px-3 py-4 text-center">สภาพรถ</th>
              <th className="px-3 py-4 text-center">สถานะ</th>
              <th className="px-3 py-4 text-center">อายุสต็อก</th>
              <th className="px-3 py-4 text-center">เกรด (In)</th>
              <th className="px-3 py-4 text-center">เกรด (Out)</th>
              <th className="px-3 py-4 text-right">ราคาขาย</th>
              {!isReadOnly && <th className="px-3 py-4 text-center w-16">จัดการ</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {vehicleList.length === 0 ? (
              <tr><td colSpan={19} className="px-4 py-20 text-center text-gray-400 text-sm font-semibold italic uppercase tracking-widest">ยังไม่มีข้อมูลรถในรายการ</td></tr>
            ) : (
              currentItems.map((v, idx) => (
                <tr key={v.id} className={`hover:bg-gray-50/50 transition-colors ${editingVehicleId === v.id ? 'bg-amber-50/50' : ''}`}>
                  <td className="px-3 py-4 text-center text-sm text-gray-400 font-semibold">{startIndex + idx + 1}</td>
                  <td className="px-3 py-4">
                    <span className="font-semibold text-gray-900 text-sm">{v.brand}</span>
                  </td>
                  <td className="px-3 py-4">
                    <span className="text-sm font-semibold text-gray-500 leading-tight">{v.model_desc} {v.sub_model}</span>
                  </td>
                  <td className="px-3 py-4">
                    <span className="px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-sm font-bold border border-gray-100">
                      {v.tax_invoice_no || v.invoice_no || 'ระบุเลขที่...'}
                    </span>
                  </td>
                  <td className="px-3 py-4">
                    <span className="text-sm font-semibold text-gray-400 italic">
                      {(() => {
                        const dateStr = v.tax_invoice_date || v.invoice_date;
                        if (!dateStr) return 'วว/ดด/ปปปป';
                        
                        // If it's already formatted as ISO date string (YYYY-MM-DD)
                        const onlyDate = typeof dateStr === 'string' ? (dateStr.split('T')[0] || '') : '';
                        const parts = onlyDate.split('-');
                        if (parts.length === 3) {
                          const y = Number.parseInt(parts[0] || '0', 10);
                          const m = Number.parseInt(parts[1] || '0', 10);
                          const d = Number.parseInt(parts[2] || '0', 10);
                          return `${d}/${m}/${y + 543}`;
                        }
                        
                        // Otherwise, fallback safely to default format
                        try {
                          return new Date(dateStr).toLocaleDateString('th-TH');
                        } catch {
                          return String(dateStr);
                        }
                      })()}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <span className="font-semibold text-gray-500 text-sm">{v.engine_size ? `${v.engine_size}` : '-'}</span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <span className="text-sm font-semibold text-indigo-500">{v.manufacture_year || '-'}</span>
                  </td>
                  <td className="px-3 py-4">
                    <span className="font-semibold text-blue-600 text-sm tracking-tight">{v.chassis_no}</span>
                  </td>
                  <td className="px-3 py-4">
                    <span className="text-sm font-semibold text-gray-400">{v.engine_no}</span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <span className="text-gray-600 text-sm font-semibold">{v.color}</span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <span className="px-2 py-0.5 bg-gray-100 text-sm font-semibold text-gray-600 rounded-lg">{v.location || '-'}</span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <span className="text-sm font-semibold text-gray-400 tabular-nums">{v.mileage?.toLocaleString() || 0} กม.</span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <span className={`px-4 py-1.5 rounded text-sm font-semibold uppercase tracking-widest ${getConditionClass(v.condition, defaultCondition)}`}>
                      {v.condition || defaultCondition}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <span className={`px-3 py-1.5 rounded-full text-sm font-semibold border uppercase tracking-widest ${getStatusClass(v.stock_status)}`}>
                      {v.stock_status || 'พร้อมขาย'}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <span className="text-sm font-semibold text-rose-500 bg-rose-50 px-2 rounded-lg">{v.aging_days || 0} วัน</span>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-xl border border-gray-100 text-sm font-semibold justify-center min-w-[60px]">
                      <span className="text-gray-600">{v.receive_condition || '-'}</span>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-center">
                    <div className="flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded-xl border border-indigo-100 text-sm font-semibold justify-center min-w-[60px]">
                      <span className="text-indigo-600">{v.current_status || '-'}</span>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-right font-semibold text-emerald-600 text-sm tabular-nums tracking-tight">
                    {((v.sale_price_vat ?? 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  {!isReadOnly && (
                    <td className="px-3 py-4 text-center">
                      <div className="flex justify-center gap-1.5">
                        <button onClick={() => onEditVehicle(v)} className="w-8 h-8 flex items-center justify-center rounded-xl text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all " title="แก้ไข"><FaPencil size={12} /></button>
                        <button onClick={() => onDeleteVehicle(v.id)} className="w-8 h-8 flex items-center justify-center rounded-xl text-rose-300 hover:text-rose-500 hover:bg-rose-50 transition-all " title="ลบ"><FaTrash size={12} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-500 font-semibold">
            แสดง {startIndex + 1} ถึง {Math.min(startIndex + itemsPerPage, vehicleList.length)} จากทั้งหมด {vehicleList.length} รายการ
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <FaAngleLeft size={14} />
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                // Show only current, first, last and 1 near current
                if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)) {
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-sm font-semibold transition-all ${
                        currentPage === pageNum
                          ? 'bg-orange-500 text-white shadow-lg shadow-orange-200'
                          : 'bg-white border border-gray-300 text-gray-600 hover:border-orange-400 hover:text-orange-600'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
                if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                  return <span key={pageNum} className="text-gray-400">...</span>;
                }
                return null;
              })}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <FaAngleRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleListTable;
