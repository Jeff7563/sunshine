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
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-brand-500/10">
            P
          </div>
          <div>
            <span className="font-bold text-neutralTrue-800 tracking-wide text-lg block leading-tight">
              Setup-สินค้า
            </span>
            <p className="text-[10px] text-brand-500 uppercase font-black tracking-widest mt-0.5">
              Product Master
            </p>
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

      <main className="max-w-[1440px] w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-neutralTrue-100 overflow-hidden">
            <nav className="space-y-1">
              {[
                { id: "Specifications", label: "ข้อมูลหลัก" },
                { id: "Attributes", label: "คุณลักษณะ" },
                { id: "Pricing", label: "ข้อมูลราคา" },
              ].map((group) => (
                <div key={group.id} className="mb-5">
                  <p className="text-[11px] font-bold text-neutralTrue-400 uppercase mb-2.5 ml-1 tracking-wider">
                    {group.label}
                  </p>
                  <div className="space-y-1">
                    {STEP_SEQUENCE.filter((s) => s.group === group.id).map(
                      (step) => {
                        const isActive = activeStepId === step.id;
                        const isCompleted =
                          STEP_SEQUENCE.findIndex((s) => s.id === step.id) <
                          activeIndex;

                        return (
                          <button
                            key={step.id}
                            onClick={() => setActiveStepId(step.id)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 group relative ${
                              isActive
                                ? "bg-brand-50 text-brand-500 font-bold border border-brand-100/50 shadow-sm"
                                : "text-neutralTrue-600 hover:bg-neutralTrue-50 hover:text-neutralTrue-900"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 text-[12px] font-black ${
                                  isActive
                                    ? "bg-white border-2 border-brand-500 text-brand-500 ring-4 ring-brand-50"
                                    : isCompleted
                                      ? "bg-brand-500 text-white"
                                      : "bg-white border-2 border-neutralTrue-200 text-neutralTrue-400"
                                }`}
                              >
                                {isCompleted ? (
                                  <FaCheck className="w-3 h-3" />
                                ) : (
                                  STEP_SEQUENCE.indexOf(step) + 1
                                )}
                              </div>
                              <span className="text-[13.5px] tracking-wide truncate">
                                {step.title}
                              </span>
                            </div>
                            {isActive && (
                              <div className="w-1.5 h-1.5 rounded-full bg-brand-500 shadow-[0_0_8px_rgba(249,115,22,0.6)] shrink-0 ml-2"></div>
                            )}
                          </button>
                        );
                      },
                    )}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-[32px] p-6 md:p-8 shadow-sm border border-neutralTrue-100 min-h-[600px] relative overflow-hidden flex flex-col justify-between">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-brand-50/40 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>

            <div>
              {/* Content Header */}
              <div className="relative flex justify-end sm:flex-row sm:items-start gap-4 ">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center justify-center gap-2 bg-white hover:bg-brand-50 border border-neutralTrue-200 hover:border-brand-200 text-neutralTrue-700 hover:text-brand-500 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm active:scale-95 whitespace-nowrap self-start"
                >
                  <FaTableList className="w-3.5 h-3.5" />
                  <span>ดูรายการข้อมูลปัจจุบัน</span>
                </button>
              </div>

              {/* Dynamic Form Content */}
              <div className="mt-8 w-full relative z-10">
                {renderActiveForm(false)}
              </div>
            </div>

            {/* Footer Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 mt-12 border-t border-neutralTrue-100 relative z-10">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  className="text-xs font-bold text-neutralTrue-400 hover:text-neutralTrue-600 transition-colors uppercase tracking-wider py-2 px-1"
                >
                  รีเซ็ตข้อมูล
                </button>

                {activeIndex > 0 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="flex items-center gap-2 text-xs font-bold text-neutralTrue-600 hover:text-neutralTrue-900 transition-all duration-200 py-2.5 px-4 border border-neutralTrue-200 rounded-xl hover:bg-neutralTrue-50 active:scale-95"
                  >
                    <FaArrowLeft className="w-3.5 h-3.5" />
                    <span>ย้อนกลับ</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all duration-200 shadow-md shadow-brand-500/10 active:scale-95"
                >
                  {activeIndex === STEP_SEQUENCE.length - 1 ? (
                    <>
                      <FaCheck className="w-3.5 h-3.5" />
                      <span>เสร็จสิ้น</span>
                    </>
                  ) : (
                    <>
                      <FaCheck className="w-3.5 h-3.5" />
                      <span>บันทึกและถัดไป</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* Modal for View Data */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-neutralTrue-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] w-full max-w-4xl overflow-hidden shadow-2xl border border-neutralTrue-100 flex flex-col max-h-[90vh]">
            <div className="bg-neutralTrue-50/60 px-6 py-4 border-b border-neutralTrue-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-neutralTrue-800 text-lg tracking-tight">
                  รายการข้อมูล {activeStep?.title}
                </h3>
                <p className="text-xs text-neutralTrue-400 font-medium mt-0.5">
                  แสดงข้อมูลรายการปัจจุบันที่จัดเก็บแล้วในระบบ
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-white border border-neutralTrue-200 hover:bg-neutralTrue-100 flex items-center justify-center text-neutralTrue-400 hover:text-neutralTrue-800 transition-all shadow-sm"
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
