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

      {/* 1. รายละเอียดรถ */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-blue-400 bg-blue-50/40 px-5 py-3 flex items-center justify-between">
          <h5 className="text-sm font-bold text-gray-700">รายละเอียดรถแบบรุ่น</h5>
          <span className="text-[10px] font-bold text-blue-600 bg-blue-100/50 px-2 py-0.5 rounded uppercase tracking-widest">Specifications</span>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">ยี่ห้อ <span className="text-red-500">*</span></label>
            <div className="flex">
              <input type="text" value={vehicleForm.brand} onChange={(e) => setVehicleForm((p) => ({ ...p, brand: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น HONDA" />
              <button type="button" onClick={onOpenBrandModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">รุ่น <span className="text-red-500">*</span></label>
            <div className="flex">
              <input type="text" value={vehicleForm.model} onChange={(e) => setVehicleForm((p) => ({ ...p, model: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น Wave 110i" />
              <button type="button" onClick={onOpenModelModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">รุ่นย่อย</label>
            <input type="text" value={vehicleForm.sub_model} onChange={(e) => setVehicleForm((p) => ({ ...p, sub_model: e.target.value }))}
              className={inputClass} placeholder="Sub-model" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">สี <span className="text-red-500">*</span></label>
            <div className="flex">
              <input type="text" value={vehicleForm.color} onChange={(e) => setVehicleForm((p) => ({ ...p, color: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="สี" />
              <button type="button" onClick={onOpenColorModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">แบบ (TH)</label>
            <input type="text" value={vehicleForm.type_code} onChange={(e) => setVehicleForm((p) => ({ ...p, type_code: e.target.value }))}
              className={inputClass} placeholder="เช่น A.T." />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">แบบ (Variant)</label>
            <input type="text" value={vehicleForm.variant} onChange={(e) => setVehicleForm((p) => ({ ...p, variant: e.target.value }))}
              className={inputClass} placeholder="Variant" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">ขนาด (cc)</label>
            <input type="number" value={vehicleForm.cc || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, cc: Number(e.target.value) }))}
              className={inputClass} placeholder="110" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">ปีที่ผลิต</label>
            <select value={vehicleForm.year || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, year: Number(e.target.value) }))}
              className={`${inputClass} bg-white px-2`}>
              <option value="">-- เลือกปี --</option>
              {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">ประเภทสินค้า</label>
            <select value={vehicleForm.product_type} onChange={(e) => setVehicleForm((p) => ({ ...p, product_type: e.target.value }))}
              className={`${inputClass} bg-white px-2`}>
              {productTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">สถานะ</label>
            <select value={vehicleForm.source_from} onChange={(e) => setVehicleForm((p) => ({ ...p, source_from: e.target.value }))}
              className={`${inputClass} bg-white px-2`}>
              <option value="พร้อมขาย">พร้อมขาย</option>
              <option value="รับเทิร์น">รับเทิร์น</option>
              <option value="ประมูล">ประมูล</option>
              <option value="รับซื้อ">รับซื้อ</option>
              <option value="รถยึด">รถยึด</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">สถานะภาพรถ</label>
            <select value={vehicleForm.vehicle_condition} onChange={(e) => setVehicleForm((p) => ({ ...p, vehicle_condition: e.target.value as 'new' | 'used' }))}
              className={`${inputClass} bg-white px-2`}>
              <option value="new">ใหม่</option>
              <option value="used">มือสอง</option>
            </select>
          </div>
          {vehicleForm.vehicle_condition === 'used' && (
            <>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-indigo-500 uppercase tracking-tight">เกรดรับเข้า</label>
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
                <label className="text-[11px] font-bold text-rose-500 uppercase tracking-tight">เกรดส่งออก</label>
                <select value={vehicleForm.outbound_grade} onChange={(e) => setVehicleForm((p) => ({ ...p, outbound_grade: e.target.value }))}
                  className={`${inputClass} bg-rose-50/30 border-rose-200`}>
                  <option value="">-- ไม่ระบุ --</option>
                  <option value="A+">A+</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. ข้อมูลตัวถัง / ระบุตัวตน */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-accent-400 bg-accent-50/40 px-5 py-3 flex items-center justify-between">
          <h5 className="text-sm font-bold text-gray-700">ข้อมูลอ้างอิงและจดทะเบียน</h5>
          <span className="text-[10px] font-bold text-accent-600 bg-accent-100/50 px-2 py-0.5 rounded uppercase tracking-widest">Identification</span>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1 lg:col-span-2">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">เลขตัวถัง <span className="text-red-500">*</span></label>
            <input type="text" value={vehicleForm.chassis_no} onChange={(e) => setVehicleForm((p) => ({ ...p, chassis_no: e.target.value }))}
              className={`${inputClass} font-mono`} placeholder="Chassis No." />
          </div>
          <div className="space-y-1 lg:col-span-2">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">เลขเครื่อง <span className="text-red-500">*</span></label>
            <input type="text" value={vehicleForm.engine_no} onChange={(e) => setVehicleForm((p) => ({ ...p, engine_no: e.target.value }))}
              className={`${inputClass} font-mono`} placeholder="Engine No." />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">ทะเบียนรถ</label>
            <input type="text" value={vehicleForm.license_plate} onChange={(e) => setVehicleForm((p) => ({ ...p, license_plate: e.target.value }))}
              className={inputClass} placeholder="เช่น กทม 1234" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">สิ้นสุดภาษีประจำปี</label>
            <input type="date" value={vehicleForm.tax_expire_date || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, tax_expire_date: e.target.value }))}
              className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">เลขกุญแจ</label>
            <input type="text" value={vehicleForm.key_no} onChange={(e) => setVehicleForm((p) => ({ ...p, key_no: e.target.value }))}
              className={inputClass} placeholder="Key No." />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">เลขไมล์ (กม.)</label>
            <input type="number" value={vehicleForm.mileage || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, mileage: Number(e.target.value) }))}
              className={inputClass} placeholder="0" />
          </div>
          <div className="space-y-1 lg:col-span-4">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">เลขที่อ้างอิง</label>
            <input type="text" value={vehicleForm.reference_no} onChange={(e) => setVehicleForm((p) => ({ ...p, reference_no: e.target.value }))}
              className={inputClass} placeholder="Reference No." />
          </div>
        </div>
      </div>

      {/* 3. การรับและการเงิน */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-l-4 border-emerald-400 bg-emerald-50/40 px-5 py-3 flex items-center justify-between">
          <h5 className="text-sm font-bold text-gray-700">การขนส่งและการเงิน</h5>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100/50 px-2 py-0.5 rounded uppercase tracking-widest">Logistics & Finance</span>
        </div>
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">วันที่รับรถล่าสุด</label>
            <div className="flex gap-2">
              <input type="date" value={vehicleForm.last_receive_date} onChange={(e) => setVehicleForm((p) => ({ ...p, last_receive_date: e.target.value }))}
                className={`${inputClass} flex-1`} />
              <div className="flex items-center justify-center bg-gray-50 text-gray-500 px-3 rounded-xl border border-gray-200 text-xs font-bold whitespace-nowrap" title="Aging Days">
                {vehicleForm.aging_days ?? 0} วัน
              </div>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">รหัสผู้รับรถ</label>
            <div className="flex">
              <input type="text" value={vehicleForm.receiver_code} onChange={(e) => setVehicleForm((p) => ({ ...p, receiver_code: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="รหัสผู้รับ" />
              <button type="button" onClick={onOpenReceiverModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">สถานที่รับรถ</label>
            <input type="text" value={vehicleForm.receive_location} onChange={(e) => setVehicleForm((p) => ({ ...p, receive_location: e.target.value }))}
              className={inputClass} placeholder="เช่น 01" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">สถานที่เก็บรถ</label>
            <div className="flex">
              <input type="text" value={vehicleForm.storage_location} onChange={(e) => setVehicleForm((p) => ({ ...p, storage_location: e.target.value }))}
                className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น W01" />
              <button type="button" onClick={onOpenStorageModal} className="px-3 bg-accent-500 text-white rounded-r-xl hover:bg-accent-600 transition-all"><FaMagnifyingGlass className="w-3" /></button>
            </div>
          </div>
          <div className="space-y-1 lg:col-span-2">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">เลขที่แจ้งย้าย</label>
            <input type="text" value={vehicleForm.transfer_notice_no} onChange={(e) => setVehicleForm((p) => ({ ...p, transfer_notice_no: e.target.value }))}
              className={inputClass} placeholder="เลขแจ้งย้าย" />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">วันที่แจ้งย้าย</label>
            <input type="date" value={vehicleForm.transfer_notice_date} onChange={(e) => setVehicleForm((p) => ({ ...p, transfer_notice_date: e.target.value }))}
              className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-indigo-600 uppercase tracking-tight">ราคาขายหน้าร้าน+VAT</label>
            <input type="number" value={vehicleForm.sell_price_vat || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, sell_price_vat: Number(e.target.value) }))}
              className={`${inputClass} border-indigo-200 bg-indigo-50/30 text-indigo-900`} placeholder="0.00" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-dashed border-gray-300 p-5 flex flex-col items-start gap-4">
        <div className="w-full">
          <label className="text-[11px] font-bold text-gray-400 uppercase mb-2 block">หมายเหตุรายคัน (Remark)</label>
          <textarea rows={3} value={vehicleForm.remark} onChange={(e) => setVehicleForm((p) => ({ ...p, remark: e.target.value }))}
            className="w-full bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-accent-500/10 text-sm placeholder:text-gray-300 rounded-lg py-2.5 px-3 transition-all" placeholder="ระบุรายละเอียดหรือหมายเหตุเพิ่มเติมสำหรับรถคันนี้..." />
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full pt-2">
          <div className="flex gap-4 text-xs font-medium text-gray-500 bg-gray-50/80 px-4 py-2.5 rounded-xl border border-gray-100">
            <div><span className="text-gray-400">ผู้บันทึก:</span> {vehicleForm.created_by || '-'}</div>
            <div><span className="text-gray-400">วันที่บันทึก:</span> {vehicleForm.created_date || '-'}</div>
          </div>
          <div className="flex gap-2 shrink-0">
            {editingVehicleId && (
              <button type="button" onClick={onCancelEditVehicle}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
                ยกเลิก
              </button>
            )}
            <button type="button" onClick={onAddVehicle}
              className="bg-accent-500 hover:bg-accent-600 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2">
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
