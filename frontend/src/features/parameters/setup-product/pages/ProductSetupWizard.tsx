import { SectionTitle, BodyText } from '@/components';
import React, { useState } from "react";
import { FaBoxOpen, FaMotorcycle, FaWrench, FaGift, FaXmark } from "react-icons/fa6";
import { Alert } from "@/utils/sweetalert";
import FormInput from "@/features/parameters/shared/components/FormInput";

// API Hooks
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import { usePdProductSubmodel } from "@/regionAPI/pd/pd_product_submodel/hook";
import { usePdProductColor } from "@/regionAPI/pd/pd_product_color/hook";
import { usePdProductSize } from "@/regionAPI/pd/pd_product_size/hook";
import { usePdProductDesignStyle } from "@/regionAPI/pd/pd_product_design_style/hook";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";

type ProductType = "motorcycle" | "spare_part" | "accessory";
type ModalType = "brand" | "model" | "submodel" | "style" | "color" | "size" | null;

interface ProductFormData {
  type_id: number;
  type_name: string;
  brand_id: number;
  brand_name: string;
  model_id: number;
  model_name: string;
  submodel_id: number;
  submodel_name: string;
  style_id: number;
  style_name: string;
  color_id: number;
  color_name: string;
  size_id: number;
  size_name: string;
  spare_part_grade: string;
  unit_name: string;
}

const INITIAL_FORM: ProductFormData = {
  type_id: 0,
  type_name: "",
  brand_id: 0,
  brand_name: "",
  model_id: 0,
  model_name: "",
  submodel_id: 0,
  submodel_name: "",
  style_id: 0,
  style_name: "",
  color_id: 0,
  color_name: "",
  size_id: 0,
  size_name: "",
  spare_part_grade: "",
  unit_name: "",
};

interface QuickAddForm {
  name: string;
  code: string;
  remark: string;
  is_active: boolean;
  product_type_id: number | "";
}

const INITIAL_QUICK_ADD: QuickAddForm = {
  name: "",
  code: "",
  remark: "",
  is_active: true,
  product_type_id: "",
};

