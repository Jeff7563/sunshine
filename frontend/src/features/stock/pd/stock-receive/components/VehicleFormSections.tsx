import type { Dispatch, SetStateAction } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { TbInfoCircle, TbFolder } from 'react-icons/tb';
import { InputField, Button, PageTitle, FormSection, FormField } from '@/components';
import { DatePicker } from '@/components/forms';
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
  onOpenBrandModal: () => void;
  onOpenModelModal: () => void;
  onOpenColorModal: () => void;
  onOpenStorageModal: () => void;
  onAddVehicle: () => void;
  onCancelEditVehicle: () => void;
  onChassisBlur?: () => void;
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

  let chassisClass = 'text-brand-600';
  if (chassisStatus === 'duplicate-unsold') chassisClass = '!border-red-400 focus:!ring-red-400/20';
  else if (chassisStatus === 'duplicate-sold') chassisClass = '!border-amber-400 focus:!ring-amber-400/20';

  let engineClass = 'text-brand-600';
  if (engineStatus === 'duplicate-unsold') engineClass = '!border-red-400 focus:!ring-red-400/20';
  else if (engineStatus === 'duplicate-sold') engineClass = '!border-amber-400 focus:!ring-amber-400/20';

  return (
    <div className="mt-4 relative transition-all group/container space-y-10">
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
          <TbInfoCircle size={24} />
        </div>
        <div>
          <PageTitle>
            {editingVehicleId ? 'แก้ไขรายละเอียดรายการรถยนต์' : 'บันทึกรายละเอียดรถเข้าสต็อก'}
          </PageTitle>
        </div>
      </div>

      <div className="relative z-10 space-y-10">
        <FormSection title="ข้อมูลตัวรถ (Identification)" showDivider={false} cols={3}>
          <FormField label="เลขตัวถัง (VIN)" required error={chassisStatus === 'duplicate-unsold' ? '⚠️ เลขตัวถังนี้มีอยู่ในระบบและยังไม่ได้ขาย' : undefined}>
            <input
              type="text"
              value={vehicleForm.chassis_no}
              onChange={(e) => setVehicleForm(p => ({ ...p, chassis_no: e.target.value.toUpperCase() }))}
              onBlur={onChassisBlur}
              placeholder="ระบุเลขตัวถัง..."
              className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs uppercase tracking-widest font-bold bg-white ${chassisClass}`}
            />
            {chassisStatus === 'duplicate-sold' && (
              <p className="text-xs font-semibold text-amber-600 mt-1">ℹ️ เคยดำเนินการขายไปแล้ว — รับเข้าใหม่ได้</p>
            )}
          </FormField>

          <FormField label="เลขเครื่อง" required error={engineStatus === 'duplicate-unsold' ? '⚠️ เลขเครื่องนี้มีอยู่ในสต็อกแล้ว' : undefined}>
            <input
              type="text"
              value={vehicleForm.engine_no}
              onChange={(e) => setVehicleForm(p => ({ ...p, engine_no: e.target.value.toUpperCase() }))}
              onBlur={onEngineBlur}
              placeholder="ระบุเลขเครื่อง..."
              className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs uppercase tracking-widest font-bold bg-white ${engineClass}`}
            />
            {engineStatus === 'duplicate-sold' && (
              <p className="text-xs font-semibold text-amber-600 mt-1">ℹ️ เคยขายไปแล้ว — รับเข้าใหม่ได้</p>
            )}
          </FormField>

          <FormField label="ทะเบียนรถ (ถ้ามี)">
            <input
              type="text"
              value={vehicleForm.license_plate}
              onChange={(e) => setVehicleForm(p => ({ ...p, license_plate: e.target.value }))}
              placeholder="ระบุเลขทะเบียน..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white"
            />
          </FormField>
        </FormSection>

        <FormSection title="สเปกและรายละเอียด (Specs)" showDivider={true} cols={3}>
          <FormField label="ยี่ห้อรถ" required>
            <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
              <input
                type="text" readOnly value={vehicleForm.brand} placeholder="เลือกยี่ห้อ..." onClick={onOpenBrandModal}
                className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
              />
              <button type="button" onClick={onOpenBrandModal} className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600">
                <TbFolder size={20} />
              </button>
            </div>
          </FormField>

          <FormField label="รุ่นสินค้า / คำอธิบายรุ่น" required>
            <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
              <input
                type="text" readOnly value={vehicleForm.model_desc} placeholder="เลือกรุ่น..." onClick={onOpenModelModal}
                className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
              />
              <button type="button" onClick={onOpenModelModal} className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600">
                <TbFolder size={20} />
              </button>
            </div>
          </FormField>

          <FormField label="ขนาด (CC)">
            <input
              type="text" inputMode="numeric"
              value={vehicleForm.engine_size || ''}
              onChange={(e) => setVehicleForm(p => ({ ...p, engine_size: Number(e.target.value.replace(/\D/g, '')) }))}
              placeholder="0 CC"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs text-right tabular-nums font-semibold bg-white"
            />
          </FormField>

          <FormField label="สีตัวรถ" required>
            <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
              <input
                type="text" readOnly value={vehicleForm.color} placeholder="เลือกสี..." onClick={onOpenColorModal}
                className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
              />
              <button type="button" onClick={onOpenColorModal} className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600">
                <TbFolder size={20} />
              </button>
            </div>
          </FormField>

          <FormField label="ปีที่ผลิต">
            <select
              value={vehicleForm.manufacture_year || currentYear}
              onChange={(e) => setVehicleForm(p => ({ ...p, manufacture_year: Number(e.target.value) }))}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white cursor-pointer appearance-none"
            >
              {[{ value: '', label: 'เลือกปี...' }, ...yearOptions].map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </FormField>

          <FormField label="ประเภทสินค้า (TH)">
            <input
              type="text"
              value={vehicleForm.type_code}
              onChange={(e) => setVehicleForm(p => ({ ...p, type_code: e.target.value }))}
              placeholder="ระบุประเภท..."
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white"
            />
          </FormField>
        </FormSection>

        <FormSection title="สถานะรถและราคา (Finance & Logistics)" showDivider={true} cols={3}>
          <FormField label="สถานที่เก็บ / คลังย่อย">
            <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:border-orange-500 transition-all bg-white shadow-sm">
              <input
                type="text" readOnly value={vehicleForm.location} placeholder="เลือกสถานที่เก็บสินค้า..." onClick={onOpenStorageModal}
                className="w-full px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer bg-white"
              />
              <button type="button" onClick={onOpenStorageModal} className="w-12 bg-orange-500 text-white flex items-center justify-center shrink-0 hover:bg-orange-600">
                <TbFolder size={20} />
              </button>
            </div>
          </FormField>

          <FormField label="เลขไมล์">
            <input
              type="text" inputMode="numeric"
              value={vehicleForm.mileage || ''}
              onChange={(e) => setVehicleForm(p => ({ ...p, mileage: Number(e.target.value.replace(/\D/g, '')) }))}
              placeholder="0 KM"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs text-right tabular-nums font-semibold bg-white"
            />
          </FormField>

          <FormField label="วันสิ้นสุดภาษี">
            <DatePicker
              value={vehicleForm.Tax_Expire_Dat || ''}
              onChange={(val: string) => setVehicleForm((p) => ({ ...p, Tax_Expire_Dat: val }))}
            />
          </FormField>

          <FormField label="ประเภทที่มาของสินค้า">
            <select
              value={vehicleForm.source_from || 'พร้อมขาย'}
              onChange={(e) => setVehicleForm(p => ({ ...p, source_from: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all text-xs font-semibold bg-white cursor-pointer appearance-none"
            >
              {sourceOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </FormField>

          <FormField label="ราคาขายรวม VAT (Net + VAT)">
            <div className="relative">
              <input
                type="text" inputMode="decimal"
                value={vehicleForm.sale_price_vat || ''}
                onChange={(e) => setVehicleForm(p => ({ ...p, sale_price_vat: Number(e.target.value.replace(/[^0-9.]/g, '')) }))}
                placeholder="0.00"
                className="w-full px-4 py-2.5 pr-14 rounded-xl border focus:ring-4 outline-none transition-all text-xs text-right tabular-nums font-bold text-emerald-700 bg-emerald-50/30 border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500/10"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-600 opacity-60 uppercase pointer-events-none">THB</span>
            </div>
          </FormField>

          {condition === 'รถมือสอง' && (
            <div className="col-span-3 space-y-3 mt-4 p-4 bg-indigo-50/30 rounded-xl border border-indigo-100">
              <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest block mb-2">การประเมินสภาพ (Grade)</span>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="สภาพตอนรับเข้า (IN)">
                  <select value={vehicleForm.receive_condition || ''} onChange={(e) => setVehicleForm(p => ({ ...p, receive_condition: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:border-indigo-500 outline-none bg-white font-bold transition-all cursor-pointer appearance-none">
                    <option value="">-</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </FormField>
                <FormField label="สภาพปัจจุบัน (OUT)">
                  <select value={vehicleForm.current_status || ''} onChange={(e) => setVehicleForm(p => ({ ...p, current_status: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl border border-indigo-200 text-xs focus:border-indigo-500 outline-none bg-indigo-50 font-bold text-indigo-700 transition-all cursor-pointer appearance-none">
                    <option value="">-</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </FormField>
              </div>
            </div>
          )}
        </FormSection>

        {/* Remark Section */}
        <FormSection title="หมายเหตุ" showDivider={true} cols={1}>
          <FormField label="หมายเหตุรายละเอียดเพิ่มเติม">
            <textarea
              rows={3}
              value={vehicleForm.remark}
              onChange={(e) => setVehicleForm(p => ({ ...p, remark: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-800 outline-none bg-white shadow-sm focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all resize-none"
              placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับตัวรถ (เช่น รอยขีดข่วน, อุปกรณ์เสริม)..."
            />
          </FormField>
        </FormSection>
      </div>

      <div className="mt-12 pt-6 border-t border-gray-100 relative z-10 flex items-center justify-end gap-4 shrink-0 w-full">
        {editingVehicleId && (
          <Button variant="outline" size="lg" onClick={onCancelEditVehicle} className="px-8 py-3 rounded-2xl text-sm">
            ยกเลิกการแก้ไข
          </Button>
        )}
        <Button variant="primary" size="lg" icon={FaPlus} onClick={onAddVehicle} disabled={!vehicleForm.chassis_no || !vehicleForm.engine_no || chassisStatus === 'duplicate-unsold' || engineStatus === 'duplicate-unsold'} className="px-12 py-3 rounded-2xl text-sm shadow-md">
          {editingVehicleId ? 'บันทึกการแก้ไขข้อมูล' : 'เพิ่มรถลงในรายการรับเข้า'}
        </Button>
      </div>
    </div>
  );
};

export default VehicleFormSections;
