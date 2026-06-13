import { useState, useEffect } from 'react';
import { FaTrash, FaPencil, FaAngleLeft, FaAngleRight } from 'react-icons/fa6';
import type { ReceiveVehicleItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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
  if (cond === 'รถใหม่') return 'bg-primary-50 text-primary-600 border border-primary-100';
  if (cond === 'รถมือสอง') return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
  return 'bg-gray-50 text-gray-400 border border-gray-200';
};

const getStatusClass = (status: string | undefined) => {
  if (status === 'พร้อมขาย') return 'bg-primary-50 text-primary-600 border-primary-100';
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
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white mt-6 flex flex-col shadow-sm">
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
        <SectionTitle as="h5" className="text-sm font-semibold text-slate-800 uppercase tracking-wider">สรุปรายการรถ ({vehicleList.length} รายการ)</SectionTitle>
        {totalPages > 1 && (
          <BodyText as="span" className="text-sm font-semibold text-gray-500 bg-white px-2 py-0.5 rounded-full border border-gray-200">
            หน้า {currentPage} จาก {totalPages}
          </BodyText>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr className="text-xs font-semibold uppercase tracking-wider divide-x divide-slate-200">
              <th className="px-3 py-2.5 w-12 text-center">ลำดับ</th>
              <th className="px-3 py-2.5">ยี่ห้อ</th>
              <th className="px-3 py-2.5">รุ่น / รุ่นย่อย</th>
              <th className="px-3 py-2.5">เลขที่ใบกำกับภาษี</th>
              <th className="px-3 py-2.5">วันที่ใบกำกับ</th>
              <th className="px-3 py-2.5 text-center">CC</th>
              <th className="px-3 py-2.5 text-center">ปีผลิต</th>
              <th className="px-3 py-2.5">เลขตัวถัง</th>
              <th className="px-3 py-2.5">เลขเครื่อง</th>
              <th className="px-3 py-2.5 text-center">สีรถ</th>
              <th className="px-3 py-2.5 text-center">สถานที่เก็บ</th>
              <th className="px-3 py-2.5 text-center">เลขไมล์</th>
              <th className="px-3 py-2.5 text-center">สภาพรถ</th>
              <th className="px-3 py-2.5 text-center">สถานะ</th>
              <th className="px-3 py-2.5 text-center">อายุสต็อก</th>
              <th className="px-3 py-2.5 text-center">เกรด (In)</th>
              <th className="px-3 py-2.5 text-center">เกรด (Out)</th>
              <th className="px-3 py-2.5 text-right">ราคาขาย</th>
              {!isReadOnly && <th className="px-3 py-2.5 text-center w-16">จัดการ</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {vehicleList.length === 0 ? (
              <tr><td colSpan={19} className="px-4 py-16 text-center text-slate-400 text-xs font-semibold italic uppercase tracking-widest">ยังไม่มีข้อมูลรถในรายการ</td></tr>
            ) : (
              currentItems.map((v, idx) => (
                <tr key={v.id} className={`hover:bg-slate-50/50 transition-colors divide-x divide-slate-200 ${editingVehicleId === v.id ? 'bg-amber-50/50' : ''}`}>
                  <td className="px-3 py-2 text-center text-xs text-slate-400 font-semibold">{startIndex + idx + 1}</td>
                  <td className="px-3 py-2">
                    <BodyText as="span" className="font-semibold text-slate-900 text-xs">{v.brand}</BodyText>
                  </td>
                  <td className="px-3 py-2">
                    <BodyText as="span" className="text-[11px] font-semibold text-slate-600 leading-tight">{v.model_desc} {v.sub_model}</BodyText>
                  </td>
                  <td className="px-3 py-2">
                    <BodyText as="span" className="px-2 py-1 bg-slate-50 text-slate-600 rounded-md text-[11px] font-semibold border border-slate-200">
                      {v.tax_invoice_no || v.invoice_no || 'ระบุเลขที่...'}
                    </BodyText>
                  </td>
                  <td className="px-3 py-2">
                    <BodyText as="span" className="text-[11px] font-semibold text-slate-500 italic">
                      {(() => {
                        const dateStr = v.tax_invoice_date || v.invoice_date;
                        if (!dateStr) return 'วว/ดด/ปปปป';
                        const onlyDate = typeof dateStr === 'string' ? (dateStr.split('T')[0] || '') : '';
                        const parts = onlyDate.split('-');
                        if (parts.length === 3) {
                          const y = Number.parseInt(parts[0] || '0', 10);
                          const m = Number.parseInt(parts[1] || '0', 10);
                          const d = Number.parseInt(parts[2] || '0', 10);
                          return `${d}/${m}/${y + 543}`;
                        }
                        try { return new Date(dateStr).toLocaleDateString('th-TH'); } catch { return String(dateStr); }
                      })()}
                    </BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <BodyText as="span" className="font-semibold text-slate-600 text-[11px]">{v.engine_size ? `${v.engine_size}` : '-'}</BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <BodyText as="span" className="text-[11px] font-semibold text-indigo-600">{v.manufacture_year || '-'}</BodyText>
                  </td>
                  <td className="px-3 py-2">
                    <BodyText as="span" className="font-semibold text-blue-600 text-[11px] tracking-tight">{v.chassis_no}</BodyText>
                  </td>
                  <td className="px-3 py-2">
                    <BodyText as="span" className="text-[11px] font-semibold text-slate-500">{v.engine_no}</BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <BodyText as="span" className="text-slate-600 text-[11px] font-semibold">{v.color}</BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <BodyText as="span" className="px-2 py-0.5 bg-slate-100 text-[11px] font-semibold text-slate-600 rounded-md border border-slate-200">{v.location || '-'}</BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <BodyText as="span" className="text-[11px] font-semibold text-slate-500 tabular-nums">{v.mileage?.toLocaleString() || 0} กม.</BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <BodyText as="span" className={`px-2 py-1 rounded-md text-[10px] font-semibold uppercase tracking-widest ${getConditionClass(v.condition, defaultCondition)}`}>
                      {v.condition || defaultCondition}
                    </BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <BodyText as="span" className={`px-2 py-1 rounded-full text-[10px] font-semibold border uppercase tracking-widest ${getStatusClass(v.stock_status)}`}>
                      {v.stock_status || 'พร้อมขาย'}
                    </BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <BodyText as="span" className="text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md">{v.aging_days || 0} วัน</BodyText>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <div className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200 text-[11px] font-semibold justify-center min-w-[50px]">
                      <BodyText as="span" className="text-slate-600">{v.receive_condition || '-'}</BodyText>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <div className="flex items-center gap-1 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200 text-[11px] font-semibold justify-center min-w-[50px]">
                      <BodyText as="span" className="text-indigo-600">{v.current_status || '-'}</BodyText>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-primary-600 text-xs tabular-nums tracking-tight">
                    {((v.sale_price_vat ?? 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  {!isReadOnly && (
                    <td className="px-3 py-2 text-center">
                      <div className="flex justify-center gap-1.5">
                        <button onClick={() => onEditVehicle(v)} className="w-6 h-6 flex items-center justify-center rounded-md text-indigo-500 hover:text-indigo-700 hover:bg-indigo-100 transition-all " title="แก้ไข"><FaPencil size={11} /></button>
                        <button onClick={() => onDeleteVehicle(v.id)} className="w-6 h-6 flex items-center justify-center rounded-md text-rose-500 hover:text-rose-700 hover:bg-rose-100 transition-all " title="ลบ"><FaTrash size={11} /></button>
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
                          ? 'bg-primary-500 text-white shadow-lg shadow-primary-200'
                          : 'bg-white border border-gray-300 text-gray-600 hover:border-primary-400 hover:text-primary-600'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
                if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                  return <BodyText as="span" key={pageNum} className="text-gray-400">...</BodyText>;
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
