import { FaTrash, FaPencil } from 'react-icons/fa6';
import type { ReceiveVehicleItem } from '../types';

type Props = {
  vehicleList: ReceiveVehicleItem[];
  editingVehicleId: number | null;
  onEditVehicle: (vehicle: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
};

const VehicleListTable = ({ vehicleList, editingVehicleId, onEditVehicle, onDeleteVehicle }: Props) => {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm mt-6">
      <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
        <h5 className="text-sm font-bold text-gray-700">สรุปรายการรถยนต์ ({vehicleList.length} รายการ)</h5>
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
            <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-400 text-xs italic">ยังไม่มีข้อมูลรถยนต์</td></tr>
          ) : (
            vehicleList.map((v, idx) => (
              <tr key={v.id} className={`hover:bg-blue-50/50 transition-colors ${editingVehicleId === v.id ? 'bg-yellow-50' : ''}`}>
                <td className="px-3 py-2 text-center text-xs text-gray-500 font-bold">{idx + 1}</td>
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
                    <button onClick={() => onEditVehicle(v)} className="p-1 rounded text-blue-600 hover:bg-blue-100"><FaPencil size={12} /></button>
                    <button onClick={() => onDeleteVehicle(v.id)} className="p-1 rounded text-red-600 hover:bg-red-100"><FaTrash size={12} /></button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
        </table>
      </div>
    </div>
  );
};

export default VehicleListTable;
