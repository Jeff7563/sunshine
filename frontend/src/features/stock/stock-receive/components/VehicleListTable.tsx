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
            <th className="px-3 py-3 font-bold w-8 text-center">#</th>
            <th className="px-3 py-3 font-bold">เลขตัวถัง / เลขเครื่อง</th>
            <th className="px-3 py-3 font-bold">ทะเบียน / กุญแจ</th>
            <th className="px-3 py-3 font-bold">ยี่ห้อ / รุ่น / รุ่นย่อย</th>
            <th className="px-3 py-3 font-bold">สี</th>
            <th className="px-3 py-3 font-bold text-center">สภาพ / เกรด</th>
            <th className="px-3 py-3 font-bold text-right">ไมล์ / ราคาขาย</th>
            <th className="px-4 py-3 font-bold text-right">เครื่องมือ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-sm">
          {vehicleList.length === 0 ? (
            <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400">ยังไม่มีรายการเลขถัง — กรุณาเพิ่มรายการด้านบน</td></tr>
          ) : (
            vehicleList.map((v, idx) => (
              <tr key={v.id} className={`hover:bg-accent-50/30 transition-all group ${editingVehicleId === v.id ? 'bg-accent-50/60' : ''}`}>
                <td className="px-3 py-4 text-gray-400 text-xs text-center">{idx + 1}</td>
                <td className="px-3 py-4">
                  <div className="font-mono text-[11px] font-bold text-gray-900">{v.chassis_no}</div>
                  <div className="font-mono text-[10px] text-gray-400">{v.engine_no}</div>
                </td>
                <td className="px-3 py-4">
                  <div className="text-xs font-bold text-gray-700">{v.license_plate || '-'}</div>
                  <div className="text-[10px] text-gray-400">กุญแจ: {v.key_no || '-'}</div>
                </td>
                <td className="px-3 py-4">
                  <div className="text-xs font-bold text-gray-900">{v.brand}</div>
                  <div className="text-[11px] text-gray-500">
                    {v.model} {v.sub_model ? `(${v.sub_model})` : ''}
                    {v.type_code && <span className="ml-1 text-[10px] text-gray-400">[{v.type_code}]</span>}
                  </div>
                </td>
                <td className="px-3 py-4 text-xs text-gray-600">{v.color}</td>
                <td className="px-3 py-4 text-center">
                  <div className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${v.vehicle_condition === 'new' ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'}`}>
                    {v.vehicle_condition === 'new' ? 'ใหม่' : 'มือสอง'}
                  </div>
                  {v.vehicle_condition === 'used' && v.inbound_grade && (
                    <div className="mt-0.5 text-[10px] font-bold text-indigo-600">เกรด {v.inbound_grade}</div>
                  )}
                </td>
                <td className="px-3 py-4 text-right">
                  <div className="text-xs font-bold text-gray-900">
                    {((v.sell_price_vat ?? 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    ไมล์: {(v.mileage ?? 0) > 0 ? (v.mileage ?? 0).toLocaleString() : '-'}
                  </div>
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => onEditVehicle(v)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent-50 text-accent-600 hover:bg-accent-100 border border-accent-100"><FaPencil className="w-3 h-3" /></button>
                    <button onClick={() => onDeleteVehicle(v.id)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 border border-red-100"><FaTrash className="w-3 h-3" /></button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
          {vehicleList.length > 0 && (
            <tfoot className="bg-gray-50 text-sm font-bold border-t">
              <tr>
                <td colSpan={6} className="px-4 py-3 text-right text-gray-600">รวมทั้งหมด {vehicleList.length} คัน</td>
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
