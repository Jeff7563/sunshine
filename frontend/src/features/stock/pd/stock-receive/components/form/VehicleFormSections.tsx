import type { Dispatch, SetStateAction } from 'react';
import { TbPlus, TbCheck } from 'react-icons/tb';
import { Button, FormField, FormSection } from '@/components';
import { LookupField, InlineCreateSelect } from '@/components/forms';
import type { ReceiveVehicleFormData } from '@/regionAPI/st/st_stock_receive/types';
import { BodyText } from '@/components/data-display/Typography';
import { usePdProductSize } from '@/regionAPI/pd/pd_product_size/queries';
import { GRADE_OPTIONS } from '@/regionAPI/st/st_stock_receive/utils/vehicleGradeOptions';

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: currentYear - 1970 + 2 }, (_, i) => 1970 + i).reverse().map(y => ({ value: y.toString(), label: y.toString() }));

type Props = {
  condition: string;
  vehicleForm: ReceiveVehicleFormData;
  setVehicleForm: Dispatch<SetStateAction<ReceiveVehicleFormData>>;
  editingVehicleId: number | null;
  brands?: any[];
  models?: any[];
  colors?: any[];
  storages?: any[];
  productTypeOptions?: { value: string | number; label: string }[];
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
  showAddButton?: boolean;
};

