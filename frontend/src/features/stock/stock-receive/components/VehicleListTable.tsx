import { useState, useEffect } from 'react';
import { FaTrash, FaPencil, FaAngleLeft, FaAngleRight } from 'react-icons/fa6';
import type { ReceiveVehicleItem } from '../types';

type Props = {
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  onEditVehicle: (vehicle: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
};

const VehicleListTable = ({ vehicleList, editingVehicleId, onEditVehicle, onDeleteVehicle }: Props) => {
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
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm mt-6 flex flex-col">
      <div className="bg-gray-100 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
        <h5 className="text-sm font-bold text-gray-700">สรุปรายการรถ ({vehicleList.length} รายการ)</h5>
        {totalPages > 1 && (
          <span className="text-[11px] font-medium text-gray-500 bg-white px-2 py-0.5 rounded-full border border-gray-200">
            หน้า {currentPage} จาก {totalPages}
          </span>
        )}
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
            <tr>
              <th className="px-3 py-2 font-bold w-12 text-center text-xs">ลำดับ</th>
              <th className="px-3 py-2 font-bold text-xs">เลขตัวถัง</th>
              <th className="px-3 py-2 font-bold text-xs">เลขเครื่อง</th>
              <th className="px-3 py-2 font-bold text-xs">ยี่ห้อ</th>
              <th className="px-3 py-2 font-bold text-xs">รุ่นรถ</th>
              <th className="px-3 py-2 font-bold text-xs">สี</th>
              <th className="px-3 py-2 font-bold text-xs text-center">เกรด</th>
              <th className="px-3 py-2 font-bold text-xs text-center">แหล่งที่มา</th>
              <th className="px-3 py-2 font-bold text-xs">ทะเบียน</th>
              <th className="px-3 py-2 font-bold text-right text-xs">ราคาขาย/VAT</th>
              <th className="px-3 py-2 font-bold text-center text-xs w-16">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {vehicleList.length === 0 ? (
              <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-400 text-xs italic">ยังไม่มีข้อมูลรถยต์</td></tr>
            ) : (
              currentItems.map((v, idx) => (
                <tr key={v.id} className={`hover:bg-blue-50/50 transition-colors ${editingVehicleId === v.id ? 'bg-yellow-50' : ''}`}>
                  <td className="px-3 py-2 text-center text-xs text-gray-500 font-bold">{startIndex + idx + 1}</td>
                  <td className="px-3 py-2 font-medium text-blue-700">{v.chassis_no}</td>
                  <td className="px-3 py-2 text-gray-700">{v.engine_no}</td>
                  <td className="px-3 py-2 text-gray-700">{v.brand}</td>
                  <td className="px-3 py-2 text-gray-700">{v.model}</td>
                  <td className="px-3 py-2 text-gray-700">{v.color}</td>
                  <td className="px-3 py-2 text-center">
                    <div className="flex flex-col text-[10px] leading-tight">
                      <span className="text-gray-500">IN: <span className="font-bold text-gray-700">{v.inbound_grade || '-'}</span></span>
                      <span className="text-gray-500">OUT: <span className="font-bold text-accent-600">{v.outbound_grade || '-'}</span></span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${v.source_from === 'ประมูล' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 'bg-gray-50 text-gray-600 border border-gray-100'}`}>
                      {v.source_from || '-'}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-gray-700">{v.license_plate}</td>
                  <td className="px-3 py-2 text-right font-bold text-green-700">
                    {((v.sell_price_vat ?? 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <div className="flex justify-center gap-1">
                      <button onClick={() => onEditVehicle(v)} className="p-1 rounded text-blue-600 hover:bg-blue-100" title="แก้ไข"><FaPencil size={12} /></button>
                      <button onClick={() => onDeleteVehicle(v.id)} className="p-1 rounded text-red-600 hover:bg-red-100" title="ลบ"><FaTrash size={12} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between shadow-inner">
          <div className="text-[11px] text-gray-500 font-medium">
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
              {[...Array(totalPages)].map((_, i) => {
                const pageNum = i + 1;
                // Show only current, first, last and 1 near current
                if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)) {
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-100'
                          : 'bg-white border border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600'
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
