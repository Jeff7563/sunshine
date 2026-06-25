import type { Dispatch, SetStateAction } from 'react';
import { TbPlus, TbCheck, TbFolder } from 'react-icons/tb';
import { Button, FormField, FormSection } from '@/components';
import InlineCreateSelect from '@/components/forms/InlineCreateSelect';
import type { ReceiveVehicleFormData } from '../types';
import { BodyText } from '@/components/data-display/Typography';

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: currentYear - 1970 + 2 }, (_, i) => 1970 + i).reverse().map(y => ({ value: y.toString(), label: y.toString() }));

const sourceOptions = [
  { value: '100', label: '100 - รถรอผลิต' },
  { value: '101', label: '101 - รอประมูลเรียกค่าเสียหาย' },
  { value: '102', label: '102 - รอผลิตแฮนด์เหลือง-A+' },
  { value: '103', label: '103 - รอผลิตแฮนด์ส้ม-A+' },
  { value: '104', label: '104 - รอผลิตแฮนด์แดง-A+' },
  { value: '105', label: '105 - รถซาก' },
  { value: '106', label: '106 - รอขายส่ง(P)' },
  { value: '107', label: '107 - รอผลิตแฮนด์เขียว-A+' },
  { value: '108', label: '108 - รถรอผลิตแฮนด์ฟ้า' },
  { value: '109', label: '109 - รอผลิตแฮนด์เหลือง-A' },
  { value: '110', label: '110 - รอผลิตแฮนด์แดง-A' },
  { value: '111', label: '111 - รอผลิตแฮนด์เหลือง-B' },
  { value: '113', label: '113 - รอผลิตแฮนด์ส้ม-B' },
  { value: '114', label: '114 - รอผลิตแฮนด์แดง-B' },
  { value: '200', label: '200 - รถแลกเปลี่ยน' },
  { value: '201', label: '201 - รถยนต์ส่วนบุคคลไม่เกิน 7 ที่นั่ง' },
  { value: '300', label: '300 - รถมือสองเกรดA' },
  { value: '301', label: '301 - รถมือสองเกรดAพรีเมี่ยม' },
  { value: '302', label: '302 - รถมือสองเกรดB' },
  { value: '303', label: '303 - รถมือสองเกรดC' },
  { value: '304', label: '304 - รถใช้งาน' },
  { value: '305', label: '305 - รถมือสองแฮนด์ฟ้า' },
  { value: '307', label: '307 - รถล้างขายตามสภาพ' },
  { value: '400', label: '400 - เปลี่ยนสภาพลูกหนี้กฎหมาย' },
  { value: '500', label: '500 - รถรอซ่อมจากสาขา' },
  { value: '600', label: '600 - รถติดคดีห้ามบิ้ว' },
  { value: '800', label: '800 - จำนำทะเบียน' },
  { value: '900', label: '900 - รถจักรยานยนต์ใหม่' },
  { value: '901', label: '901 - รถจักรยานยนต์ใหม่และปล่อยเงินกู้' },
  { value: '902', label: '902 - รถใหม่ขายเป็นรถมือสอง' },
];

type Props = {
  condition: string;
  vehicleForm: ReceiveVehicleFormData;
  setVehicleForm: Dispatch<SetStateAction<ReceiveVehicleFormData>>;
  editingVehicleId: number | null;
  brands?: any[];
  models?: any[];
  colors?: any[];
  storages?: any[];
  onOpenBrandModal: () => void;
  onOpenModelModal: () => void;
  onOpenColorModal: () => void;
  onOpenStorageModal: () => void;
  onOpenInvoiceIssuerModal?: () => void;
  onAddVehicle: () => void;
  onCancelEditVehicle: () => void;
  onChassisBlur?: () => void;
  chassisStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
  onEngineBlur?: () => void;
  engineStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
};