const VehicleFormSections = ({
  condition, vehicleForm, setVehicleForm, editingVehicleId,
  brands, models, colors, storages, productTypeOptions = [],
  onOpenBrandModal, onOpenModelModal, onOpenColorModal, onOpenStorageModal,
  onAddVehicle, onCancelEditVehicle, onChassisBlur, chassisStatus,
  onEngineBlur, engineStatus, showAddButton = true,
}: Props) => {
  const { data: sizes = [] } = usePdProductSize();
  const ccOptions = sizes.map((s: any) => ({ value: s.size_code || s.name, label: s.size_name || s.name || s.size_code }));

  let chassisClass = 'text-primary-600';
  if (chassisStatus === 'duplicate-unsold') chassisClass = '!border-red-400 focus:!ring-red-400/20';
  else if (chassisStatus === 'duplicate-sold') chassisClass = '!border-amber-400 focus:!ring-amber-400/20';

  let engineClass = 'text-primary-600';
  if (engineStatus === 'duplicate-unsold') engineClass = '!border-red-400 focus:!ring-red-400/20';
  else if (engineStatus === 'duplicate-sold') engineClass = '!border-amber-400 focus:!ring-amber-400/20';

  return (
    <div className="bg-transparent flex flex-col gap-4">
      <div className="relative z-10 pt-2">
      {/* แถว 1–2: สเปกรถ (ซ้าย→ขวา) */}
      <FormSection title="สเปกและรายละเอียด" cols={4} showDivider={false}>
        <FormField label="ยี่ห้อ" required>
          <LookupField
            options={(brands || []).map(b => ({ value: b.name, label: b.name }))}
            value={vehicleForm.brand || ''}
            onChange={(val: any) => setVehicleForm(p => ({ ...p, brand: String(val) }))}
            placeholder="เลือกยี่ห้อ..."
            onClick={onOpenBrandModal}
            hideLabel
          />
        </FormField>

        <FormField label="รุ่นสินค้าย่อย" required>
          <LookupField
            options={(models || []).map(m => ({ value: m.model_name, label: m.model_name }))}
            value={vehicleForm.model_desc || ''}
            onChange={(val: any) => setVehicleForm(p => ({ ...p, model_desc: String(val) }))}
            placeholder="เลือกรุ่น..."
            onClick={onOpenModelModal}
            hideLabel
          />
        </FormField>

        <FormField label="แบบ">
          <LookupField
            options={(models || []).map(m => ({ value: m.model_code, label: m.model_code }))}
            value={vehicleForm.type_code || ''}
            onChange={(val: any) => setVehicleForm(p => ({ ...p, type_code: String(val) }))}
            placeholder="ระบุแบบ..."
            onClick={onOpenModelModal}
            hideLabel
          />
        </FormField>

        <FormField label="ปีที่ผลิต">
          <InlineCreateSelect
            options={yearOptions}
            value={vehicleForm.manufacture_year ? String(vehicleForm.manufacture_year) : String(currentYear)}
            onChange={(val: any) => setVehicleForm(p => ({ ...p, manufacture_year: Number(val) }))}
            placeholder="เลือกปี..."
            noCreate={true}
            triggerClassName="!min-h-[38px] !h-[38px] !py-0 !text-sm"
          />
        </FormField>

        <FormField label="สีรถ" required>
          <LookupField
            options={(colors || []).map(c => ({ value: c.color_name, label: c.color_name }))}
            value={vehicleForm.color || ''}
            onChange={(val: any) => setVehicleForm(p => ({ ...p, color: String(val) }))}
            placeholder="เลือกสี..."
            onClick={onOpenColorModal}
            hideLabel
          />
        </FormField>

        <FormField label="CC">
          <InlineCreateSelect
            options={ccOptions}
            value={vehicleForm.engine_size ? String(vehicleForm.engine_size) : ''}
            onChange={(val: any) => setVehicleForm(p => ({ ...p, engine_size: Number(String(val).replace(/\D/g, '')) }))}
            placeholder="เลือก หรือพิมพ์..."
            noCreate={true}
            triggerClassName="!min-h-[38px] !h-[38px] !py-0 !text-sm !text-right tabular-nums bg-white border border-slate-200"
          />
        </FormField>
      </FormSection>

      {/* แถว 3–4: ข้อมูลตัวรถ (ซ้าย→ขวา) */}
      <FormSection title="ข้อมูลตัวรถ" cols={4}>
        <FormField
          label="เลขตัวถัง"
          required
          error={chassisStatus === 'duplicate-unsold' ? '⚠️ เลขตัวถังนี้มีอยู่ในระบบและยังไม่ได้ขาย' : undefined}
        >
          <input
            type="text"
            value={vehicleForm.chassis_no}
            onChange={(e) => setVehicleForm(p => ({ ...p, chassis_no: e.target.value.toUpperCase() }))}
            onBlur={onChassisBlur}
            placeholder="เลขตัวถัง..."
            className={`w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-0 outline-none transition-all text-sm uppercase tracking-widest font-normal bg-white ${chassisClass}`}
          />
          {chassisStatus === 'duplicate-sold' && (
            <BodyText as="p" className="text-xs font-medium text-amber-600 mt-1">เคยขายแล้ว — รับเข้าใหม่ได้</BodyText>
          )}
        </FormField>

        <FormField
          label="เลขเครื่อง"
          required
          error={engineStatus === 'duplicate-unsold' ? '⚠️ เลขเครื่องนี้มีอยู่ในสต็อกแล้ว' : undefined}
        >
          <input
            type="text"
            value={vehicleForm.engine_no}
            onChange={(e) => setVehicleForm(p => ({ ...p, engine_no: e.target.value.toUpperCase() }))}
            onBlur={onEngineBlur}
            placeholder="เลขเครื่อง..."
            className={`w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-0 outline-none transition-all text-sm uppercase tracking-widest font-normal bg-white ${engineClass}`}
          />
          {engineStatus === 'duplicate-sold' && (
            <BodyText as="p" className="text-xs font-medium text-amber-600 mt-1">เคยขายแล้ว — รับเข้าใหม่ได้</BodyText>
          )}
        </FormField>

        <FormField label="ทะเบียนรถ">
          <input
            type="text"
            value={vehicleForm.license_plate}
            onChange={(e) => setVehicleForm(p => ({ ...p, license_plate: e.target.value }))}
            placeholder="(ถ้ามี)"
            readOnly
            className="w-full px-3 py-2 rounded-lg border border-slate-200 outline-none text-sm font-normal bg-slate-50 text-slate-500 cursor-default"
          />
        </FormField>

        <FormField label="เลขไมล์">
          <input
            type="text"
            inputMode="numeric"
            value={vehicleForm.mileage || ''}
            onChange={(e) => setVehicleForm(p => ({ ...p, mileage: Number(e.target.value.replace(/\D/g, '')) }))}
            placeholder="0 KM"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-0 outline-none transition-all text-sm text-right tabular-nums font-normal bg-white"
          />
        </FormField>

        <FormField label="หมายเหตุ" colSpan={4}>
          <textarea
            rows={1}
            value={vehicleForm.remark}
            onChange={(e) => setVehicleForm(p => ({ ...p, remark: e.target.value }))}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-normal text-slate-800 outline-none bg-white focus:border-primary-500 focus:ring-0 transition-all resize-none overflow-hidden"
            style={{ minHeight: '42px' }}
            placeholder="รายละเอียดเพิ่มเติม..."
          />
        </FormField>
      </FormSection>

      {/* แถว 5: สถานะและราคา (ซ้าย→ขวา) */}
      <FormSection title="สถานะและราคา" cols={4}>
        <FormField label="สถานที่เก็บรถ">
          <LookupField
            options={(storages || []).map(s => ({ value: s.warehouse_code, label: `[${s.warehouse_code}] ${s.warehouse_name}` }))}
            value={vehicleForm.location || ''}
            onChange={(val: any) => setVehicleForm(p => ({ ...p, location: String(val) }))}
            placeholder="เลือกคลัง..."
            onClick={onOpenStorageModal}
            hideLabel
          />
        </FormField>

        <FormField label="กลุ่มประเภทสินค้ารถ">
          <InlineCreateSelect
            options={productTypeOptions}
            value={vehicleForm.source_from || ''}
            onChange={(val: any) => setVehicleForm(p => ({ ...p, source_from: String(val) }))}
            placeholder="เลือกกลุ่ม..."
            noCreate={true}
            triggerClassName="!min-h-[38px] !h-[38px] !py-0 !text-sm !truncate"
          />
        </FormField>

        <FormField label="ราคาขายรวม VAT">
          <div className="relative">
            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              value={vehicleForm.sale_price_vat || ''}
              onChange={(e) => setVehicleForm(p => ({ ...p, sale_price_vat: parseFloat(e.target.value) || 0 }))}
              onBlur={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val)) setVehicleForm(p => ({ ...p, sale_price_vat: parseFloat(val.toFixed(2)) }));
              }}
              placeholder="0.00"
              className="w-full px-3 py-2 pr-14 rounded-lg border focus:ring-0 outline-none transition-all text-sm text-right tabular-nums font-normal text-primary-700 bg-primary-50/50 border-primary-200 focus:border-primary-500"
            />
            <BodyText as="span" className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-medium text-primary-600 opacity-70 uppercase pointer-events-none">
              THB
            </BodyText>
          </div>
        </FormField>

        {condition === 'รถมือสอง' && (
          <>
            <FormField label="สภาพรับเข้า (IN)">
              <select
                value={vehicleForm.receive_condition || ''}
                onChange={(e) => setVehicleForm(p => ({ ...p, receive_condition: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary-500 focus:ring-0 outline-none bg-white font-normal transition-all cursor-pointer appearance-none"
              >
                {GRADE_OPTIONS.map(g => (
                  <option key={g || 'empty'} value={g}>{g || '-'}</option>
                ))}
              </select>
            </FormField>

            <FormField label="สภาพปัจจุบัน (OUT)">
              <select
                value={vehicleForm.current_status || ''}
                onChange={(e) => setVehicleForm(p => ({ ...p, current_status: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-primary-500 focus:ring-0 outline-none bg-white font-normal transition-all cursor-pointer appearance-none"
              >
                {GRADE_OPTIONS.map(g => (
                  <option key={g || 'empty-out'} value={g}>{g || '-'}</option>
                ))}
              </select>
            </FormField>
          </>
        )}
      </FormSection>

      <div className="space-y-4">
        <hr className="border-gray-100" />
        {showAddButton && (
        <div className="flex items-center justify-end gap-3 shrink-0 w-full">
        {editingVehicleId && (
          <Button variant="outline" size="lg" onClick={onCancelEditVehicle} className="min-w-[140px]">
            ยกเลิกการแก้ไข
          </Button>
        )}
        <Button
          variant={editingVehicleId ? 'success' : 'primary'}
          size="lg"
          icon={editingVehicleId ? TbCheck : TbPlus}
          onClick={onAddVehicle}
          disabled={!vehicleForm.chassis_no || !vehicleForm.engine_no || chassisStatus === 'duplicate-unsold' || engineStatus === 'duplicate-unsold'}
          className="min-w-[240px] justify-center"
        >
          {editingVehicleId ? 'บันทึกการแก้ไข' : 'เพิ่มรถลงรายการ'}
        </Button>
        </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default VehicleFormSections;
