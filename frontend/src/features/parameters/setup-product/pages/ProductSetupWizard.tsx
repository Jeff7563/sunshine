import React from "react";
import { createPortal } from "react-dom";
import { FaBoxOpen, FaXmark, FaChevronDown } from "react-icons/fa6";
import { TbFilter, TbX } from "react-icons/tb";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import SearchFilter from "@/components/setup/SearchFilter";
import SegmentedControl from "@/components/forms/SegmentedControl";
import ActionButtons from "@/components/setup/ActionButtons";
import NotifySave from "@/components/notifysave/NotifySave";
import StatusBadge from "@/components/data-display/StatusBadge";
import ProductListFilterDrawer from "@/features/parameters/setup-product/components/ProductListFilterDrawer";
import {
  useProductSetupWizardPage,
  type ProductSetupItem,
} from '@/regionAPI/pd/controller';
import { useVatConfig } from '@/regionAPI/vat';

export interface ProductSetupWizardProps {
  // ใช้ตอนฝังเป็น popup จากหน้าอื่น (เช่น /stock/receive ตอนนำเข้า Excel เจอ ยี่ห้อ/รุ่น/สี ที่ยังไม่มีในระบบ)
  // auto-select แบรนด์ให้ ไม่ auto เปิด quick add — ผู้ใช้กด +เพิ่ม เองตามปกติ
  initialBrandName?: string;
}

