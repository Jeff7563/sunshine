import type { Dispatch, SetStateAction } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { TbInfoCircle } from 'react-icons/tb';
import { FormInput, LookupInput, FormSelect } from '@/features/stock/components/FormElements';
import type { ReceiveVehicleFormData } from '../types';

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: currentYear - 1970 + 2 }, (_, i) => 1970 + i).reverse().map(y => ({ value: y.toString(), label: y.toString() }));

const sourceOptions = [
  { value: '', label: '-- โปรดเลือกประเภท --' },
  { value: 'พร้อมขาย', label: 'พร้อมขาย' },
  { value: 'รับเทิร์น', label: 'รับเทิร์น' },
  { value: 'ประมูล', label: 'ประมูล' },
  { value: 'รับซื้อ', label: 'รับซื้อ' },
  { value: 'รถคืน', label: 'รถคืน' }
];

type Props = {
  condition: string;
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
  /** เรียกเมื่อ user ออกจากช่องเลขถัง — ให้ hook ตรวจสอบ */
  onChassisBlur?: () => void;
  /** สถานะเลขถังจาก hook: null | 'duplicate-unsold' | 'duplicate-sold' */
  chassisStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
  onEngineBlur?: () => void;
  engineStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
};

const VehicleFormSections = ({
  condition, vehicleForm, setVehicleForm, editingVehicleId,
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal,
  onAddVehicle, onCancelEditVehicle, onChassisBlur, chassisStatus,
  onEngineBlur, engineStatus,
}: Props) => {

  return (
    <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 mt-6 relative overflow-hidden transition-all group/container shadow-xl shadow-gray-200/40">
      <div className="absolute top-0 right-0 w-80 h-80 bg-brand-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
        <div className="p-3.5 bg-brand-50 text-brand-500 rounded-2xl border border-brand-100 shadow-inner">
          <TbInfoCircle size={28} />
        </div>
        <div>
          <h4 className="text-2xl font-bold text-gray-800 tracking-tight">
            {editingVehicleId ? 'แก้ไขรายละเอียดรายการรถยนต์' : 'บันทึกรายละเอียดรถเข้าสต็อก'}
          </h4>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-10 gap-y-8 relative z-10">

        {/* Section 1: Identification */}
        <div className="space-y-6 bg-slate-50/30 p-8 rounded-[2rem] border border-slate-100/50">
          {/* ── เลขตัวถัง + inline status ── */}
          <div className="space-y-1">
            <FormInput
              label="เลขตัวถัง (VIN)"
              value={vehicleForm.chassis_no}
              onChange={(e) => setVehicleForm(p => ({ ...p, chassis_no: e.target.value.toUpperCase() }))}
              onBlur={onChassisBlur}
              placeholder="ระบุเลขตัวถัง..."
              required
              className={`uppercase tracking-widest font-bold !bg-white ${chassisStatus === 'duplicate-unsold'
                ? '!border-red-400 focus:!ring-red-400/20'
                : chassisStatus === 'duplicate-sold'
                  ? '!border-amber-400 focus:!ring-amber-400/20'
                  : 'text-brand-600'
                }`}
            />
            {chassisStatus === 'duplicate-unsold' && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2 animate-in fade-in duration-200">
                <TbInfoCircle size={15} className="shrink-0" />
                <p className="text-sm font-semibold">⚠️ เลขตัวถังนี้มีอยู่ในระบบและยังไม่ได้ขาย — ไม่สามารถบันทึกซ้ำได้</p>
              </div>
            )}
            {chassisStatus === 'duplicate-sold' && (
              <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 animate-in fade-in duration-200">
                <TbInfoCircle size={15} className="shrink-0" />
                <p className="text-sm font-semibold">ℹ️ เลขตัวถังนี้เคยดำเนินการขายไปแล้ว — สามารถรับเข้าใหม่ได้</p>
              </div>
            )}
          </div>
          <div className="space-y-1">
            <FormInput
              label="เลขเครื่อง"
              value={vehicleForm.engine_no}
              onChange={(e) => setVehicleForm(p => ({ ...p, engine_no: e.target.value.toUpperCase() }))}
              onBlur={onEngineBlur}
              placeholder="ระบุเลขเครื่อง..."
              required
              className={`uppercase tracking-widest font-bold !bg-white ${engineStatus === 'duplicate-unsold'
                ? '!border-red-400 focus:!ring-red-400/20'
                : engineStatus === 'duplicate-sold'
                  ? '!border-amber-400 focus:!ring-amber-400/20'
                  : 'text-brand-600'
                }`}
            />
            {engineStatus === 'duplicate-unsold' && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2 animate-in fade-in duration-200">
                <TbInfoCircle size={15} className="shrink-0" />
                <p className="text-sm font-semibold">⚠️ เลขเครื่องนี้มีอยู่ในสต็อกแล้ว — ไม่สามารถบันทึกซ้ำได้</p>
              </div>
            )}
            {engineStatus === 'duplicate-sold' && (
              <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 animate-in fade-in duration-200">
                <TbInfoCircle size={15} className="shrink-0" />
                <p className="text-sm font-semibold">ℹ️ เลขเครื่องนี้เคยขายไปแล้ว — สามารถรับเข้าใหม่ได้</p>
              </div>
            )}
          </div>
          <FormInput
            label="ทะเบียนรถ (ถ้ามี)"
            value={vehicleForm.license_plate}
            onChange={(e) => setVehicleForm(p => ({ ...p, license_plate: e.target.value }))}
            placeholder="ระบุเลขทะเบียน..."
            className="!bg-white font-semibold"
          />
          <LookupInput
            label="สถานที่เก็บ / คลังย่อย"
            value={vehicleForm.location}
            onClick={onOpenStorageModal}
            placeholder="เลือกสถานที่เก็บสินค้า..."
            className="!bg-white font-semibold"
          />
        </div>

        {/* Section 2: Specs */}
        <div className="space-y-6 bg-slate-50/30 p-8 rounded-[2rem] border border-slate-100/50">
          <div className="grid grid-cols-2 gap-4">
            <LookupInput
              label="ยี่ห้อรถ"
              value={vehicleForm.brand}
              onClick={onOpenBrandModal}
              required
              className="!bg-white font-semibold"
            />
            <FormInput
              label="ขนาด (CC)"
              inputMode="numeric"
              value={vehicleForm.engine_size || ''}
              onChange={(e) => setVehicleForm(p => ({ ...p, engine_size: Number(e.target.value.replace(/[^0-9]/g, '')) }))}
              className="text-right tabular-nums !bg-white font-semibold"
              placeholder="0 CC"
            />
          </div>
          <LookupInput
            label="รุ่นสินค้า / คำอธิบายรุ่น"
            value={vehicleForm.model_desc}
            onClick={onOpenModelModal}
            required
            className="!bg-white font-semibold"
          />
          <div className="grid grid-cols-2 gap-4">
            <LookupInput
              label="สีตัวรถ"
              value={vehicleForm.color}
              onClick={onOpenColorModal}
              required
              className="!bg-white font-semibold"
            />
            <FormSelect
              label="ปีที่ผลิต"
              value={vehicleForm.manufacture_year || currentYear}
              onChange={(e) => setVehicleForm(p => ({ ...p, manufacture_year: Number(e.target.value) }))}
              options={[{ value: '', label: 'เลือกปี...' }, ...yearOptions]}
              className="!bg-white font-semibold"
            />
          </div>
          <FormInput
            label="ประเภทสินค้า (TH)"
            value={vehicleForm.type_code}
            onChange={(e) => setVehicleForm(p => ({ ...p, type_code: e.target.value }))}
            placeholder="ระบุประเภท..."
            className="!bg-white font-semibold"
          />
        </div>

        {/* Section 3: Finance & Logistics */}
        <div className="space-y-6 bg-slate-50/30 p-8 rounded-[2rem] border border-slate-100/50">
          <div className="grid grid-cols-2 gap-4">
            <FormInput
              label="เลขไมล์"
              inputMode="numeric"
              value={vehicleForm.mileage || ''}
              onChange={(e) => setVehicleForm(p => ({ ...p, mileage: Number(e.target.value.replace(/[^0-9]/g, '')) }))}
              className="text-right tabular-nums !bg-white font-semibold"
              placeholder="0 KM"
            />
            <FormInput
              label="วันสิ้นสุดภาษี"
              type="date"
              value={vehicleForm.Tax_Expire_Dat}
              onChange={(e) => setVehicleForm(p => ({ ...p, Tax_Expire_Dat: e.target.value }))}
              className="!bg-white font-semibold"
            />
          </div>

          <div className="space-y-3">
            <label className="text-base font-semibold text-slate-500 uppercase tracking-widest ml-1">ราคาขายรวม VAT (Net + VAT)</label>
            <div className="relative group/price">
              <input type="text" inputMode="decimal" value={vehicleForm.sale_price_vat || ''} onChange={(e) => setVehicleForm(p => ({ ...p, sale_price_vat: Number(e.target.value.replace(/[^0-9.]/g, '')) }))}
                className="w-full pl-6 pr-14 py-4 rounded-2xl border border-emerald-100 text-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none bg-emerald-50/30 font-bold text-emerald-700 transition-all text-right tabular-nums shadow-inner"
                placeholder="0.00"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-400 opacity-60 uppercase tracking-widest">THB</span>
            </div>
            {vehicleForm.sale_price_vat > 0 && (
              <div className="flex justify-end gap-5 px-1 mt-2">
                <span className="text-base font-semibold text-slate-500 uppercase tracking-tight">Net: {(vehicleForm.sale_price_vat / 1.07).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <span className="text-base font-semibold text-emerald-600 uppercase tracking-tight">VAT: {(vehicleForm.sale_price_vat - (vehicleForm.sale_price_vat / 1.07)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            )}
          </div>

          <FormSelect
            label="ประเภทที่มาของสินค้า"
            value={vehicleForm.source_from || 'พร้อมขาย'}
            onChange={(e) => setVehicleForm(p => ({ ...p, source_from: e.target.value }))}
            options={sourceOptions}
            className="!bg-white font-bold text-slate-800"
          />

          {condition === 'รถมือสอง' && (
            <div className="space-y-3">
              <label className="text-base font-semibold text-slate-500 uppercase tracking-widest ml-1">การประเมินสภาพ (Grade)</label>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-semibold text-slate-400 uppercase tracking-tight pointer-events-none z-10">IN</span>
                  <select value={vehicleForm.receive_condition || ''} onChange={(e) => setVehicleForm(p => ({ ...p, receive_condition: e.target.value }))} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-100 text-base focus:border-brand-500 outline-none bg-white font-bold text-slate-800 transition-all cursor-pointer appearance-none text-center shadow-sm">
                    <option value="">-</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-semibold text-indigo-400 uppercase tracking-tight pointer-events-none z-10">OUT</span>
                  <select value={vehicleForm.current_status || ''} onChange={(e) => setVehicleForm(p => ({ ...p, current_status: e.target.value }))} className="w-full pl-10 pr-4 py-3 rounded-xl border border-indigo-50 text-base focus:border-brand-500 outline-none bg-indigo-50/30 font-bold text-indigo-700 transition-all cursor-pointer appearance-none text-center shadow-sm">
                    <option value="">-</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Remark Section (Full Width) */}
        <div className="lg:col-span-3 pt-6 border-t border-gray-50 group/remark">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <TbInfoCircle className="text-slate-400" size={18} />
              <label className="text-base font-semibold text-slate-400 uppercase tracking-widest">หมายเหตุรายละเอียดเพิ่มเติม</label>
            </div>
            <textarea
              rows={3}
              value={vehicleForm.remark}
              onChange={(e) => setVehicleForm(p => ({ ...p, remark: e.target.value }))}
              className="w-full px-8 py-6 rounded-[2.5rem] border border-slate-100 text-base font-semibold text-slate-800 outline-none bg-slate-50/20 shadow-inner focus:border-brand-500 focus:bg-white transition-all resize-none hover:bg-white hover:border-slate-200"
              placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับตัวรถ (เช่น รอยขีดข่วน, อุปกรณ์เสริม)..."
            />
          </div>
        </div>
      </div>

      <div className="mt-12 pt-10 border-t border-gray-100 relative z-10 flex items-center justify-end gap-6 shrink-0 w-full">
        {editingVehicleId && (
          <button type="button" onClick={onCancelEditVehicle} className="px-10 py-4 border-2 border-gray-100 text-gray-400 rounded-[2rem] hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100 text-base font-bold transition-all shadow-sm active:scale-95">
            ยกเลิกการแก้ไข
          </button>
        )}
        <button type="button" onClick={onAddVehicle} disabled={!vehicleForm.chassis_no || !vehicleForm.engine_no || chassisStatus === 'duplicate-unsold' || engineStatus === 'duplicate-unsold'}
          className={`px-20 py-5 rounded-[2rem] text-lg font-bold flex items-center gap-4 transition-all ${(!vehicleForm.chassis_no || !vehicleForm.engine_no || chassisStatus === 'duplicate-unsold' || engineStatus === 'duplicate-unsold')
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-brand-500 text-white hover:bg-brand-600 active:scale-95'
            }`}>
          <FaPlus size={16} /> {editingVehicleId ? 'บันทึกการแก้ไขข้อมูล' : 'เพิ่มรถลงในรายการรับเข้า'}
        </button>
      </div>
    </div>
  );
};

export default VehicleFormSections;
