import type { Dispatch, SetStateAction } from 'react';
import { FaPlus, FaBoxOpen } from 'react-icons/fa6';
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
  condition,
  vehicleForm, setVehicleForm, editingVehicleId,
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal,
  onAddVehicle, onCancelEditVehicle
}: Props) => {
  const classicInput = "w-full px-3 py-1.5 rounded-lg border border-gray-300 text-sm focus:border-primary-500 outline-none bg-white";
  const classicLabel = "w-28 text-right text-xs font-bold text-gray-600";
  const lookupBtn = "px-2 bg-gray-200 border border-gray-300 rounded-lg hover:bg-gray-300 flex items-center justify-center";

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mt-4">
      <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-2">
        <h3 className="text-[13px] font-bold text-accent-700 flex items-center gap-2">
          {editingVehicleId ? 'แก้ไขรายการรถ' : 'บันทึกรายละเอียดรถเข้าสต็อก'}
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <label className={classicLabel}>เลขตัวถัง <span className="text-red-500">*</span></label>
            <input type="text" value={vehicleForm.chassis_no} onChange={(e) => setVehicleForm(p => ({ ...p, chassis_no: e.target.value.toUpperCase() }))} className={`${classicInput} flex-1 font-mono uppercase bg-yellow-50 focus:bg-white`} />
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>เลขเครื่อง <span className="text-red-500">*</span></label>
            <input type="text" value={vehicleForm.engine_no} onChange={(e) => setVehicleForm(p => ({ ...p, engine_no: e.target.value.toUpperCase() }))} className={`${classicInput} flex-1 font-mono uppercase bg-yellow-50 focus:bg-white`} />
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>ทะเบียนรถ</label>
            <input type="text" value={vehicleForm.license_plate} onChange={(e) => setVehicleForm(p => ({ ...p, license_plate: e.target.value }))} className={`${classicInput} flex-1`} />
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>สถานที่เก็บ</label>
            <div className="flex-1 flex gap-1">
              <input type="text" readOnly value={vehicleForm.storage_location} onClick={onOpenStorageModal} className={classicInput} />
              <button type="button" onClick={onOpenStorageModal} className={lookupBtn}><FaBoxOpen size={12} /></button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>วันสิ้นสุดภาษี</label>
            <input type="date" value={vehicleForm.tax_expire_date || ''} onChange={(e) => setVehicleForm(p => ({ ...p, tax_expire_date: e.target.value }))} className={`${classicInput} flex-1`} />
          </div>
        </div>

        {/* Column 2 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <label className={classicLabel}>ยี่ห้อ <span className="text-red-500">*</span></label>
            <div className="flex-1 flex gap-1">
              <input type="text" readOnly value={vehicleForm.brand} onClick={onOpenBrandModal} className={classicInput} />
              <button type="button" onClick={onOpenBrandModal} className={lookupBtn}><FaBoxOpen size={12} /></button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>รุ่น <span className="text-red-500">*</span></label>
            <div className="flex-1 flex gap-1">
              <input type="text" readOnly value={vehicleForm.model} onClick={onOpenModelModal} className={classicInput} />
              <button type="button" onClick={onOpenModelModal} className={lookupBtn}><FaBoxOpen size={12} /></button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>รุ่นย่อย</label>
            <input type="text" value={vehicleForm.sub_model} onChange={(e) => setVehicleForm(p => ({ ...p, sub_model: e.target.value }))} className={`${classicInput} flex-1`} />
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>สี <span className="text-red-500">*</span></label>
            <div className="flex-1 flex gap-1">
              <input type="text" readOnly value={vehicleForm.color} onClick={onOpenColorModal} className={classicInput} />
              <button type="button" onClick={onOpenColorModal} className={lookupBtn}><FaBoxOpen size={12} /></button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>แบบ (TH)</label>
            <input type="text" value={vehicleForm.type_code} onChange={(e) => setVehicleForm(p => ({ ...p, type_code: e.target.value }))} className={`${classicInput} flex-1`} />
          </div>
        </div>

        {/* Column 3 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <label className={classicLabel}>ขนาด (cc)</label>
            <input type="number" value={vehicleForm.cc || ''} onChange={(e) => setVehicleForm(p => ({ ...p, cc: Number(e.target.value) }))} className={`${classicInput} flex-1 text-right`} />
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>ปีผลิต</label>
            <select value={vehicleForm.year || ''} onChange={(e) => setVehicleForm(p => ({ ...p, year: Number(e.target.value) }))} className={`${classicInput} flex-1`}>
              <option value="">-- เลือกปี --</option>
              {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>เลขไมล์ (กม.)</label>
            <input type="number" value={vehicleForm.mileage || ''} onChange={(e) => setVehicleForm(p => ({ ...p, mileage: Number(e.target.value) }))} className={`${classicInput} flex-1 text-right`} />
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>จำนวนวันที่อยู่ในสต็อก</label>
            <input type="number" readOnly value={vehicleForm.aging_days || 0} className={`${classicInput} flex-1 text-right bg-blue-50/50 font-bold text-blue-600`} />
          </div>
          <div className="flex items-center gap-2">
            <label className={classicLabel}>ราคาขายหน้าร้าน+VAT</label>
            <input type="number" value={vehicleForm.sell_price_vat || ''} onChange={(e) => setVehicleForm(p => ({ ...p, sell_price_vat: Number(e.target.value) }))} className={`${classicInput} flex-1 bg-green-50 text-right font-bold text-green-700`} />
          </div>

          {/* Grading & Source (Logic: Show ONLY if "รถมือสอง" is selected) */}
          <div className="space-y-3">
            {condition === 'รถมือสอง' && (
              <div className="flex items-center gap-2">
                <label className={classicLabel}>เกรด(ขาเข้า/ออก)</label>
                <div className="flex-1 flex gap-2">
                  <select 
                    value={vehicleForm.inbound_grade} 
                    onChange={(e) => setVehicleForm((p) => ({ ...p, inbound_grade: e.target.value }))} 
                    className="flex-1 border border-gray-300 rounded text-xs px-2 py-1.5 focus:border-accent-500 outline-none"
                  >
                    <option value="">ขาเข้า</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                  <select 
                    value={vehicleForm.outbound_grade} 
                    onChange={(e) => setVehicleForm((p) => ({ ...p, outbound_grade: e.target.value }))} 
                    className="flex-1 border border-gray-300 rounded text-xs px-2 py-1.5 focus:border-accent-500 outline-none"
                  >
                    <option value="">ขาออก</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <label className={classicLabel}>แหล่งที่มาของรถ</label>
              <select 
                value={vehicleForm.source_from} 
                onChange={(e) => setVehicleForm(p => ({ ...p, source_from: e.target.value }))} 
                className={`${classicInput} flex-1`}
              >
                <option value="พร้อมขาย">พร้อมขาย</option>
                <option value="รับเทิร์น">รับเทิร์น</option>
                <option value="ประมูล">ประมูล</option>
                <option value="รับซื้อ">รับซื้อ</option>
                <option value="รถคืน">รถคืน</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 mt-4 ml-[120px]">
        <textarea rows={2} value={vehicleForm.remark} onChange={(e) => setVehicleForm(p => ({ ...p, remark: e.target.value }))} className={`${classicInput} flex-1 resize-none bg-gray-50`} placeholder="หมายเหตุประจำรถ..." />
      </div>

      <div className="flex items-center justify-center gap-3 mt-6 pt-4 border-t border-gray-100">
        {editingVehicleId && (
          <button type="button" onClick={onCancelEditVehicle} className="px-6 py-2 border border-blue-400 text-blue-600 rounded-lg hover:bg-blue-50 text-sm font-bold flex items-center gap-2 transition-all">
            ยกเลิกแก้ไข
          </button>
        )}
        <button type="button" onClick={onAddVehicle} disabled={!vehicleForm.chassis_no || !vehicleForm.engine_no} className="px-10 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-bold flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">
          <FaPlus size={12} /> {editingVehicleId ? 'อัพเดทรายการ' : 'เพิ่มรายการ'}
        </button>
      </div>

    </div>
  );
};

export default VehicleFormSections;