const ProductSetupWizard: React.FC<ProductSetupWizardProps> = ({
  initialBrandName,
}) => {
  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    setFormData,
    updateField,
    pagination,
    activeModal,
    setActiveModal,
    quickAddForm,
    isSubmitting,
    isOpenColorDropdown,
    colorSearchTerm,
    setColorSearchTerm,
    colorDropdownRef,
    brands,
    productTypes,
    sizes,
    styles,
    segments,
    models,
    submodels,
    searchedColorOptions,
    colors,
    productTypeOptions,
    filteredBrands,
    filteredModels,
    filteredSubmodels,
    listFilters,
    setListFilters,
    resetListFilters,
    listFilterActiveCount,
    isFilterDrawerOpen,
    setIsFilterDrawerOpen,
    listFilterTypeOptions,
    listFilterBrandOptions,
    listFilterModelOptions,
    listFilterSubmodelOptions,
    listFilterColorOptions,
    listFilterStatusOptions,
    handleSubmitForApproval,
    updateQuickAdd,
    handleTypeSelect,
    openQuickAdd,
    handleQuickAddSubmit,
    toggleColorDropdown,
    toggleColorSelection,
    getSelectedColorsLabel,
    getModalTitle,
    handleClearForm,
    handleEditItem,
    getApprovalStatusLabel,
  } = useProductSetupWizardPage({ initialBrandName });

  // อัตรา VAT จากหน้า setup-vat (vat_config) — แสดงทุกอัตราที่ active ให้เลือกว่าจะใช้ตัวไหนคำนวณ
  const { data: vatConfigs } = useVatConfig();
  const vatRateOptions = React.useMemo(() => {
    const rates = vatConfigs.filter((v) => v.is_active).map((v) => Number(v.rate));
    return rates.length > 0 ? Array.from(new Set(rates)).sort((a, b) => a - b) : [7];
  }, [vatConfigs]);
  const [selectedVatRate, setSelectedVatRate] = React.useState<number | null>(null);
  const vatRate = selectedVatRate ?? vatRateOptions[0] ?? 7;

  // ค่าที่คำนวณให้แสดงทศนิยม 2 ตำแหน่งเสมอ เช่น 107.00
  const round2 = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
  const priceWithVat = (price: string, rate: number) => {
    const n = Number(price);
    return price !== "" && Number.isFinite(n) ? round2(n * (1 + rate / 100)) : "";
  };
  // กรอกราคาก่อน VAT → คำนวณราคารวม VAT ให้อัตโนมัติ (และกลับกัน) — ช่องที่ถูกคำนวณยังแก้ทับเองได้
  const handleSellingPriceChange = (val: string) => {
    updateField("selling_price", val);
    updateField("selling_price_vat", priceWithVat(val, vatRate));
  };
  const handleSellingPriceVatChange = (val: string) => {
    updateField("selling_price_vat", val);
    const priceVat = Number(val);
    updateField(
      "selling_price",
      val !== "" && Number.isFinite(priceVat) ? round2(priceVat / (1 + vatRate / 100)) : "",
    );
  };
  // เปลี่ยนอัตรา → คำนวณราคารวม VAT ใหม่จากราคาก่อน VAT ที่กรอกไว้
  const handleSelectVatRate = (rate: number) => {
    setSelectedVatRate(rate);
    if (formData.selling_price !== "") {
      updateField("selling_price_vat", priceWithVat(formData.selling_price, rate));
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
            value={formData.type_id}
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
                // สีผูกกับยี่ห้อ — เปลี่ยนยี่ห้อต้องล้างสีที่เลือกไว้ ไม่งั้นสีของยี่ห้อเก่าติดไปกับสินค้า
                color_ids: [],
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
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-0.5">
                          {searchedColorOptions.map((c) => {
                            const isChecked = formData.color_ids.includes(c.id);
                            return (
                              <label
                                key={c.id}
                                className="flex items-center gap-2 px-2.5 py-2 rounded text-sm hover:bg-slate-50 cursor-pointer select-none min-w-0"
                                title={c.name}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleColorSelection(c.id)}
                                  className="w-4 h-4 shrink-0 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                                />
                                <span
                                  className={`font-medium truncate ${isChecked ? "text-primary-600 font-semibold" : "text-gray-700"}`}
                                >
                                  {c.name}
                                </span>
                              </label>
                            );
                          })}
                        </div>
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
            onChange={(val) => handleSellingPriceChange(String(val))}
            type="number"
          />
          <div className="space-y-2">
            <FormInput
              label={`ราคาขายสด (บาท) รวม VAT ${vatRate}%`}
              placeholder="0.00"
              value={formData.selling_price_vat}
              onChange={(val) => handleSellingPriceVatChange(String(val))}
              type="number"
            />
            {/* อัตรา VAT จาก vat_config — เลือกตัวที่ใช้คำนวณ */}
            <div className="flex flex-wrap gap-2">
              {vatRateOptions.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => handleSelectVatRate(rate)}
                  className={`flex-1 min-w-[50px] py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                    vatRate === rate
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-100'
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {rate}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={handleClearForm}
          onSubmit={handleSubmitForApproval}
          formData={formData}
          onBeforeSubmit={() => {
            // จัดข้อมูลให้อ่านง่ายใน modal ยืนยัน: ตัด id ภายใน/สถานะออก และแปลง color_ids เป็นชื่อสี
            const {
              approval_status: _approvalStatus,
              color_ids,
              type_id: _typeId,
              brand_id: _brandId,
              model_id: _modelId,
              submodel_id: _submodelId,
              size_id: _sizeId,
              style_id: _styleId,
              segment_id: _segmentId,
              ...rest
            } = formData;
            const colorNames = (color_ids as number[])
              .map((id) => colors.find((c) => c.id === id)?.name)
              .filter(Boolean)
              .join(', ');
            return { ...rest, color_names: colorNames };
          }}
          disabled={isSubmitting}
          submitLabel={
            editingId !== null ? "ส่งขออนุมัติ" : "บันทึกเพื่อรออนุมัติ"
          }
          confirmTitle="ยืนยันส่งขออนุมัติ"
          confirmDescription="ข้อมูลจะถูกส่งไปรออนุมัติจาก CEO หลังจากยืนยันแล้วจะไม่สามารถแก้ไขได้จนกว่าจะได้รับผลอนุมัติ"
        />
      </FormSection>

      <DashboardMainTable<ProductSetupItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaBoxOpen}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={
          searchTerm || listFilterActiveCount > 0
            ? "ไม่พบข้อมูลที่ตรงกับเงื่อนไข"
            : "ไม่พบข้อมูล"
        }
        headerActions={
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto items-stretch sm:items-center">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา แบรนด์, รุ่น, สี, ราคา..."
            />
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(true)}
              className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-[13px] font-medium hover:bg-slate-50 hover:text-primary-600 transition-colors shadow-sm"
            >
              <TbFilter size={17} />
              <span>ตัวกรอง</span>
              {listFilterActiveCount > 0 && (
                <span className="bg-primary-500 text-white text-[10px] min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1 font-semibold">
                  {listFilterActiveCount}
                </span>
              )}
            </button>
            {listFilterActiveCount > 0 && (
              <button
                type="button"
                onClick={resetListFilters}
                className="shrink-0 flex items-center justify-center gap-1 px-2 py-2 text-slate-500 hover:text-rose-600 text-[13px] font-medium transition-colors"
                title="ล้างตัวกรอง"
              >
                <TbX size={16} />
                <span>ล้าง</span>
              </button>
            )}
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

      <ProductListFilterDrawer
        open={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        filters={listFilters}
        onChange={setListFilters}
        onReset={resetListFilters}
        typeOptions={listFilterTypeOptions}
        brandOptions={listFilterBrandOptions}
        modelOptions={listFilterModelOptions}
        submodelOptions={listFilterSubmodelOptions}
        colorOptions={listFilterColorOptions}
        statusOptions={listFilterStatusOptions}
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
                          label: t.pd_product_type_name,
                          value: t.pd_product_type_id,
                        })),
                      ]}
                    />
                  )}

                  {activeModal === "color" && (
                    <FormInput
                      type="select"
                      label="ยี่ห้อ (Brand)"
                      required
                      value={formData.brand_id || ""}
                      onChange={(val) =>
                        updateField("brand_id", val === "" ? 0 : Number(val))
                      }
                      options={[
                        { label: "-- เลือกยี่ห้อ --", value: "" },
                        ...brands.map((b) => ({ label: b.name, value: b.id })),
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
