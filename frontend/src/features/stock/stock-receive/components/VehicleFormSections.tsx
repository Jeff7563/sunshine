import type { Dispatch, SetStateAction } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { TbInfoCircle, TbFolder } from 'react-icons/tb';
import type { ReceiveVehicleFormData } from '../types';

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: currentYear - 1970 + 2 }, (_, i) => 1970 + i).reverse();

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
};

const VehicleFormSections = ({
  condition, vehicleForm, setVehicleForm, editingVehicleId,
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal,
  onAddVehicle, onCancelEditVehicle
}: Props) => {
  // 🎯 V3 Precision Styling - Balanced & Medium
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-700 transition-all shadow-sm";
  const requiredInput = "w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-800 transition-all shadow-sm";
  const sideLabel = "w-[140px] shrink-0 text-right text-base font-semibold text-gray-700 leading-tight";
  const lookupBtn = "w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0";

  return (
    <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 mt-6 relative overflow-hidden transition-all group/container shadow-xl shadow-gray-200/40">
      {/* Subtle Background Accent */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-accent-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <div className="flex items-center gap-5 mb-12 border-b border-gray-50 pb-8 relative z-10">
        <div className="p-3.5 bg-accent-50 text-accent-500 rounded-2xl border border-accent-100 shadow-inner">
          <TbInfoCircle size={28} />
        </div>
        <div>
          <h4 className="text-2xl font-semibold text-gray-800 tracking-tight">
            {editingVehicleId ? 'แก้ไขรายละเอียดรายการรถยนต์' : 'บันทึกรายละเอียดรถเข้าสต็อก'}
          </h4>
          <p className="text-[13px] font-semibold text-gray-500 mt-1 leading-none">Vehicle Attributes & Identity Registration</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-16 gap-y-10 relative z-10">
        <div className="lg:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10">
          <div className="space-y-7">
            <div className="flex items-center gap-4">
              <label className={sideLabel}>เลขตัวถัง <span className="text-rose-500">*</span></label>
              <input type="text" value={vehicleForm.chassis_no} onChange={(e) => setVehicleForm(p => ({ ...p, chassis_no: e.target.value.toUpperCase() }))}
                className={`${requiredInput} uppercase tracking-widest`} placeholder="เลขตัวถัง..." />
            </div>
            <div className="flex items-center gap-4">
              <label className={sideLabel}>เลขเครื่อง <span className="text-rose-500">*</span></label>
              <input type="text" value={vehicleForm.engine_no} onChange={(e) => setVehicleForm(p => ({ ...p, engine_no: e.target.value.toUpperCase() }))}
                className={`${requiredInput} uppercase tracking-widest`} placeholder="เลขเครื่อง..." />
            </div>
            <div className="flex items-center gap-4">
              <label className={sideLabel}>ทะเบียนรถ</label>
              <input type="text" value={vehicleForm.license_plate} onChange={(e) => setVehicleForm(p => ({ ...p, license_plate: e.target.value }))} className={classicInput} />
            </div>
            <div className="flex items-center gap-4">
              <label className={sideLabel}>สถานที่เก็บ</label>
              <div className="flex-1 flex">
                <input type="text" readOnly value={vehicleForm.location} onClick={onOpenStorageModal} className="w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-700 transition-all shadow-sm cursor-pointer caret-transparent rounded-r-none border-r-0" />
                <button type="button" onClick={onOpenStorageModal} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
          </div>

          <div className="space-y-7">
            <div className="flex items-center gap-4">
              <label className={sideLabel}>ยี่ห้อรถ <span className="text-rose-500">*</span></label>
              <div className="flex-1 flex">
                <input type="text" readOnly value={vehicleForm.brand} onClick={onOpenBrandModal} className="w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-800 transition-all shadow-sm cursor-pointer caret-transparent rounded-r-none border-r-0" />
                <button type="button" onClick={onOpenBrandModal} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className={sideLabel}>รุ่นสินค้า <span className="text-rose-500">*</span></label>
              <div className="flex-1 flex">
                <input type="text" readOnly value={vehicleForm.model_desc} onClick={onOpenModelModal} className="w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-800 transition-all shadow-sm cursor-pointer caret-transparent rounded-r-none border-r-0" />
                <button type="button" onClick={onOpenModelModal} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className={sideLabel}>สีตัวรถ <span className="text-rose-500">*</span></label>
              <div className="flex-1 flex">
                <input type="text" readOnly value={vehicleForm.color} onClick={onOpenColorModal} className="w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-800 transition-all shadow-sm cursor-pointer caret-transparent rounded-r-none border-r-0" />
                <button type="button" onClick={onOpenColorModal} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className={sideLabel}>ประเภท (TH)</label>
              <input type="text" value={vehicleForm.type_code} onChange={(e) => setVehicleForm(p => ({ ...p, type_code: e.target.value }))} className={classicInput} />
            </div>
          </div>

          <div className="col-span-1 lg:col-span-2 flex items-start gap-4 group/remark">
            <label className={sideLabel}>หมายเหตุ</label>
            <textarea rows={2} value={vehicleForm.remark} onChange={(e) => setVehicleForm(p => ({ ...p, remark: e.target.value }))}
              className={`${classicInput} flex-1 resize-none bg-gray-50/30 hover:bg-white hover:border-accent-300 transition-all`} placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับตัวรถ..." />
          </div>
        </div>

        <div className="space-y-7">
          <div className="flex items-center gap-4">
            <label className={sideLabel}>ขนาด (CC)</label>
            <input type="text" inputMode="numeric" value={vehicleForm.engine_size || ''} onChange={(e) => setVehicleForm(p => ({ ...p, engine_size: Number(e.target.value.replace(/[^0-9]/g, '')) }))} className={`${classicInput} text-right`} />
          </div>
          <div className="flex items-center gap-4">
            <label className={sideLabel}>ปีที่ผลิต</label>
            <select 
              value={vehicleForm.manufacture_year || currentYear} 
              onChange={(e) => setVehicleForm(p => ({ ...p, manufacture_year: Number(e.target.value) }))} 
              className={`${classicInput} cursor-pointer`}
            >
              <option value="">เลือกปีผลิต...</option>
              {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-4">
            <label className={sideLabel}>เลขไมล์</label>
            <input type="text" inputMode="numeric" value={vehicleForm.mileage || ''} onChange={(e) => setVehicleForm(p => ({ ...p, mileage: Number(e.target.value.replace(/[^0-9]/g, '')) }))} className={`${classicInput} text-right tabular-nums`} />
          </div>
          <div className="flex items-center gap-4">
            <label className={sideLabel}>วันสิ้นสุดภาษี</label>
            <input type="date" value={vehicleForm.Tax_Expire_Dat} onChange={(e) => setVehicleForm(p => ({ ...p, Tax_Expire_Dat: e.target.value }))} className={classicInput} />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-4">
              <label className={sideLabel}>ราคาขาย+VAT</label>
              <div className="flex-1 relative group/price">
                <input type="text" inputMode="decimal" value={vehicleForm.sale_price_vat || ''} onChange={(e) => setVehicleForm(p => ({ ...p, sale_price_vat: Number(e.target.value.replace(/[^0-9.]/g, '')) }))}
                  className="w-full pl-4 pr-12 py-2.5 rounded-xl border border-emerald-100 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none bg-emerald-50/10 font-semibold text-emerald-700 transition-all text-right tabular-nums shadow-sm" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-emerald-400 opacity-50 uppercase tracking-widest">THB</span>
              </div>
            </div>
            {vehicleForm.sale_price_vat > 0 && (
              <div className="flex justify-end gap-3 px-1">
                <span className="text-[10px] font-medium text-gray-400 uppercase tracking-tight">
                  Net: {(vehicleForm.sale_price_vat / 1.07).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] font-medium text-emerald-500/70 uppercase tracking-tight">
                  VAT(7%): {(vehicleForm.sale_price_vat - (vehicleForm.sale_price_vat / 1.07)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <label className={sideLabel}>ประเภทที่มา</label>
            <div className="flex-1">
              <select
                value={vehicleForm.source_from || 'พร้อมขาย'}
                onChange={(e) => setVehicleForm(p => ({ ...p, source_from: e.target.value }))}
                className={classicInput}
              >
                <option value="พร้อมขาย">พร้อมขาย</option>
                <option value="รับเทิร์น">รับเทิร์น</option>
                <option value="ประมูล">ประมูล</option>
                <option value="รับซื้อ">รับซื้อ</option>
                <option value="รถคืน">รถคืน</option>
              </select>
            </div>
          </div>

          {condition === 'รถมือสอง' && (
            <div className="flex items-center gap-4">
              <label className={sideLabel}>เกรดรถ</label>
              <div className="flex-1 flex gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-gray-400 uppercase tracking-widest pointer-events-none z-10 w-8 text-center">IN</span>
                  <select value={vehicleForm.receive_condition || ''} onChange={(e) => setVehicleForm(p => ({ ...p, receive_condition: e.target.value }))} className={`${classicInput} pl-10 text-center bg-gray-50 cursor-pointer appearance-none`}>
                    <option value="">-</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-indigo-400 uppercase tracking-widest pointer-events-none z-10 w-8 text-center">OUT</span>
                  <select value={vehicleForm.current_status || ''} onChange={(e) => setVehicleForm(p => ({ ...p, current_status: e.target.value }))} className={`${classicInput} pl-10 text-center bg-indigo-50 text-indigo-700 border-indigo-100 cursor-pointer appearance-none`}>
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
      </div>

      <div className="mt-12 pt-10 border-t border-gray-50 relative z-10 flex items-center justify-end gap-4 shrink-0 w-full">
        {editingVehicleId && (
          <button type="button" onClick={onCancelEditVehicle} className="px-8 py-3.5 border border-gray-200 text-gray-400 rounded-2xl hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100 text-[13px] font-semibold transition-all  shadow-sm">
            ยกเลิกการแก้ไข
          </button>
        )}
        <button type="button" onClick={onAddVehicle} disabled={!vehicleForm.chassis_no || !vehicleForm.engine_no}
          className="px-14 py-4 bg-accent-600 text-white rounded-2xl hover:bg-accent-700 text-[14px] font-semibold flex items-center gap-3 transition-all disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed  shadow-xl shadow-accent-500/20">
          <FaPlus size={14} /> {editingVehicleId ? 'บันทึกการแก้ไข' : 'เพิ่มลงในรายการ'}
        </button>
      </div>
    </div>
  );
};

export default VehicleFormSections;
