import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { FaBoxOpen, FaXmark, FaChevronDown } from "react-icons/fa6";
import { Alert } from "@/utils/sweetalert";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import SegmentedControl from "@/components/forms/SegmentedControl";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import NotifySave from "@/components/notifysave/NotifySave";
import StatusBadge from "@/components/data-display/StatusBadge";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import { usePdProductSubmodel } from "@/regionAPI/pd/pd_product_submodel/hook";
import { usePdProductColor } from "@/regionAPI/pd/pd_product_color/hook";
import { usePdProductSize } from "@/regionAPI/pd/pd_product_size/hook";
import { usePdProductDesignStyle } from "@/regionAPI/pd/pd_product_design_style/hook";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import { usePdProductSegment } from "@/regionAPI/pd/pd_product_setup_segment/hook";

type ProductApprovalStatus = "draft" | "pending" | "approved";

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
  segment_id: number;
  segment_name: string;
  color_ids: number[];
  size_id: number;
  size_name: string;
  cost_price: string;
  selling_price: string;
  selling_price_vat: string;
  approval_status: ProductApprovalStatus;
}

interface ProductSetupItem extends ProductFormData {
  id: number;
  color_names: string;
}

type ModalType =
  | "brand"
  | "model"
  | "submodel"
  | "style"
  | "color"
  | "size"
  | "segment"
  | null;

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
  segment_id: 0,
  segment_name: "",
  color_ids: [],
  size_id: 0,
  size_name: "",
  cost_price: "",
  selling_price: "",
  selling_price_vat: "",
  approval_status: "draft",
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
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [quickAddForm, setQuickAddForm] =
    useState<QuickAddForm>(INITIAL_QUICK_ADD);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpenColorDropdown, setIsOpenColorDropdown] = useState(false);
  const [colorSearchTerm, setColorSearchTerm] = useState("");
  const [listFilterType, setListFilterType] = useState<number>(0);

  const colorDropdownRef = useRef<HTMLDivElement>(null);

  const { data: brands, createBrand } = usePdProductBrand();
  const { data: colors, createColor } = usePdProductColor();
  const filteredColors = useMemo(
    () => colors.filter((c) => c.is_active !== false),
    [colors],
  );
  const searchedColorOptions = useMemo(() => {
    const term = colorSearchTerm.trim().toLowerCase();
    if (!term) return filteredColors;
    return filteredColors.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        (c.remark?.toLowerCase().includes(term) ?? false),
    );
  }, [filteredColors, colorSearchTerm]);
  const { data: sizes, createSize } = usePdProductSize();
  const { data: styles, createDesignStyle } = usePdProductDesignStyle();
  const { data: productTypes } = usePdProductType();
  const { data: segments, createSegment } = usePdProductSegment();

  const activeProductTypes = useMemo(
    () => productTypes.filter((t) => t.is_active !== false),
    [productTypes],
  );

  const productTypeOptions = useMemo(
    () =>
      activeProductTypes.map((t) => ({
        label: t.category_name,
        value: t.category_id,
      })),
    [activeProductTypes],
  );

  const getTypeNameById = (typeId: number) =>
    productTypes.find((t) => t.category_id === typeId)?.category_name ?? "";

  const {
    items,
    setItems,
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    setFormData,
    updateField,
    pagination,
    handleEdit,
    resetForm,
  } = useSetupCrud<ProductSetupItem, ProductFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: [
      "type_name",
      "brand_name",
      "model_name",
      "submodel_name",
      "color_names",
      "cost_price",
      "selling_price",
      "selling_price_vat",
    ],
    toFormData: (item) => {
      const { id: _id, color_names: _colorNames, ...form } = item;
      return form;
    },
    toItem: (form, id) => ({
      id,
      ...form,
      color_names: form.color_ids
        .map((colorId) => colors.find((c) => c.id === colorId)?.name || "")
        .filter(Boolean)
        .join(", "),
    }),
    validate: (form) => {
      if (!form.brand_id) return "กรุณาเลือกแบรนด์";
      if (!form.model_id) return "กรุณาเลือกรุ่นหลัก";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบรายการสินค้านี้?",
    entityLabel: "สินค้า",
    extraFilter: (items) =>
      items.filter((item) => item.type_id === listFilterType),
  });

  const buildItem = (
    form: ProductFormData,
    id: number,
    status: ProductApprovalStatus,
  ): ProductSetupItem => ({
    id,
    ...form,
    approval_status: status,
    color_names: form.color_ids
      .map((colorId) => colors.find((c) => c.id === colorId)?.name || "")
      .filter(Boolean)
      .join(", "),
  });

  const validateForApproval = (form: ProductFormData) => {
    if (!form.brand_id) return "กรุณาเลือกแบรนด์";
    if (!form.model_id) return "กรุณาเลือกรุ่นหลัก";
    return null;
  };

  const handleSave = async (mode: "draft" | "pending") => {
    const isDraft = mode === "draft";

    if (!isDraft) {
      const error = validateForApproval(formData);
      if (error) {
        Alert.warning("ข้อมูลไม่ครบถ้วน", error);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (editingId !== null) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? buildItem(formData, editingId, mode)
              : item,
          ),
        );
      } else {
        const newId = items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
        setItems((prev) => [...prev, buildItem(formData, newId, mode)]);
      }

      if (isDraft) {
        await Alert.success(
          "บันทึกฉบับร่างสำเร็จ",
          "ข้อมูลถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้",
        );
      } else {
        await Alert.success(
          editingId !== null ? "ส่งขออนุมัติสำเร็จ" : "บันทึกและส่งขออนุมัติสำเร็จ",
          "ข้อมูลถูกส่งไปรออนุมัติจาก CEO แล้ว",
        );
      }

      resetForm();
      setFormData({
        ...INITIAL_FORM,
        type_id: listFilterType,
        type_name: getTypeNameById(listFilterType),
      });
    } catch (err) {
      console.error(err);
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => handleSave("draft");
  const handleSubmitForApproval = () => handleSave("pending");

  const { data: models, createModel } = usePdProductModel(
    formData.brand_id || undefined,
  );
  const { data: submodels, createSubmodel } = usePdProductSubmodel(
    formData.model_id || undefined,
  );

  useEffect(() => {
    const firstType = activeProductTypes[0];
    if (!firstType) return;
    setListFilterType((prev) =>
      prev !== 0 ? prev : firstType.category_id,
    );
    if (editingId === null) {
      setFormData((prev) =>
        prev.type_id !== 0
          ? prev
          : {
              ...prev,
              type_id: firstType.category_id,
              type_name: firstType.category_name,
            },
      );
    }
  }, [activeProductTypes, editingId, setFormData]);

  // ปิด Dropdown สีเมื่อคลิกด้านนอกคอมโพเนนต์
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        colorDropdownRef.current &&
        !colorDropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpenColorDropdown(false);
        setColorSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateQuickAdd = (
    key: keyof QuickAddForm,
    value: QuickAddForm[keyof QuickAddForm],
  ) => {
    setQuickAddForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleTypeSelect = (typeId: number) => {
    const typeName = getTypeNameById(typeId);
    setListFilterType(typeId);
    if (editingId !== null) {
      updateField("type_id", typeId);
      updateField("type_name", typeName);
      return;
    }
    setFormData({ ...INITIAL_FORM, type_id: typeId, type_name: typeName });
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
            product_type_id: quickAddForm.product_type_id
              ? Number(quickAddForm.product_type_id)
              : undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case "model":
          if (!formData.brand_id) throw new Error("Please select brand first");
          await createModel({
            brand_id: formData.brand_id,
            model_name: quickAddForm.name,
            model_code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case "submodel":
          if (!formData.model_id) throw new Error("Please select model first");
          await createSubmodel({
            model_id: formData.model_id,
            submodel_name: quickAddForm.name,
            submodel_code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case "color":
          await createColor({
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case "size":
          await createSize({
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case "style":
          await createDesignStyle({
            name: quickAddForm.name,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case "segment":
          await createSegment({
            name: quickAddForm.name,
            code: quickAddForm.code || "",
            is_active: quickAddForm.is_active,
          });
          break;
      }

      Alert.success(
        "เพิ่มข้อมูลสำเร็จ",
        `เพิ่มข้อมูล "${quickAddForm.name}" เรียบร้อยแล้ว`,
      );
      setActiveModal(null);
    } catch (err: any) {
      console.error(err);
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถเพิ่มข้อมูลได้");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredBrands = brands.filter((b) => b.is_active !== false);
  const filteredModels = models.filter((m) => m.is_active !== false);
  const filteredSubmodels = submodels.filter((s) => s.is_active !== false);

  const toggleColorDropdown = () => {
    setIsOpenColorDropdown((prev) => {
      if (prev) setColorSearchTerm("");
      return !prev;
    });
  };

  const toggleColorSelection = (colorId: number) => {
    const isSelected = formData.color_ids.includes(colorId);
    const newIds = isSelected
      ? formData.color_ids.filter((id) => id !== colorId)
      : [...formData.color_ids, colorId];
    updateField("color_ids", newIds);
  };

  const getSelectedColorsLabel = () => {
    if (formData.color_ids.length === 0) return "-- เลือกสี (ติ้กได้หลายสี) --";
    if (formData.color_ids.length === 1) {
      return (
        filteredColors.find((c) => c.id === formData.color_ids[0])?.name ||
        "เลือกแล้ว 1 สี"
      );
    }
    return `เลือกแล้ว ${formData.color_ids.length} สี`;
  };

  const getModalTitle = () => {
    switch (activeModal) {
      case "brand":
        return "เพิ่มแบรนด์ใหม่ (Brand)";
      case "model":
        return "เพิ่มรุ่นหลักใหม่ (Model)";
      case "submodel":
        return "เพิ่มรุ่นย่อยใหม่ (Submodel)";
      case "color":
        return "เพิ่มสีใหม่ (Color)";
      case "size":
        return "เพิ่มขนาดซีซีใหม่ (Size CC)";
      case "style":
        return "เพิ่มดีไซน์ใหม่ (Style)";
      case "segment":
        return "เพิ่มผลิตภัณฑ์โครงสร้างใหม่";
      default:
        return "";
    }
  };

  const handleClearForm = () => {
    resetForm();
    setFormData({
      ...INITIAL_FORM,
      type_id: listFilterType,
      type_name: getTypeNameById(listFilterType),
    });
  };

  const handleEditItem = (item: ProductSetupItem) => {
    if (item.approval_status === "pending") {
      Alert.info(
        "ไม่สามารถแก้ไขได้",
        "รายการนี้อยู่ระหว่างรออนุมัติจาก CEO กรุณารอผลอนุมัติก่อน",
      );
      return;
    }
    if (item.approval_status === "approved") {
      Alert.info(
        "ไม่สามารถแก้ไขได้",
        "รายการนี้ได้รับการอนุมัติแล้ว",
      );
      return;
    }
    setListFilterType(item.type_id);
    handleEdit(item);
  };

  const getApprovalStatusLabel = (status: ProductApprovalStatus) => {
    switch (status) {
      case "draft":
        return "ฉบับร่าง";
      case "pending":
        return "รออนุมัติ";
      case "approved":
        return "อนุมัติแล้ว";
      default:
        return status;
    }
  };

  const columns: ColumnDefinition<ProductSetupItem>[] = [
    {
      header: "ลำดับ",
      key: "id",
      align: "center",
      width: "60px",
      render: (_item, index) =>
        (pagination.currentPage - 1) * (pagination.pageSize ?? 10) + index + 1,
    },
    {
      header: "ประเภท",
      key: "type_name",
      render: (item) => item.type_name || "-",
    },
    { header: "แบรนด์", key: "brand_name" },
    { header: "รุ่นหลัก", key: "model_name" },
    {
      header: "รุ่นย่อย",
      key: "submodel_name",
      render: (item) => item.submodel_name || "-",
    },
    {
      header: "สี",
      key: "color_names",
      render: (item) => item.color_names || "-",
    },
    {
      header: "ราคาต้นทุน",
      key: "cost_price",
      render: (item) => item.cost_price || "-",
    },
    {
      header: "ราคาขาย",
      key: "selling_price",
      render: (item) => item.selling_price || "-",
    },
    {
      header: "สถานะ",
      key: "approval_status",
      align: "center",
      width: "120px",
      render: (item) => (
        <StatusBadge
          status={item.approval_status}
          label={getApprovalStatusLabel(item.approval_status)}
        />
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item) => (
        <ActionButtons onEdit={() => handleEditItem(item)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประกอบสินค้า"
        subtitle="สร้างหรือแก้ไขข้อมูลสินค้าใหม่ (Product Master)"
        icon={FaBoxOpen}
      />

      <FormSection
        id="form-section"
        className="overflow-visible"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        icon={FaBoxOpen}
      >
        <div className="mb-6">
          <SegmentedControl
            label="ประเภทสินค้า"
            options={productTypeOptions}
            value={formData.type_id || listFilterType}
            onChange={handleTypeSelect}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FormInput
            type="select"
            label="แบรนด์ (Brand)"
            value={formData.brand_id || ""}
            onChange={(val) => {
              const id = Number(val);
              setFormData((prev) => ({
                ...prev,
                brand_id: id,
                brand_name: brands.find((b) => b.id === id)?.name || "",
                model_id: 0,
                model_name: "",
                submodel_id: 0,
                submodel_name: "",
              }));
            }}
            onAdd={() => openQuickAdd("brand")}
            options={[
              { label: "-- เลือกแบรนด์ --", value: "" },
              ...filteredBrands.map((b) => ({ label: b.name, value: b.id })),
            ]}
            required
          />
          <FormInput
            type="select"
            label="ผลิตภัณฑ์โครงสร้าง"
            value={formData.segment_id || ""}
            onChange={(val) => {
              const id = Number(val);
              updateField("segment_id", id);
              updateField(
                "segment_name",
                segments.find((s) => s.id === id)?.name || "",
              );
            }}
            onAdd={() => openQuickAdd("segment")}
            options={[
              { label: "-- เลือกผลิตภัณฑ์โครงสร้าง (ไม่บังคับ) --", value: "" },
              ...segments.map((s) => ({ label: s.name, value: s.id })),
            ]}
          />

          <FormInput
            type="select"
            label="รุ่นหลัก (Model)"
            value={formData.model_id || ""}
            onChange={(val) => {
              const id = Number(val);
              setFormData((prev) => ({
                ...prev,
                model_id: id,
                model_name: models.find((m) => m.id === id)?.name || "",
                submodel_id: 0,
                submodel_name: "",
              }));
            }}
            onAdd={() => openQuickAdd("model")}
            options={[
              {
                label: formData.brand_id
                  ? "-- เลือกรุ่นหลัก --"
                  : "กรุณาเลือกแบรนด์ก่อน",
                value: "",
              },
              ...filteredModels.map((m) => ({ label: m.name, value: m.id })),
            ]}
            disabled={!formData.brand_id}
            required
          />

          <FormInput
            type="select"
            label="รุ่นย่อย (Submodel)"
            value={formData.submodel_id || ""}
            onChange={(val) => {
              const id = Number(val);
              updateField("submodel_id", id);
              updateField(
                "submodel_name",
                submodels.find((s) => s.id === id)?.name || "",
              );
            }}
            onAdd={() => openQuickAdd("submodel")}
            options={[
              {
                label: formData.model_id
                  ? "-- เลือกรุ่นย่อย --"
                  : "กรุณาเลือกรุ่นหลักก่อน",
                value: "",
              },
              ...filteredSubmodels.map((s) => ({
                label: s.name || `ID ${s.id}`,
                value: s.id,
              })),
            ]}
            disabled={!formData.model_id}
          />

          {/* ส่วนการเลือกสีแบบ Custom Multi-select Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-600 leading-tight">
              สี (Color)
            </label>
            <div className="flex gap-2 w-full">
              <div className="flex-1 relative z-10" ref={colorDropdownRef}>
                <div
                  onClick={toggleColorDropdown}
                  className="flex justify-between items-center w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-gray-300 focus:outline-none min-h-[42px]"
                >
                  <span
                    className={
                      formData.color_ids.length === 0
                        ? "text-gray-400"
                        : "text-gray-900"
                    }
                  >
                    {getSelectedColorsLabel()}
                  </span>
                  <FaChevronDown
                    className={`w-3 h-3 text-gray-500 transition-transform shrink-0 ${isOpenColorDropdown ? "rotate-180" : ""}`}
                  />
                </div>

                {isOpenColorDropdown && (
                  <div
                    className="absolute top-[calc(100%+4px)] left-0 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-[100] max-h-72 flex flex-col overflow-hidden"
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    <div className="p-2 border-b border-gray-100 shrink-0">
                      <input
                        type="text"
                        value={colorSearchTerm}
                        onChange={(e) => setColorSearchTerm(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        placeholder="ค้นหาสี..."
                        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                      />
                    </div>
                    <div className="overflow-y-auto p-1 py-1.5 max-h-52">
                      {searchedColorOptions.length === 0 ? (
                        <div className="px-3 py-2 text-xs text-gray-400 text-center">
                          {colorSearchTerm
                            ? "ไม่พบสีที่ค้นหา"
                            : "ไม่มีข้อมูลสี"}
                        </div>
                      ) : (
                        searchedColorOptions.map((c) => {
                          const isChecked = formData.color_ids.includes(c.id);
                          return (
                            <label
                              key={c.id}
                              className="flex items-center gap-2.5 px-3 py-2 rounded text-sm hover:bg-slate-50 cursor-pointer select-none"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleColorSelection(c.id)}
                                className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                              />
                              <span
                                className={`font-medium ${isChecked ? "text-primary-600 font-semibold" : "text-gray-700"}`}
                              >
                                {c.name}
                              </span>
                            </label>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => openQuickAdd("color")}
                className="shrink-0 bg-white hover:bg-primary-50 text-primary-500 border border-primary-200 hover:border-primary-500 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 shadow-sm flex items-center gap-1"
              >
                <span>+ เพิ่ม</span>
              </button>
            </div>
          </div>

          <FormInput
            type="select"
            label="ขนาดซีซี (Size CC)"
            value={formData.size_id || ""}
            onChange={(val) => {
              const id = Number(val);
              updateField("size_id", id);
              updateField(
                "size_name",
                sizes.find((s) => s.id === id)?.name || "",
              );
            }}
            onAdd={() => openQuickAdd("size")}
            options={[
              { label: "-- เลือกขนาด (ไม่บังคับ) --", value: "" },
              ...sizes.map((s) => ({ label: s.name, value: s.id })),
            ]}
          />

          <FormInput
            type="select"
            label="ดีไซน์ (Style)"
            value={formData.style_id || ""}
            onChange={(val) => {
              const id = Number(val);
              updateField("style_id", id);
              updateField(
                "style_name",
                styles.find((s) => s.id === id)?.name || "",
              );
            }}
            onAdd={() => openQuickAdd("style")}
            options={[
              { label: "-- เลือกดีไซน์ (ไม่บังคับ) --", value: "" },
              ...styles.map((s) => ({ label: s.name, value: s.id })),
            ]}
          />

          <FormInput
            label="ราคาต้นทุน (บาท) ก่อน VAT"
            placeholder="0.00"
            value={formData.cost_price}
            onChange={(val) => updateField("cost_price", String(val))}
            type="number"
          />
          <FormInput
            label="ราคาขายสด (บาท) ก่อน VAT"
            placeholder="0.00"
            value={formData.selling_price}
            onChange={(val) => updateField("selling_price", String(val))}
            type="number"
          />
          <FormInput
            label="ราคาขายสด (บาท) รวม VAT 7%"
            placeholder="0.00"
            value={formData.selling_price_vat}
            onChange={(val) => updateField("selling_price_vat", String(val))}
            type="number"
          />
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={handleClearForm}
          onDraft={handleSaveDraft}
          onSubmit={handleSubmitForApproval}
          formData={formData}
          disabled={isSubmitting}
          submitLabel={
            editingId !== null ? "ส่งขออนุมัติ" : "บันทึกเพื่อรออนุมัติ"
          }
          draftLabel="บันทึกฉบับร่าง"
          confirmTitle="ยืนยันส่งขออนุมัติ"
          confirmDescription="ข้อมูลจะถูกส่งไปรออนุมัติจาก CEO หลังจากยืนยันแล้วจะไม่สามารถแก้ไขได้จนกว่าจะได้รับผลอนุมัติ"
          draftConfirmTitle="ตรวจสอบข้อมูลฉบับร่าง"
          draftConfirmDescription="ข้อมูลจะถูกบันทึกเป็นฉบับร่าง สามารถกลับมาแก้ไขหรือกรอกต่อได้ภายหลัง"
        />
      </FormSection>

      <DashboardMainTable<ProductSetupItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaBoxOpen}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto items-stretch sm:items-center">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา แบรนด์, รุ่น, สี, ราคา..."
            />
            </div>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />

      {/* Lightweight Quick Add Modal using Portal */}
      {activeModal &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-neutralTrue-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col relative animate-in zoom-in-95 duration-200 max-h-[90vh]">
              <div className="flex items-center justify-between px-6 py-4 border-b border-neutralTrue-100 bg-neutralTrue-50 rounded-t-xl shrink-0">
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

              <form
                onSubmit={handleQuickAddSubmit}
                className="flex flex-col flex-1 min-h-0"
              >
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {activeModal === "brand" && (
                    <FormInput
                      type="select"
                      label="ประเภทสินค้า (Product Type)"
                      value={quickAddForm.product_type_id}
                      onChange={(val) => updateQuickAdd("product_type_id", val)}
                      options={[
                        { label: "-- เลือกประเภทสินค้า --", value: "" },
                        ...productTypes.map((t) => ({
                          label: t.category_name,
                          value: t.category_id,
                        })),
                      ]}
                    />
                  )}

                  <FormInput
                    label="ชื่อ / รายละเอียด"
                    placeholder="กรอกชื่อที่ต้องการเพิ่ม..."
                    value={quickAddForm.name}
                    onChange={(val) => updateQuickAdd("name", String(val))}
                    required
                  />

                  <FormInput
                    label="รหัสโค้ด (Code)"
                    placeholder="กรอกรหัส (ไม่บังคับ)..."
                    value={quickAddForm.code}
                    onChange={(val) => updateQuickAdd("code", String(val))}
                  />

                  <FormInput
                    label="หมายเหตุ (Remark)"
                    placeholder="กรอกหมายเหตุ (ไม่บังคับ)..."
                    value={quickAddForm.remark}
                    onChange={(val) => updateQuickAdd("remark", String(val))}
                  />

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="isActiveQuickAdd"
                      checked={quickAddForm.is_active}
                      onChange={(e) =>
                        updateQuickAdd("is_active", e.target.checked)
                      }
                      className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                    />
                    <label
                      htmlFor="isActiveQuickAdd"
                      className="text-sm font-semibold text-gray-700 cursor-pointer"
                    >
                      เปิดใช้งานทันที (Active)
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 px-6 py-4 border-t border-neutralTrue-100 bg-neutralTrue-50 rounded-b-xl shrink-0">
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
                    className="px-6 py-2 text-sm font-bold text-white bg-primary-500 hover:bg-primary-600 rounded-lg shadow-sm transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default ProductSetupWizard;
