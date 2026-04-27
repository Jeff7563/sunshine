import type { Dispatch, SetStateAction } from 'react';
import { FaPlus, FaBoxOpen } from 'react-icons/fa6';
import { TbInfoCircle } from 'react-icons/tb';
import type { ReceiveVehicleFormData } from '../types';

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: currentYear - 1970 + 6 }, (_, i) => 1970 + i).reverse();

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
  // 🎯 High-Contrast Premium Styling
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-bold text-gray-900 transition-all";
  const requiredInput = "w-full px-4 py-2.5 rounded-xl border border-amber-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-amber-50/30 font-bold text-gray-900 transition-all";
  const sideLabel = "w-[120px] shrink-0 text-right text-sm font-bold text-gray-900 leading-tight";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-all active:scale-95";

  return (
    <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 mt-6 relative overflow-hidden transition-all group/container">
      {/* Subtle Background Accent */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none group-hover/container:opacity-30 transition-opacity" />

      <div className="flex items-center gap-4 mb-10 border-b border-gray-50 pb-6 relative z-10">
        <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100 transition-transform group-hover/container:scale-110">
          <TbInfoCircle size={24} />
        </div>
        <div>
          <h4 className="text-2xl font-black text-gray-800 tracking-tight">
            {editingVehicleId ? 'แก้ไขรายละเอียดรายการรถ' : 'บันทึกรายละเอียดรถเข้าสต็อก'}
          </h4>
          <p className="text-xs font-bold text-gray-600 mt-1">กรุณาระบุข้อมูลตัวถังรถ หมายเลขเครื่อง และคุณสมบัติพื้นฐานให้ครบถ้วน</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-14 gap-y-8 relative z-10">
        {/* Column 1: Core Identifiers */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>เลขตัวถัง <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              value={vehicleForm.chassis_no} 
              onChange={(e) => setVehicleForm(p => ({ ...p, chassis_no: e.target.value.toUpperCase() }))} 
              className={`${requiredInput} font-mono uppercase tracking-wider group-hover/field:border-amber-400 transition-colors`} 
            />
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>เลขเครื่อง <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              value={vehicleForm.engine_no} 
              onChange={(e) => setVehicleForm(p => ({ ...p, engine_no: e.target.value.toUpperCase() }))} 
              className={`${requiredInput} font-mono uppercase tracking-wider group-hover/field:border-amber-400 transition-colors`} 
            />
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>ทะเบียนรถ</label>
            <input 
              type="text" 
              value={vehicleForm.license_plate} 
              onChange={(e) => setVehicleForm(p => ({ ...p, license_plate: e.target.value }))} 
              className={`${classicInput} group-hover/field:border-accent-300 transition-colors`} 
            />
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>สถานที่เก็บ</label>
            <div className="flex-1 flex gap-2">
              <input 
                type="text" 
                readOnly 
                value={vehicleForm.storage_location} 
                onClick={onOpenStorageModal} 
                className={`${classicInput} cursor-pointer group-hover/field:border-accent-300 transition-colors caret-transparent`} 
              />
              <button type="button" onClick={onOpenStorageModal} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
            </div>
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>วันสิ้นสุดภาษี</label>
            <input 
              type="date" 
              value={vehicleForm.tax_expire_date || ''} 
              onChange={(e) => setVehicleForm(p => ({ ...p, tax_expire_date: e.target.value }))} 
              className={`${classicInput} group-hover/field:border-accent-300 transition-colors cursor-pointer`} 
            />
          </div>
        </div>

        {/* Column 2: Specifics */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>ยี่ห้อรถ <span className="text-red-500">*</span></label>
            <div className="flex-1 flex gap-2">
              <input 
                type="text" 
                readOnly 
                value={vehicleForm.brand} 
                onClick={onOpenBrandModal} 
                className={`${requiredInput} cursor-pointer group-hover/field:border-amber-400 transition-colors caret-transparent`} 
              />
              <button type="button" onClick={onOpenBrandModal} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
            </div>
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>รุ่นรถ <span className="text-red-500">*</span></label>
            <div className="flex-1 flex gap-2">
              <input 
                type="text" 
                readOnly 
                value={vehicleForm.model} 
                onClick={onOpenModelModal} 
                className={`${requiredInput} cursor-pointer group-hover/field:border-amber-400 transition-colors caret-transparent`} 
              />
              <button type="button" onClick={onOpenModelModal} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
            </div>
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>รุ่นย่อย</label>
            <input 
              type="text" 
              value={vehicleForm.sub_model} 
              onChange={(e) => setVehicleForm(p => ({ ...p, sub_model: e.target.value }))} 
              className={`${classicInput} group-hover/field:border-accent-300 transition-colors`} 
            />
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>สีตัวรถ <span className="text-red-500">*</span></label>
            <div className="flex-1 flex gap-2">
              <input 
                type="text" 
                readOnly 
                value={vehicleForm.color} 
                onClick={onOpenColorModal} 
                className={`${requiredInput} cursor-pointer group-hover/field:border-amber-400 transition-colors caret-transparent`} 
              />
              <button type="button" onClick={onOpenColorModal} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
            </div>
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>แบบ (TH)</label>
            <input 
              type="text" 
              value={vehicleForm.type_code} 
              onChange={(e) => setVehicleForm(p => ({ ...p, type_code: e.target.value }))} 
              className={`${classicInput} group-hover/field:border-accent-300 transition-colors`} 
            />
          </div>
        </div>

        {/* Column 3: Tech & Status */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>ขนาด (cc)</label>
            <input 
              type="number" 
              value={vehicleForm.cc || ''} 
              onChange={(e) => setVehicleForm(p => ({ ...p, cc: Number(e.target.value) }))} 
              className={`${classicInput} text-right tabular-nums group-hover/field:border-accent-300 transition-colors`} 
            />
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>ปีที่ผลิต</label>
            <select 
              value={vehicleForm.year || ''} 
              onChange={(e) => setVehicleForm(p => ({ ...p, year: Number(e.target.value) }))} 
              className={`${classicInput} group-hover/field:border-accent-300 transition-colors cursor-pointer`}
            >
              <option value="">เลือกปีผลิต...</option>
              {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>เลขไมล์ (กม.)</label>
            <input 
              type="number" 
              value={vehicleForm.mileage || ''} 
              onChange={(e) => setVehicleForm(p => ({ ...p, mileage: Number(e.target.value) }))} 
              className={`${classicInput} text-right tabular-nums group-hover/field:border-accent-300 transition-colors`} 
            />
          </div>

          {condition === 'รถมือสอง' && (
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>เกรด (เข้า/ออก)</label>
              <div className="flex-1 flex gap-2">
                <select 
                  value={vehicleForm.inbound_grade || ''} 
                  onChange={(e) => setVehicleForm(p => ({ ...p, inbound_grade: e.target.value }))} 
                  className={`${classicInput} cursor-pointer`} 
                >
                  <option value="">ขาเข้า...</option>
                  <option value="A+">A+</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
                <select 
                  value={vehicleForm.outbound_grade || ''} 
                  onChange={(e) => setVehicleForm(p => ({ ...p, outbound_grade: e.target.value }))} 
                  className={`${classicInput} cursor-pointer`} 
                >
                  <option value="">ขาออก...</option>
                  <option value="A+">A+</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>ราคาขาย+VAT</label>
            <div className="flex-1 relative">
               <input 
                type="number" 
                value={vehicleForm.sell_price_vat || ''} 
                onChange={(e) => setVehicleForm(p => ({ ...p, sell_price_vat: Number(e.target.value) }))} 
                className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-emerald-200 text-sm focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none bg-emerald-50/40 font-bold text-emerald-700 transition-all text-right tabular-nums" 
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-400 opacity-50 uppercase">THB</span>
            </div>
          </div>

          <div className="flex items-center gap-4 group/field">
            <label className={sideLabel}>สถานะ</label>
            <select
              value={vehicleForm.source_from}
              onChange={(e) => setVehicleForm(p => ({ ...p, source_from: e.target.value }))}
              className={`${classicInput} border-indigo-200 bg-indigo-50/30 text-indigo-700 group-hover/field:border-indigo-400 transition-colors cursor-pointer`}
            >
              <option value="พร้อมขาย">พร้อมจำหน่าย</option>
              <option value="รับเทิร์น">รับเทิร์น</option>
              <option value="ประมูล">รถประมูล</option>
              <option value="รับซื้อ">รับซื้อเข้า</option>
              <option value="รถคืน">ลูกค้าคืนรถ</option>
            </select>
          </div>
        </div>
      </div>

      {/* Remark & Action Area */}
      <div className="mt-10 pt-8 border-t border-gray-50 relative z-10">
        <div className="flex items-start gap-4 group/field">
          <label className={sideLabel}>หมายเหตุ</label>
          <textarea 
            rows={2} 
            value={vehicleForm.remark} 
            onChange={(e) => setVehicleForm(p => ({ ...p, remark: e.target.value }))} 
            className={`${classicInput} flex-1 resize-none bg-gray-50/50 group-hover/field:border-accent-300 transition-colors`} 
          />
        </div>

        <div className="flex items-center justify-end gap-3 mt-10">
          {editingVehicleId && (
            <button 
              type="button" 
              onClick={onCancelEditVehicle} 
              className="px-8 py-3 border border-rose-100 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white text-sm font-bold transition-all active:scale-95"
            >
              ยกเลิกการแก้ไข
            </button>
          )}
          <button 
            type="button" 
            onClick={onAddVehicle} 
            disabled={!vehicleForm.chassis_no || !vehicleForm.engine_no} 
            className="px-12 py-3.5 bg-accent-600 text-white rounded-2xl hover:bg-accent-700 text-sm font-bold flex items-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          >
            <FaPlus size={14} /> {editingVehicleId ? 'อัพเดทรายการ (Apply Changes)' : 'เพิ่มตัวถังรถ (Add Item)'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleFormSections;
