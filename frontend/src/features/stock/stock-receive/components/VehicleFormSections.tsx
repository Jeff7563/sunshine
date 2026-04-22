import type { Dispatch, SetStateAction } from 'react';
import { FaPlus, FaMagnifyingGlass } from 'react-icons/fa6';
import type { ReceiveVehicleFormData } from '../types';

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: currentYear - 1970 + 6 }, (_, i) => 1970 + i).reverse();

type Props = {
  vehicleForm: ReceiveVehicleFormData;
  setVehicleForm: Dispatch<SetStateAction<ReceiveVehicleFormData>>;
  editingVehicleId: number | null;
  inputClass: string;
  productTypes: string[];
  onOpenBrandModal: () => void;
  onOpenModelModal: () => void;
  onOpenColorModal: () => void;
  onOpenReceiverModal: () => void;
  onOpenStorageModal: () => void;
  onAddVehicle: () => void;
  onCancelEditVehicle: () => void;
};

const VehicleFormSections = ({
  vehicleForm,
  setVehicleForm,
  editingVehicleId,
  inputClass,
  productTypes,
  onOpenBrandModal,
  onOpenModelModal,
  onOpenColorModal,
  onOpenReceiverModal,
  onOpenStorageModal,
  onAddVehicle,
  onCancelEditVehicle,
}: Props) => {
  return (
    <div className="space-y-5">
      <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
        <FaPlus className="w-3 h-3 text-accent-500" />
        {editingVehicleId ? 'แก้ไขรายการ' : 'เพิ่มรายการเลขถัง'}
      </h4>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-accent-400 bg-accent-50/40 px-5 py-3">
          <h5 className="text-sm font-bold text-gray-700">ข้อมูลตัวถัง</h5>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">เลขตัวถัง <span className="text-red-500">*</span></label>
            <input type="text" value={vehicleForm.chassis_no} onChange={(e) => setVehicleForm((p) => ({ ...p, chassis_no: e.target.value }))}
              className={inputClass} placeholder="Chassis No." />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">เลขเครื่อง <span className="text-red-500">*</span></label>
            <input type="text" value={vehicleForm.engine_no} onChange={(e) => setVehicleForm((p) => ({ ...p, engine_no: e.target.value }))}
              className={inputClass} placeholder="Engine No." />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">เลขกุญแจ</label>
            <input type="text" value={vehicleForm.key_no} onChange={(e) => setVehicleForm((p) => ({ ...p, key_no: e.target.value }))}
              className={inputClass} placeholder="Key No." />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">เลขที่อ้างอิง</label>
            <input type="text" value={vehicleForm.reference_no} onChange={(e) => setVehicleForm((p) => ({ ...p, reference_no: e.target.value }))}
              className={inputClass} placeholder="Reference No." />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-blue-400 bg-blue-50/40 px-5 py-3">
          <h5 className="text-sm font-bold text-gray-700">รายละเอียดรถ</h5>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">ยี่ห้อ</label>
            <div className="flex">
              <input type="text" value={vehicleForm.brand} onChange={(e) => setVehicleForm((p) => ({ ...p, brand: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น HONDA" />
              <button type="button" onClick={onOpenBrandModal}
                className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                <FaMagnifyingGlass className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">รุ่น</label>
            <div className="flex">
              <input type="text" value={vehicleForm.model} onChange={(e) => setVehicleForm((p) => ({ ...p, model: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น Wave 110i" />
              <button type="button" onClick={onOpenModelModal}
                className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                <FaMagnifyingGlass className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">แบบ</label>
            <input type="text" value={vehicleForm.variant} onChange={(e) => setVehicleForm((p) => ({ ...p, variant: e.target.value }))}
              className={inputClass} placeholder="Variant" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">สี</label>
            <div className="flex">
              <input type="text" value={vehicleForm.color} onChange={(e) => setVehicleForm((p) => ({ ...p, color: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น แดง" />
              <button type="button" onClick={onOpenColorModal}
                className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                <FaMagnifyingGlass className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">ขนาด (cc)</label>
            <input type="number" value={vehicleForm.cc || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, cc: Number(e.target.value) }))}
              className={inputClass} placeholder="110" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">ปีที่ผลิต</label>
            <select value={vehicleForm.year || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, year: Number(e.target.value) }))}
              className={`${inputClass} bg-white cursor-pointer`}>
              <option value="">-- เลือกปี --</option>
              {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">ประเภทสินค้า</label>
            <select value={vehicleForm.product_type} onChange={(e) => setVehicleForm((p) => ({ ...p, product_type: e.target.value }))}
              className={`${inputClass} bg-white cursor-pointer`}>
              {productTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">สถานะภาพรถ</label>
            <select value={vehicleForm.vehicle_condition} onChange={(e) => setVehicleForm((p) => ({ ...p, vehicle_condition: e.target.value as 'new' | 'used' }))}
              className={`${inputClass} bg-white cursor-pointer`}>
              <option value="new">ใหม่</option>
              <option value="used">เก่า</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-emerald-400 bg-emerald-50/40 px-5 py-3">
          <h5 className="text-sm font-bold text-gray-700">การรับ-จัดเก็บ</h5>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">รหัสผู้รับรถ</label>
            <div className="flex">
              <input type="text" value={vehicleForm.receiver_code} onChange={(e) => setVehicleForm((p) => ({ ...p, receiver_code: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น TL105" />
              <button type="button" onClick={onOpenReceiverModal}
                className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                <FaMagnifyingGlass className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">สถานที่รับรถ</label>
            <input type="text" value={vehicleForm.receive_location} onChange={(e) => setVehicleForm((p) => ({ ...p, receive_location: e.target.value }))}
              className={inputClass} placeholder="เช่น 01" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">วันที่รับรถล่าสุด</label>
            <input type="date" value={vehicleForm.last_receive_date} onChange={(e) => setVehicleForm((p) => ({ ...p, last_receive_date: e.target.value }))}
              className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">สถานที่เก็บรถ</label>
            <div className="flex">
              <input type="text" value={vehicleForm.storage_location} onChange={(e) => setVehicleForm((p) => ({ ...p, storage_location: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น W01" />
              <button type="button" onClick={onOpenStorageModal}
                className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                <FaMagnifyingGlass className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">เลขที่แจ้งย้าย</label>
            <input type="text" value={vehicleForm.transfer_notice_no} onChange={(e) => setVehicleForm((p) => ({ ...p, transfer_notice_no: e.target.value }))}
              className={inputClass} placeholder="เลขที่แจ้งย้าย" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">วันที่แจ้งย้าย</label>
            <input type="date" value={vehicleForm.transfer_notice_date} onChange={(e) => setVehicleForm((p) => ({ ...p, transfer_notice_date: e.target.value }))}
              className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">เลขไมล์ (กม.)</label>
            <input type="number" value={vehicleForm.mileage || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, mileage: Number(e.target.value) }))}
              className={inputClass} placeholder="0" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">ราคาขายหน้าร้าน+VAT</label>
            <input type="number" value={vehicleForm.sell_price_vat || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, sell_price_vat: Number(e.target.value) }))}
              className={inputClass} placeholder="0.00" />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-gray-400 bg-gray-50/40 px-5 py-3">
          <h5 className="text-sm font-bold text-gray-700">หมายเหตุและการบันทึก</h5>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-4">
          <div className="space-y-1 lg:col-span-3">
            <label className="text-xs font-semibold text-gray-500">หมายเหตุ</label>
            <input type="text" value={vehicleForm.note} onChange={(e) => setVehicleForm((p) => ({ ...p, note: e.target.value }))}
              className={inputClass} placeholder="หมายเหตุ" />
          </div>
          <div className="flex items-end justify-end gap-2">
            <button onClick={onAddVehicle}
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
              <FaPlus className="w-3 h-3" />{editingVehicleId ? 'อัพเดท' : 'เพิ่มรายการ'}
            </button>
            {editingVehicleId && (
              <button onClick={onCancelEditVehicle}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-200 transition-all">
                ยกเลิกแก้ไข
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleFormSections;