const VehicleFormSections = ({
  condition, vehicleForm, setVehicleForm, editingVehicleId,
  brands, models, colors, storages,
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal, onOpenInvoiceIssuerModal: _onOpenInvoiceIssuerModal,
  onAddVehicle, onCancelEditVehicle, onChassisBlur, chassisStatus,
  onEngineBlur, engineStatus
}: Props) => {

  let chassisClass = 'text-primary-600';
  if (chassisStatus === 'duplicate-unsold') chassisClass = '!border-red-400 focus:!ring-red-400/20';
  else if (chassisStatus === 'duplicate-sold') chassisClass = '!border-amber-400 focus:!ring-amber-400/20';

  let engineClass = 'text-primary-600';
  if (engineStatus === 'duplicate-unsold') engineClass = '!border-red-400 focus:!ring-red-400/20';
  else if (engineStatus === 'duplicate-sold') engineClass = '!border-amber-400 focus:!ring-amber-400/20';

  return (
    <div className="relative z-10">
      <div className="pt-4">
        <FormSection title="สเปกและรายละเอียด" cols={3}>
              <FormField label="ยี่ห้อรถ" required>
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm h-[38px]">
                  <div className="flex-1 w-0">
                    <InlineCreateSelect
                      options={(brands || []).map(b => ({ value: b.name, label: b.name }))}
                      value={vehicleForm.brand || ''}
                      onChange={(val) => setVehicleForm(p => ({ ...p, brand: String(val) }))}
                      placeholder="พิมพ์หรือเลือกยี่ห้อ..."
                      className="w-full"
                      triggerClassName="!border-none !rounded-none !bg-transparent !shadow-none !min-h-[38px] !h-[38px] !py-0 !text-sm"
                      noCreate={false}
                    />
                  </div>
                  <button type="button" onClick={onOpenBrandModal} className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600">
                    <TbFolder size={16} />
                  </button>
                </div>
              </FormField>

              <FormField label="รุ่นย่อย" required>
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm h-[38px]">
                  <div className="flex-1 w-0">
                    <InlineCreateSelect
                      options={(models || []).map(m => ({ value: m.model_name, label: m.model_name }))}
                      value={vehicleForm.model_desc || ''}
                      onChange={(val) => setVehicleForm(p => ({ ...p, model_desc: String(val) }))}
                      placeholder="พิมพ์หรือเลือกรุ่นย่อย..."
                      className="w-full"
                      triggerClassName="!border-none !rounded-none !bg-transparent !shadow-none !min-h-[38px] !h-[38px] !py-0 !text-sm"
                      noCreate={false}
                    />
                  </div>
                  <button type="button" onClick={onOpenModelModal} className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600">
                    <TbFolder size={16} />
                  </button>
                </div>
              </FormField>

              <FormField label="แบบ">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm h-[38px]">
                  <div className="flex-1 w-0">
                    <InlineCreateSelect
                      options={(models || []).map(m => ({ value: m.model_code, label: m.model_code }))}
                      value={vehicleForm.type_code || ''}
                      onChange={(val) => setVehicleForm(p => ({ ...p, type_code: String(val) }))}
                      placeholder="พิมพ์หรือระบุแบบ..."
                      className="w-full"
                      triggerClassName="!border-none !rounded-none !bg-transparent !shadow-none !min-h-[38px] !h-[38px] !py-0 !text-sm"
                      noCreate={false}
                    />
                  </div>
                  <button type="button" onClick={onOpenModelModal} className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600">
                    <TbFolder size={16} />
                  </button>
                </div>
              </FormField>

              <FormField label="ปีที่ผลิต">
                <div className="h-[38px]">
                  <InlineCreateSelect
                    options={yearOptions}
                    value={vehicleForm.manufacture_year ? String(vehicleForm.manufacture_year) : String(currentYear)}
                    onChange={(val) => setVehicleForm(p => ({ ...p, manufacture_year: Number(val) }))}
                    placeholder="เลือกปี..."
                    noCreate={true}
                    className="w-full"
                    triggerClassName="!min-h-[38px] !h-[38px] !py-0 !text-sm"
                  />
                </div>
              </FormField>

              <FormField label="สี" required>
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm h-[38px]">
                  <div className="flex-1 w-0">
                    <InlineCreateSelect
                      options={(colors || []).map(c => ({ value: c.color_name, label: c.color_name }))}
                      value={vehicleForm.color || ''}
                      onChange={(val) => setVehicleForm(p => ({ ...p, color: String(val) }))}
                      placeholder="พิมพ์หรือเลือกสี..."
                      className="w-full"
                      triggerClassName="!border-none !rounded-none !bg-transparent !shadow-none !min-h-[38px] !h-[38px] !py-0 !text-sm"
                      noCreate={false}
                    />
                  </div>
                  <button type="button" onClick={onOpenColorModal} className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600">
                    <TbFolder size={16} />
                  </button>
                </div>
              </FormField>

              <FormField label="CC">
                <input
                  type="text" inputMode="numeric"
                  list="cc-options"
                  value={vehicleForm.engine_size || ''}
                  onChange={(e) => setVehicleForm(p => ({ ...p, engine_size: Number(e.target.value.replace(/\D/g, '')) }))}
                  placeholder="0 CC"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all text-sm text-right tabular-nums font-normal bg-white"
                />
                <datalist id="cc-options">
                  <option value="110" />
                  <option value="125" />
                  <option value="150" />
                  <option value="160" />
                  <option value="300" />
                  <option value="350" />
                  <option value="750" />
                </datalist>
              </FormField>
        </FormSection>

        <FormSection title="ข้อมูลตัวรถ" cols={3} className="mt-8">
              <FormField label="เลขตัวถัง" required error={chassisStatus === 'duplicate-unsold' ? '⚠️ เลขตัวถังนี้มีอยู่ในระบบและยังไม่ได้ขาย' : undefined}>
                <input
                  type="text"
                  value={vehicleForm.chassis_no}
                  onChange={(e) => setVehicleForm(p => ({ ...p, chassis_no: e.target.value.toUpperCase() }))}
                  onBlur={onChassisBlur}
                  placeholder="ระบุเลขตัวถัง..."
                  className={`w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all text-sm uppercase tracking-widest font-normal bg-white ${chassisClass}`}
                />
                {chassisStatus === 'duplicate-sold' && (
                  <BodyText as="p" className="text-sm font-medium text-amber-600 mt-1">ℹ️ เคยดำเนินการขายไปแล้ว — รับเข้าใหม่ได้</BodyText>
                )}
              </FormField>

              <FormField label="เลขเครื่อง" required error={engineStatus === 'duplicate-unsold' ? '⚠️ เลขเครื่องนี้มีอยู่ในสต็อกแล้ว' : undefined}>
                <input
                  type="text"
                  value={vehicleForm.engine_no}
                  onChange={(e) => setVehicleForm(p => ({ ...p, engine_no: e.target.value.toUpperCase() }))}
                  onBlur={onEngineBlur}
                  placeholder="ระบุเลขเครื่อง..."
                  className={`w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all text-sm uppercase tracking-widest font-normal bg-white ${engineClass}`}
                />
                {engineStatus === 'duplicate-sold' && (
                  <BodyText as="p" className="text-sm font-medium text-amber-600 mt-1">ℹ️ เคยขายไปแล้ว — รับเข้าใหม่ได้</BodyText>
                )}
              </FormField>

              <FormField label="ทะเบียนรถ (ถ้ามี)">
                <input
                  type="text"
                  value={vehicleForm.license_plate}
                  onChange={(e) => setVehicleForm(p => ({ ...p, license_plate: e.target.value }))}
                  placeholder="ระบุเลขทะเบียน..."
                  readOnly
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none transition-all text-sm font-normal bg-slate-50 text-slate-500 cursor-default"
                />
              </FormField>
              
              <FormField label="เลขไมล์">
                <input
                  type="text" inputMode="numeric"
                  value={vehicleForm.mileage || ''}
                  onChange={(e) => setVehicleForm(p => ({ ...p, mileage: Number(e.target.value.replace(/\D/g, '')) }))}
                  placeholder="0 KM"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 outline-none transition-all text-sm text-right tabular-nums font-normal bg-white"
                />
              </FormField>

              <FormField label="หมายเหตุรายละเอียดเพิ่มเติม" colSpan={2}>
                <textarea
                  rows={2}
                  value={vehicleForm.remark}
                  onChange={(e) => setVehicleForm(p => ({ ...p, remark: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all resize-none h-[42px]"
                  placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับตัวรถ..."
                />
              </FormField>
        </FormSection>

        <FormSection title="สถานะรถและราคา" cols={3} className="mt-8">
              <FormField label="สถานที่เก็บรถ">
                <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm h-[38px]">
                  <div className="flex-1 w-0">
                    <InlineCreateSelect
                      options={(storages || []).map(s => ({ value: s.warehouse_code, label: `[${s.warehouse_code}] ${s.warehouse_name}` }))}
                      value={vehicleForm.location || ''}
                      onChange={(val) => setVehicleForm(p => ({ ...p, location: String(val) }))}
                      placeholder="พิมพ์หรือเลือกสถานที่เก็บ..."
                      className="w-full"
                      triggerClassName="!border-none !rounded-none !bg-transparent !shadow-none !min-h-[38px] !h-[38px] !py-0 !text-sm"
                      noCreate={false}
                    />
                  </div>
                  <button type="button" onClick={onOpenStorageModal} className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600">
                    <TbFolder size={16} />
                  </button>
                </div>
              </FormField>



              <FormField label="ประเภทสินค้า">
                <div className="h-[38px]">
                  <InlineCreateSelect
                    options={sourceOptions.filter(o => o.value).map(o => ({ value: o.value, label: o.label }))}
                    value={vehicleForm.source_from || 'พร้อมขาย'}
                    onChange={(val) => setVehicleForm(p => ({ ...p, source_from: String(val) }))}
                    placeholder="เลือกประเภทสินค้า..."
                    noCreate={true}
                    className="w-full"
                    triggerClassName="!min-h-[38px] !h-[38px] !py-0 !text-sm"
                  />
                </div>
              </FormField>

              <FormField label="ราคาขายรวม VAT">
                <div className="relative">
                  <input
                    type="number" step="0.01" inputMode="decimal"
                    value={vehicleForm.sale_price_vat || ''}
                    onChange={(e) => setVehicleForm(p => ({ ...p, sale_price_vat: parseFloat(e.target.value) || 0 }))}
                    placeholder="0.00"
                    className="w-full px-3 py-2 pr-14 rounded-lg border focus:ring-2 outline-none transition-all text-sm text-right tabular-nums font-normal text-primary-700 bg-primary-50/50 border-primary-200 focus:border-primary-500 focus:ring-primary-500/10 h-[38px]"
                  />
                  <BodyText as="span" className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-medium text-primary-600 opacity-70 uppercase pointer-events-none">THB</BodyText>
                </div>
              </FormField>


              
              {condition === 'รถมือสอง' && (
                <FormField label="การประเมินสภาพ (Grade)" colSpan={2}>
                  <div className="grid grid-cols-2 gap-3 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                    <FormField label="สภาพรับเข้า (IN)">
                      <select value={vehicleForm.receive_condition || ''} onChange={(e) => setVehicleForm(p => ({ ...p, receive_condition: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:border-indigo-500 outline-none bg-white font-normal transition-all cursor-pointer appearance-none">
                        <option value="">-</option>
                        <option value="A+">A+</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                      </select>
                    </FormField>
                    <FormField label="สภาพปัจจุบัน (OUT)">
                      <select value={vehicleForm.current_status || ''} onChange={(e) => setVehicleForm(p => ({ ...p, current_status: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-indigo-200 text-xs focus:border-indigo-500 outline-none bg-indigo-50/50 font-normal text-indigo-700 transition-all cursor-pointer appearance-none">
                        <option value="">-</option>
                        <option value="A+">A+</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                      </select>
                    </FormField>
                  </div>
                </FormField>
              )}
        </FormSection>

        <div className="mt-8 pt-4 z-10 border-t border-slate-200 flex items-center justify-end gap-4 shrink-0 w-full">
          {editingVehicleId && (
            <Button variant="outline" size="lg" onClick={onCancelEditVehicle} className="w-40">
              ยกเลิกการแก้ไข
            </Button>
          )}
          <Button 
            variant={editingVehicleId ? 'success' : 'primary'} 
            size="lg" 
            icon={editingVehicleId ? TbCheck : TbPlus} 
            onClick={onAddVehicle} 
            disabled={!vehicleForm.chassis_no || !vehicleForm.engine_no || chassisStatus === 'duplicate-unsold' || engineStatus === 'duplicate-unsold'} 
            className="w-64 justify-center"
          >
            {editingVehicleId ? 'บันทึกการแก้ไขข้อมูล' : 'เพิ่มรถลงในรายการรับเข้า'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VehicleFormSections;
