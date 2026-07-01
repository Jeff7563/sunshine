import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { FaXmark, FaCar } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import { LookupInput, SectionTitle } from '@/components';
import type { VehicleItem } from '@/regionAPI/sl/pageHooks/sales-tools/types';
import { INITIAL_VEHICLE_ITEM } from '@/regionAPI/sl/pageHooks/sales-tools/types';

type BrandItem = { brand_id: string; brand_name: string };
type ModelItem = { model_id: string; model_name: string };
type CcItem = { cc_id: string; cc_value: string };
type StyleItem = { style_id: string; style_name: string };
type ColorItem = { color_id: string; color_name: string };
type BranchItem = { branch_id: string; branch_name: string };

interface VehiclePropertyModalProps {
  open: boolean;
  vehicle: VehicleItem | null;
  onClose: () => void;
  readOnly?: boolean;
  onSave?: (vehicle: VehicleItem) => void;
}

const VehiclePropertyModal = ({
  open,
  vehicle,
  onClose,
  readOnly = false,
  onSave,
}: VehiclePropertyModalProps) => {
  const [formData, setFormData] = useState<VehicleItem>(
    vehicle ?? { id: 0, ...INITIAL_VEHICLE_ITEM },
  );

  useEffect(() => {
    if (open && vehicle) {
      setFormData(vehicle);
    } else if (open && !vehicle) {
      setFormData({ id: 0, ...INITIAL_VEHICLE_ITEM });
    }
  }, [open, vehicle]);

  if (!open) return null;

  const updateField = <K extends keyof VehicleItem>(
    field: K,
    value: VehicleItem[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (onSave) onSave(formData);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[9990] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-gray-950/80 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-primary-500 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-gray-900 rounded-lg border border-gray-800">
              <FaCar className="text-primary-500" size={24} />
            </div>
            <div>
              <SectionTitle as="h3" className="text-xl font-semibold text-white tracking-tight">
                รายละเอียดทรัพย์สิน
              </SectionTitle>
              <p className="text-sm text-gray-400 mt-0.5">
                {formData.chassis_number
                  ? `เลขตัวถัง: ${formData.chassis_number}`
                  : "ข้อมูลรายละเอียดยานพาหนะ"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white hover:bg-gray-900 rounded-xl"
          >
            <FaXmark size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          <div>
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full" />
              ข้อมูลยานพาหนะและเครื่องยนต์
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {readOnly ? (
                <FormInput
                  label="ยี่ห้อ"
                  value={
                    formData.brand_name
                      ? `${formData.brand_id} - ${formData.brand_name}`
                      : ""
                  }
                  onChange={() => {}}
                  readOnly
                />
              ) : (
                <LookupInput
                  label="ยี่ห้อ"
                  placeholder="เลือกยี่ห้อ..."
                  value={formData.brand_id}
                  displayValue={
                    formData.brand_name
                      ? `${formData.brand_id} - ${formData.brand_name}`
                      : ""
                  }
                  onChange={(v) => updateField("brand_id", v)}
                  onSelect={(item) => {
                    const b = item as BrandItem;
                    updateField("brand_id", b.brand_id);
                    updateField("brand_name", b.brand_name);
                  }}
                  lookupColumns={[
                    { key: "brand_id", label: "รหัส", width: "30%" },
                    { key: "brand_name", label: "ยี่ห้อ", width: "70%" },
                  ]}
                  lookupData={[]}
                  lookupTitle="เลือกยี่ห้อ"
                  selectOnRowClick
                />
              )}

              {readOnly ? (
                <FormInput
                  label="รุ่น"
                  value={
                    formData.model_name
                      ? `${formData.model_id} - ${formData.model_name}`
                      : ""
                  }
                  onChange={() => {}}
                  readOnly
                />
              ) : (
                <LookupInput
                  label="รุ่น"
                  placeholder="เลือกรุ่น..."
                  value={formData.model_id}
                  displayValue={
                    formData.model_name
                      ? `${formData.model_id} - ${formData.model_name}`
                      : ""
                  }
                  onChange={(v) => updateField("model_id", v)}
                  onSelect={(item) => {
                    const m = item as ModelItem;
                    updateField("model_id", m.model_id);
                    updateField("model_name", m.model_name);
                  }}
                  lookupColumns={[
                    { key: "model_id", label: "รหัส", width: "30%" },
                    { key: "model_name", label: "รุ่น", width: "70%" },
                  ]}
                  lookupData={[]}
                  lookupTitle="เลือกรุ่น"
                  selectOnRowClick
                />
              )}

              {readOnly ? (
                <FormInput
                  label="ขนาด ซีซี"
                  value={formData.cc_name ? `${formData.cc_name} CC` : ""}
                  onChange={() => {}}
                  readOnly
                />
              ) : (
                <LookupInput
                  label="ขนาด ซีซี"
                  placeholder="เลือกขนาด CC..."
                  value={formData.cc_id}
                  displayValue={
                    formData.cc_name ? `${formData.cc_name} CC` : ""
                  }
                  onChange={(v) => updateField("cc_id", v)}
                  onSelect={(item) => {
                    const c = item as CcItem;
                    updateField("cc_id", c.cc_id);
                    updateField("cc_name", c.cc_value);
                  }}
                  lookupColumns={[
                    { key: "cc_id", label: "รหัส", width: "30%" },
                    { key: "cc_value", label: "ซีซี", width: "70%" },
                  ]}
                  lookupData={[]}
                  lookupTitle="เลือกขนาด CC"
                  selectOnRowClick
                />
              )}

              {readOnly ? (
                <FormInput
                  label="แบบ (Style)"
                  value={
                    formData.style_name
                      ? `${formData.style_id} - ${formData.style_name}`
                      : ""
                  }
                  onChange={() => {}}
                  readOnly
                />
              ) : (
                <LookupInput
                  label="แบบ (Style)"
                  placeholder="เลือกแบบ..."
                  value={formData.style_id}
                  displayValue={
                    formData.style_name
                      ? `${formData.style_id} - ${formData.style_name}`
                      : ""
                  }
                  onChange={(v) => updateField("style_id", v)}
                  onSelect={(item) => {
                    const s = item as StyleItem;
                    updateField("style_id", s.style_id);
                    updateField("style_name", s.style_name);
                  }}
                  lookupColumns={[
                    { key: "style_id", label: "รหัส", width: "30%" },
                    { key: "style_name", label: "แบบ", width: "70%" },
                  ]}
                  lookupData={[]}
                  lookupTitle="เลือกแบบ"
                  selectOnRowClick
                />
              )}

              {readOnly ? (
                <FormInput
                  label="สี"
                  value={
                    formData.color_name
                      ? `${formData.color_id} - ${formData.color_name}`
                      : ""
                  }
                  onChange={() => {}}
                  readOnly
                />
              ) : (
                <LookupInput
                  label="สี"
                  placeholder="เลือกสี..."
                  value={formData.color_id}
                  displayValue={
                    formData.color_name
                      ? `${formData.color_id} - ${formData.color_name}`
                      : ""
                  }
                  onChange={(v) => updateField("color_id", v)}
                  onSelect={(item) => {
                    const c = item as ColorItem;
                    updateField("color_id", c.color_id);
                    updateField("color_name", c.color_name);
                  }}
                  lookupColumns={[
                    { key: "color_id", label: "รหัส", width: "30%" },
                    { key: "color_name", label: "สี", width: "70%" },
                  ]}
                  lookupData={[]}
                  lookupTitle="เลือกสี"
                  selectOnRowClick
                />
              )}

              <FormInput
                label="เลขเครื่องยนต์"
                placeholder="กรอกเลขเครื่องยนต์"
                value={formData.engine_number}
                onChange={(v) => updateField("engine_number", v as string)}
                readOnly={readOnly}
              />
            </div>
          </div>

          {/* Section 2: System Status */}
          <div className="pb-4 border-b border-gray-100">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full" />
              สถานะในระบบ
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FormInput
                label="สถานะ"
                value={formData.condition === "N" ? "ใหม่ (N)" : "มือสอง (O)"}
                onChange={(v) => updateField("key_number", v as string)}
                readOnly={readOnly}
              />

              {readOnly ? (
                <FormInput
                  label="สาขา"
                  value={
                    formData.branch_name
                      ? `${formData.branch_id} - ${formData.branch_name}`
                      : ""
                  }
                  onChange={() => {}}
                  readOnly
                />
              ) : (
                <LookupInput
                  label="สาขา"
                  placeholder="เลือกสาขา..."
                  value={formData.branch_id}
                  displayValue={
                    formData.branch_name
                      ? `${formData.branch_id} - ${formData.branch_name}`
                      : ""
                  }
                  onChange={(v) => updateField("branch_id", v)}
                  onSelect={(item) => {
                    const b = item as BranchItem;
                    updateField("branch_id", b.branch_id);
                    updateField("branch_name", b.branch_name);
                  }}
                  lookupColumns={[
                    { key: "branch_id", label: "รหัส", width: "30%" },
                    { key: "branch_name", label: "ชื่อสาขา", width: "70%" },
                  ]}
                  lookupData={[]}
                  lookupTitle="เลือกสาขา"
                  selectOnRowClick
                />
              )}
            </div>
          </div>

          {/* Section 3: Additional Info */}
          <div>
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full" />
              ข้อมูลเพิ่มเติม
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <FormInput
                label="เลขตัวถัง"
                placeholder="กรอกเลขตัวถัง"
                value={formData.chassis_number}
                onChange={(v) => updateField("chassis_number", v as string)}
                readOnly={readOnly}
              />

              <FormInput
                label="เลขกำกับ"
                placeholder="กรอกเลขกำกับ"
                value={formData.invoice_ref_no}
                onChange={(v) => updateField("invoice_ref_no", v as string)}
                readOnly={readOnly}
              />

              <FormInput
                label="เลขอ้างอิง"
                placeholder="กรอกเลขอ้างอิง"
                value={formData.ref_no}
                onChange={(v) => updateField("ref_no", v as string)}
                readOnly={readOnly}
              />

              <FormInput
                label="เลขอันกุญแจ"
                placeholder="กรอกเลขอันกุญแจ"
                value={formData.key_number}
                onChange={(v) => updateField("key_number", v as string)}
                readOnly={readOnly}
              />

              <FormInput
                label="ราคาขาย"
                placeholder="0.00"
                value={formData.selling_price}
                onChange={(v) =>
                  updateField("selling_price", v === "" ? "" : Number(v))
                }
                type="number"
                readOnly={readOnly}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-2 bg-white shrink-0">
          {readOnly ? (
            <button
              type="button"
              onClick={onClose}
              className="px-10 py-2.5 rounded-xl text-base font-semibold bg-gray-800 hover:bg-gray-700 text-white"
            >
              ปิด
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 text-base font-semibold text-gray-500 hover:bg-gray-100 rounded-xl"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-10 py-2.5 rounded-xl text-base font-semibold bg-primary-500 text-primary-text shadow-lg shadow-primary-200 border border-primary-400"
              >
                บันทึก
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default VehiclePropertyModal;
