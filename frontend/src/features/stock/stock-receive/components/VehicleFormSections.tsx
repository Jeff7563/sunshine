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
  onOpenStorageModal,
  onAddVehicle,
  onCancelEditVehicle,
}: Props) => {
  return (
    <div className="space-y-5">
      <h4 className="text-base font-bold text-gray-700 flex items-center gap-2">
        <FaPlus className="w-4 h-4 text-accent-500" />
        {editingVehicleId ? 'แก้ไขรายการรถ' : 'เพิ่มรายการเลขถัง'}
      </h4>

      {/* 1. รายละเอียดรถ */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-blue-400 bg-blue-50/40 px-5 py-3 flex items-center justify-between">
          <h5 className="text-sm font-bold text-gray-700">รายละเอียดรถแบบรุ่น</h5>
          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg bg-blue-100/50 text-blue-700">Specifications</span>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">ยี่ห้อ <span className="text-red-500">*</span></label>
              <div className="flex">
                <input type="text" value={vehicleForm.brand} onChange={(e) => setVehicleForm((p) => ({ ...p, brand: e.target.value }))}
                  className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น HONDA" />
                <button type="button" onClick={onOpenBrandModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">รุ่น <span className="text-red-500">*</span></label>
              <div className="flex">
                <input type="text" value={vehicleForm.model} onChange={(e) => setVehicleForm((p) => ({ ...p, model: e.target.value }))}
                  className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น Wave 110i" />
                <button type="button" onClick={onOpenModelModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">รุ่นย่อย</label>
              <input type="text" value={vehicleForm.sub_model} onChange={(e) => setVehicleForm((p) => ({ ...p, sub_model: e.target.value }))}
                className={inputClass} placeholder="Sub-model" />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">สี <span className="text-red-500">*</span></label>
              <div className="flex">
                <input type="text" value={vehicleForm.color} onChange={(e) => setVehicleForm((p) => ({ ...p, color: e.target.value }))}
                  className={`${inputClass} rounded-r-none border-r-0`} placeholder="สี" />
                <button type="button" onClick={onOpenColorModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">แบบ (TH)</label>
              <input type="text" value={vehicleForm.type_code} onChange={(e) => setVehicleForm((p) => ({ ...p, type_code: e.target.value }))}
                className={inputClass} placeholder="เช่น A.T." />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">ขนาด (cc)</label>
              <input type="number" value={vehicleForm.cc || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, cc: Number(e.target.value) }))}
                className={inputClass} placeholder="110" />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">ปีที่ผลิต</label>
              <select value={vehicleForm.year || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, year: Number(e.target.value) }))}
                className={`${inputClass} bg-white px-2`}>
                <option value="">-- เลือกปี --</option>
                {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-indigo-700 mb-1.5 block">เกรดรับเข้า</label>
              <select value={vehicleForm.inbound_grade} onChange={(e) => setVehicleForm((p) => ({ ...p, inbound_grade: e.target.value }))}
                className={`${inputClass} bg-indigo-50/30 border-indigo-200`}>
                <option value="">-- ไม่ระบุ --</option>
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-rose-600 mb-1.5 block">เกรดส่งออก</label>
              <select value={vehicleForm.outbound_grade} onChange={(e) => setVehicleForm((p) => ({ ...p, outbound_grade: e.target.value }))}
                className={`${inputClass} bg-rose-50/30 border-rose-200`}>
                <option value="">-- ไม่ระบุ --</option>
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ข้อมูลตัวถัง / ระบุตัวตน */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-accent-400 bg-accent-50/40 px-5 py-3 flex items-center justify-between">
          <h5 className="text-sm font-bold text-gray-700">ข้อมูลอ้างอิงและจดทะเบียน</h5>
          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg bg-accent-100/50 text-accent-700">Identification</span>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">เลขตัวถัง <span className="text-red-500">*</span></label>
              <input type="text" value={vehicleForm.chassis_no} onChange={(e) => setVehicleForm((p) => ({ ...p, chassis_no: e.target.value }))}
                className={`${inputClass} font-mono`} placeholder="Chassis No." />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">เลขเครื่อง <span className="text-red-500">*</span></label>
              <input type="text" value={vehicleForm.engine_no} onChange={(e) => setVehicleForm((p) => ({ ...p, engine_no: e.target.value }))}
                className={`${inputClass} font-mono`} placeholder="Engine No." />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">ทะเบียนรถ</label>
              <input type="text" value={vehicleForm.license_plate} onChange={(e) => setVehicleForm((p) => ({ ...p, license_plate: e.target.value }))}
                className={inputClass} placeholder="เช่น กทม 1234" />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">สิ้นสุดภาษีประจำปี</label>
              <input type="date" value={vehicleForm.tax_expire_date || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, tax_expire_date: e.target.value }))}
                className={inputClass} />
            </div>
            <div className="space-y-1">
              <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">เลขไมล์ (กม.)</label>
              <input type="number" value={vehicleForm.mileage || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, mileage: Number(e.target.value) }))}
                className={inputClass} placeholder="0" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. การรับและการเงิน */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-emerald-400 bg-emerald-50/40 px-5 py-3 flex items-center justify-between">
          <h5 className="text-sm font-bold text-gray-700">การขนส่งและการเงิน</h5>
          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg bg-emerald-100/50 text-emerald-700">Logistics & Finance</span>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <label className="text-[13px] font-bold text-gray-600 mb-1.5 block">สถานที่เก็บล่าสุด</label>
            <div className="flex">
              <input type="text" value={vehicleForm.storage_location} onChange={(e) => setVehicleForm((p) => ({ ...p, storage_location: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น W01" />
              <button type="button" onClick={onOpenStorageModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-indigo-600 uppercase tracking-tight">ราคาขายหน้าร้าน+VAT</label>
            <input type="number" value={vehicleForm.sell_price_vat || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, sell_price_vat: Number(e.target.value) }))}
              className={`${inputClass} border-indigo-200 bg-indigo-50/30 text-indigo-900`} placeholder="0.00" />
          </div>
          <div className="space-y-1">
            <label className="text-[13px] font-bold text-gray-600 mb-1.5 block opacity-0 hidden lg:block">Aging</label>
            <div className="flex items-center justify-between bg-blue-50 text-blue-700 lg:px-4 h-[46px] rounded-xl border border-blue-100 text-sm font-bold min-w-[140px] shadow-sm px-4 mt-1 lg:mt-0">
              <span className="text-blue-500 mr-auto font-bold uppercase tracking-tighter">วันที่อยู่ในสต๊อก:</span>
              <div className="flex items-baseline gap-1 ml-4">
                <span className="text-xl font-black italic">{vehicleForm.aging_days ?? 0}</span>
                <span className="text-xs font-bold text-blue-400">วัน</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-dashed border-gray-300 p-5 flex flex-col items-start gap-4">
        <div className="w-full">
          <label className="text-[13px] font-bold text-gray-500 block mb-2">หมายเหตุรายคัน (Remark)</label>
          <textarea rows={3} value={vehicleForm.remark} onChange={(e) => setVehicleForm((p) => ({ ...p, remark: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-200 focus:ring-4 focus:ring-accent-500/10 text-sm placeholder:text-gray-400 rounded-xl py-3 px-4 transition-all" placeholder="ระบุรายละเอียดหรือหมายเหตุเพิ่มเติมสำหรับรถคันนี้..." />
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full pt-2">
          <div className="flex gap-4 text-[13px] font-medium text-gray-600 bg-gray-50 px-5 py-3 rounded-xl border border-gray-100 shadow-sm">
            <div><span className="text-gray-400 font-bold">ผู้บันทึก:</span> {vehicleForm.created_by || '-'}</div>
            <div className="border-l border-gray-200 pl-4"><span className="text-gray-400 font-bold">วันที่บันทึก:</span> {vehicleForm.created_date || '-'}</div>
          </div>
          <div className="flex gap-3 shrink-0">
            {editingVehicleId && (
              <button type="button" onClick={onCancelEditVehicle}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
                ยกเลิก
              </button>
            )}
            <button type="button" onClick={onAddVehicle}
              className="bg-accent-500 hover:bg-accent-600 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-2">
              <FaPlus className="w-3 h-3" />
              {editingVehicleId ? 'ยืนยันการแก้ไข' : 'เพิ่มลงในตาราง'}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default VehicleFormSections;