const ProductSetupWizard: React.FC = () => {
  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM);
  const [selectedMainType, setSelectedMainType] = useState<ProductType>("motorcycle");
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [quickAddForm, setQuickAddForm] = useState<QuickAddForm>(INITIAL_QUICK_ADD);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch lookups
  const { data: brands, createBrand } = usePdProductBrand();
  const { data: models, createModel } = usePdProductModel(formData.brand_id || undefined);
  const { data: submodels, createSubmodel } = usePdProductSubmodel(formData.model_id || undefined);
  const { data: colors, createColor } = usePdProductColor();
  const { data: sizes, createSize } = usePdProductSize();
  const { data: styles, createDesignStyle } = usePdProductDesignStyle();
  const { data: productTypes } = usePdProductType();

  const updateField = (key: keyof ProductFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const updateQuickAdd = (key: keyof QuickAddForm, value: any) => {
    setQuickAddForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleTypeSelect = (type: ProductType) => {
    setSelectedMainType(type);
    setFormData(INITIAL_FORM); // Reset form when changing main type
  };

  const handleSave = () => {
    if (!formData.brand_id) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกแบรนด์");
      return;
    }
    console.log("Saving Product:", formData);
    Alert.success("บันทึกสำเร็จ", "ข้อมูลสินค้าถูกบันทึกเรียบร้อยแล้ว (จำลอง)");
    setFormData(INITIAL_FORM);
  };

  const openQuickAdd = (type: ModalType) => {
    setQuickAddForm(INITIAL_QUICK_ADD);
    setActiveModal(type);
  };

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddForm.name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อที่ต้องการเพิ่ม");
      return;
    }

    setIsSubmitting(true);
    try {
      switch (activeModal) {
        case "brand":
          await createBrand({ 
            name: quickAddForm.name, 
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            product_type_id: quickAddForm.product_type_id ? Number(quickAddForm.product_type_id) : undefined,
            is_active: quickAddForm.is_active 
          });
          break;
        case "model":
          if (!formData.brand_id) throw new Error("Please select brand first");
          await createModel({ 
            brand_id: formData.brand_id, 
            model_name: quickAddForm.name,
            model_code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active 
          });
          break;
        case "submodel":
          if (!formData.model_id) throw new Error("Please select model first");
          await createSubmodel({ 
            model_id: formData.model_id, 
            submodel_name: quickAddForm.name,
            submodel_code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active 
          });
          break;
        case "color":
          await createColor({ 
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active
          });
          break;
        case "size":
          await createSize({ 
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active
          });
          break;
        case "style":
          await createDesignStyle({ 
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active
          });
          break;
      }
      
      Alert.success("เพิ่มข้อมูลสำเร็จ", `เพิ่มข้อมูล "${quickAddForm.name}" เรียบร้อยแล้ว`);
      setActiveModal(null);
    } catch (err: any) {
      console.error(err);
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถเพิ่มข้อมูลได้");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter logic
  const filteredBrands = brands.filter((b) => b.is_active !== false);
  const filteredModels = models.filter((m) => m.is_active !== false);
  const filteredSubmodels = submodels.filter((s) => s.is_active !== false);

  const getModalTitle = () => {
    switch (activeModal) {
      case "brand": return "เพิ่มแบรนด์ใหม่ (Brand)";
      case "model": return "เพิ่มรุ่นหลักใหม่ (Model)";
      case "submodel": return "เพิ่มรุ่นย่อยใหม่ (Submodel)";
      case "color": return "เพิ่มสีใหม่ (Color)";
      case "size": return "เพิ่มขนาดซีซีใหม่ (Size CC)";
      case "style": return "เพิ่มดีไซน์ใหม่ (Style)";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-neutralTrue-900 antialiased font-sans">
      {/* ERP Header */}
      <header className="bg-white border-b border-neutralTrue-200 py-3 px-6 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-brand-500 flex items-center justify-center text-white">
            <FaBoxOpen />
          </div>
          <div>
            <h1 className="font-bold text-neutralTrue-800 text-lg leading-tight">ระบบลงทะเบียนสินค้า (Product Master)</h1>
            <p className="text-xs text-neutralTrue-500">สร้างหรือแก้ไขข้อมูลสินค้าใหม่</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setFormData(INITIAL_FORM)} className="px-4 py-2 text-sm font-semibold text-neutralTrue-600 hover:bg-neutralTrue-100 rounded border border-transparent">
            ล้างข้อมูล
          </button>
          <button onClick={handleSave} className="px-5 py-2 text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 rounded shadow-sm transition-colors">
            บันทึกข้อมูล
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        
        {/* Segmented Control for Product Type */}
        <div className="bg-white p-1 rounded-lg border border-neutralTrue-200 inline-flex shadow-sm">
          {[
            { id: "motorcycle", label: "รถจักรยานยนต์", icon: FaMotorcycle },
            { id: "spare_part", label: "อะไหล่", icon: FaWrench },
            { id: "accessory", label: "ของแถม", icon: FaGift },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => handleTypeSelect(type.id as ProductType)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-md text-sm font-bold transition-all ${
                selectedMainType === type.id
                  ? "bg-neutralTrue-900 text-white shadow"
                  : "text-neutralTrue-500 hover:text-neutralTrue-800 hover:bg-neutralTrue-50"
              }`}
            >
              <type.icon />
              {type.label}
            </button>
          ))}
        </div>

        {/* Dense Form Grid */}
        <div className="bg-white rounded-lg border border-neutralTrue-200 shadow-sm overflow-hidden">
          <div className="bg-neutralTrue-50 px-5 py-3 border-b border-neutralTrue-200">
            <h2 className="text-sm font-bold text-neutralTrue-700">รายละเอียดสินค้าพื้นฐาน</h2>
          </div>
          
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-5">
            
            <FormInput
              type="select"
              label="แบรนด์ (Brand)"
              value={formData.brand_id || ""}
              onChange={(val) => {
                const id = Number(val);
                updateField("brand_id", id);
                updateField("brand_name", brands.find(b => b.id === id)?.name || "");
                // Reset children
                updateField("model_id", 0);
                updateField("model_name", "");
                updateField("submodel_id", 0);
                updateField("submodel_name", "");
              }}
              onAdd={() => openQuickAdd("brand")}
              options={[
                { label: "-- เลือกแบรนด์ --", value: "" },
                ...filteredBrands.map(b => ({ label: b.name, value: b.id }))
              ]}
              required
            />

            {(selectedMainType === "motorcycle" || selectedMainType === "spare_part") && (
              <FormInput
                type="select"
                label="รุ่นหลัก (Model)"
                value={formData.model_id || ""}
                onChange={(val) => {
                  const id = Number(val);
                  updateField("model_id", id);
                  updateField("model_name", models.find(m => m.id === id)?.name || "");
                  // Reset child
                  updateField("submodel_id", 0);
                  updateField("submodel_name", "");
                }}
                onAdd={() => openQuickAdd("model")}
                options={[
                  { label: formData.brand_id ? "-- เลือกรุ่นหลัก --" : "กรุณาเลือกแบรนด์ก่อน", value: "" },
                  ...filteredModels.map(m => ({ label: m.name, value: m.id }))
                ]}
                disabled={!formData.brand_id}
                required
              />
            )}

            {selectedMainType === "motorcycle" && (
              <>
                <FormInput
                  type="select"
                  label="รุ่นย่อย (Submodel)"
                  value={formData.submodel_id || ""}
                  onChange={(val) => {
                    const id = Number(val);
                    updateField("submodel_id", id);
                    updateField("submodel_name", submodels.find(s => s.id === id)?.name || "");
                  }}
                  onAdd={() => openQuickAdd("submodel")}
                  options={[
                    { label: formData.model_id ? "-- เลือกรุ่นย่อย --" : "กรุณาเลือกรุ่นหลักก่อน", value: "" },
                    ...filteredSubmodels.map(s => ({ label: s.name || `ID ${s.id}`, value: s.id }))
                  ]}
                  disabled={!formData.model_id}
                />

                <FormInput
                  type="select"
                  label="สี (Color)"
                  value={formData.color_id || ""}
                  onChange={(val) => {
                    const id = Number(val);
                    updateField("color_id", id);
                    updateField("color_name", colors.find(c => c.id === id)?.name || "");
                  }}
                  onAdd={() => openQuickAdd("color")}
                  options={[
                    { label: "-- เลือกสี (ไม่บังคับ) --", value: "" },
                    ...colors.map(c => ({ label: c.name, value: c.id }))
                  ]}
                />

                <FormInput
                  type="select"
                  label="ขนาดซีซี (Size CC)"
                  value={formData.size_id || ""}
                  onChange={(val) => {
                    const id = Number(val);
                    updateField("size_id", id);
                    updateField("size_name", sizes.find(s => s.id === id)?.name || "");
                  }}
                  onAdd={() => openQuickAdd("size")}
                  options={[
                    { label: "-- เลือกขนาด (ไม่บังคับ) --", value: "" },
                    ...sizes.map(s => ({ label: s.name, value: s.id }))
                  ]}
                />

                <FormInput
                  type="select"
                  label="ดีไซน์ (Style)"
                  value={formData.style_id || ""}
                  onChange={(val) => {
                    const id = Number(val);
                    updateField("style_id", id);
                    updateField("style_name", styles.find(s => s.id === id)?.name || "");
                  }}
                  onAdd={() => openQuickAdd("style")}
                  options={[
                    { label: "-- เลือกดีไซน์ (ไม่บังคับ) --", value: "" },
                    ...styles.map(s => ({ label: s.name, value: s.id }))
                  ]}
                />
              </>
            )}

            {selectedMainType === "spare_part" && (
              <FormInput
                type="select"
                label="เกรดอะไหล่ (แท้/เทียบ)"
                required
                value={formData.spare_part_grade}
                onChange={(val) => updateField("spare_part_grade", val)}
                options={[
                  { label: "-- เลือกเกรด --", value: "" },
                  { label: "อะไหล่แท้ (Genuine)", value: "แท้" },
                  { label: "อะไหล่เทียบ (OEM)", value: "เทียบ" },
                ]}
              />
            )}

            {selectedMainType === "accessory" && (
              <FormInput
                label="หน่วยนับ (Unit)"
                placeholder="เช่น ชิ้น, อัน, กล่อง"
                value={formData.unit_name}
                onChange={(val) => updateField("unit_name", val)}
                required
              />
            )}
          </div>
        </div>

      </main>

      {/* Lightweight Quick Add Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-neutralTrue-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col relative animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutralTrue-100 bg-neutralTrue-50 rounded-t-xl">
              <h3 className="font-bold text-lg text-neutralTrue-800">
                {getModalTitle()}
              </h3>
              <button 
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-neutralTrue-200 text-neutralTrue-500 transition-colors"
              >
                <FaXmark className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <form onSubmit={handleQuickAddSubmit} className="space-y-4">
                
                {activeModal === "brand" && (
                  <FormInput
                    type="select"
                    label="ประเภทสินค้า (Product Type)"
                    value={quickAddForm.product_type_id}
                    onChange={(val) => updateQuickAdd("product_type_id", val)}
                    options={[
                      { label: "-- เลือกประเภทสินค้า --", value: "" },
                      ...productTypes.map(t => ({ label: t.category_name, value: t.category_id }))
                    ]}
                  />
                )}

                <FormInput
                  label="ชื่อ / รายละเอียด"
                  placeholder="กรอกชื่อที่ต้องการเพิ่ม..."
                  value={quickAddForm.name}
                  onChange={(val) => updateQuickAdd("name", val)}
                  required
                />

                <FormInput
                  label="รหัสโค้ด (Code)"
                  placeholder="กรอกรหัส (ไม่บังคับ)..."
                  value={quickAddForm.code}
                  onChange={(val) => updateQuickAdd("code", val)}
                />

                <FormInput
                  label="หมายเหตุ (Remark)"
                  placeholder="กรอกหมายเหตุ (ไม่บังคับ)..."
                  value={quickAddForm.remark}
                  onChange={(val) => updateQuickAdd("remark", val)}
                />

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="isActiveQuickAdd"
                    checked={quickAddForm.is_active}
                    onChange={(e) => updateQuickAdd("is_active", e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
                  />
                  <label htmlFor="isActiveQuickAdd" className="text-sm font-semibold text-gray-700 cursor-pointer">
                    เปิดใช้งานทันที (Active)
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 text-sm font-bold text-neutralTrue-600 hover:bg-neutralTrue-100 rounded-lg transition-colors"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2 text-sm font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-lg shadow-sm transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default ProductSetupWizard;
