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
      <div className="border-l-4 border-accent-400 bg-accent-50/40 px-5 py-4">
        <h5 className="text-base font-bold text-gray-700 uppercase tracking-wide">รายการรถในใบรับชุดนื้</h5>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
        <thead className="bg-gray-50 text-gray-500 text-[13px] uppercase tracking-wider border-b border-gray-100">
          <tr>
            <th className="px-4 py-4 font-bold w-12 text-center">ลำดับ</th>
            <th className="px-4 py-4 font-bold">เลขอ้างอิง (ตัวถัง/เครื่อง)</th>
            <th className="px-4 py-4 font-bold">ทะเบียน / กุญแจ</th>
            <th className="px-4 py-4 font-bold">ข้อมูลรถ (ยี่ห้อ/รุ่น/สี)</th>
            <th className="px-4 py-4 font-bold text-center">สภาพ</th>
            <th className="px-4 py-4 font-bold text-right">ไมล์ / ราคาขาย</th>
            <th className="px-4 py-4 font-bold text-right">เครื่องมือ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-[15px]">
          {vehicleList.length === 0 ? (
            <tr><td colSpan={8} className="px-4 py-16 text-center text-gray-400 font-medium">ยังไม่มีรายการเลขถัง — กรุณาเพิ่มรายการด้านบน</td></tr>
          ) : (
            vehicleList.map((v, idx) => (
              <tr key={v.id} className={`hover:bg-accent-50/40 transition-all group ${editingVehicleId === v.id ? 'bg-accent-50/60' : ''}`}>
                <td className="px-4 py-5 text-gray-400 text-sm text-center font-bold">{idx + 1}</td>
                <td className="px-4 py-5">
                  <div className="font-mono text-[15px] font-bold text-gray-800 leading-tight uppercase">{v.chassis_no}</div>
                  <div className="font-mono text-xs text-gray-500 mt-1">{v.engine_no}</div>
                </td>
                <td className="px-4 py-5">
                  <div className="text-[15px] font-bold text-gray-700">{v.license_plate || '-'}</div>
                  <div className="text-[13px] text-gray-500 mt-1 font-medium">กุญแจ: {v.key_no || '-'}</div>
                </td>
                <td className="px-4 py-5">
                  <div className="text-[15px] font-bold text-gray-800">{v.brand}</div>
                  <div className="text-sm text-gray-600 mt-1 font-medium">
                    {v.model} {v.sub_model ? `(${v.sub_model})` : ''}
                    <span className="ml-2 text-gray-400 font-medium uppercase text-xs">[{v.color}]</span>
                  </div>
                </td>
                <td className="px-4 py-5 text-center">
                  <div className={`inline-block px-3 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider ${v.vehicle_condition === 'new' ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
                    {v.vehicle_condition === 'new' ? 'ใหม่ (New)' : 'เก่า (Used)'}
                  </div>
                  {v.vehicle_condition === 'used' && v.inbound_grade && (
                    <div className="mt-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 py-0.5 rounded border border-indigo-100">เกรด {v.inbound_grade}</div>
                  )}
                </td>
                <td className="px-4 py-5 text-right">
                  <div className="text-base font-black text-gray-900">
                    {((v.sell_price_vat ?? 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </div>
                  <div className="text-xs font-bold text-gray-500 mt-1">
                    ไมล์: {(v.mileage ?? 0) > 0 ? (v.mileage ?? 0).toLocaleString() : '-'} กม.
                  </div>
                </td>
                <td className="px-4 py-5 text-right">
                  <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => onEditVehicle(v)} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white text-accent-600 hover:bg-accent-500 hover:text-white border border-gray-200 shadow-sm transition-all"><FaPencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => onDeleteVehicle(v.id)} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white text-rose-600 hover:bg-rose-500 hover:text-white border border-gray-200 shadow-sm transition-all"><FaTrash className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
          {vehicleList.length > 0 && (
            <tfoot className="bg-gray-50 text-sm font-bold border-t border-gray-100">
              <tr>
                <td colSpan={5} className="px-4 py-5 text-right text-gray-500 uppercase tracking-widest">ยอดรวมทั่งหมด {vehicleList.length} คัน</td>
                <td className="px-4 py-5 text-right text-gray-900 text-lg font-black">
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
