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
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      <div className="border-l-4 border-accent-400 bg-accent-50/40 px-5 py-3">
        <h5 className="text-sm font-bold text-gray-700">รายการเลขถังที่บันทึกแล้ว</h5>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
        <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
          <tr>
            <th className="px-3 py-3 font-bold w-8">#</th>
            <th className="px-3 py-3 font-bold">เลขตัวถัง</th>
            <th className="px-3 py-3 font-bold">เลขเครื่อง</th>
            <th className="px-3 py-3 font-bold">กุญแจ</th>
            <th className="px-3 py-3 font-bold">ยี่ห้อ</th>
            <th className="px-3 py-3 font-bold">รุ่น</th>
            <th className="px-3 py-3 font-bold">สี</th>
            <th className="px-3 py-3 font-bold text-center">cc</th>
            <th className="px-3 py-3 font-bold text-center">ปี</th>
            <th className="px-3 py-3 font-bold">ภาพรถ</th>
            <th className="px-3 py-3 font-bold text-right">ไมล์</th>
            <th className="px-3 py-3 font-bold text-right">ราคาขาย+VAT</th>
            <th className="px-3 py-3 font-bold text-right">เครื่องมือ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-sm">
          {vehicleList.length === 0 ? (
            <tr><td colSpan={13} className="px-4 py-8 text-center text-gray-400">ยังไม่มีรายการเลขถัง — กรุณาเพิ่มรายการด้านบน</td></tr>
          ) : (
            vehicleList.map((v, idx) => (
              <tr key={v.id} className={`hover:bg-accent-50/30 transition-all group ${editingVehicleId === v.id ? 'bg-accent-50/60' : ''}`}>
                <td className="px-3 py-3 text-gray-400 text-xs">{idx + 1}</td>
                <td className="px-3 py-3 font-mono text-xs text-gray-900 font-medium">{v.chassis_no}</td>
                <td className="px-3 py-3 font-mono text-xs text-gray-600">{v.engine_no}</td>
                <td className="px-3 py-3 text-xs text-gray-600">{v.key_no}</td>
                <td className="px-3 py-3 text-gray-600">{v.brand}</td>
                <td className="px-3 py-3 text-gray-600">{v.model}</td>
                <td className="px-3 py-3 text-gray-600">{v.color}</td>
                <td className="px-3 py-3 text-center text-gray-600">{v.cc}</td>
                <td className="px-3 py-3 text-center text-gray-600">{v.year}</td>
                <td className="px-3 py-3 text-gray-600">{v.vehicle_condition === 'new' ? 'ใหม่' : 'เก่า'}</td>
                <td className="px-3 py-3 text-right text-gray-600">{(v.mileage ?? 0) > 0 ? (v.mileage ?? 0).toLocaleString() : '-'}</td>
                <td className="px-3 py-3 text-right text-gray-600">{((v.sell_price_vat ?? 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => onEditVehicle(v)} className="w-7 h-7 rounded-lg flex items-center justify-center bg-accent-50 text-accent-600 hover:bg-accent-100"><FaPencil className="w-2.5 h-2.5" /></button>
                    <button onClick={() => onDeleteVehicle(v.id)} className="w-7 h-7 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"><FaTrash className="w-2.5 h-2.5" /></button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
          {vehicleList.length > 0 && (
            <tfoot className="bg-gray-50 text-sm font-bold">
              <tr>
                <td colSpan={11} className="px-4 py-3 text-right text-gray-600">รวมทั้งหมด {vehicleList.length} คัน</td>
                <td className="px-4 py-3 text-right text-gray-900">
                  {vehicleList.reduce((sum, v) => sum + v.sell_price_vat, 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default VehicleListTable;
