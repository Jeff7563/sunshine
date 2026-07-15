import { FaPencil, FaEye } from "react-icons/fa6";
import { useState } from "react";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable, InlineCreateSelect } from "@/components";
import NotifySave from "@/components/notifysave/NotifySave";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import ActionButtons from "@/components/setup/ActionButtons";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/queries";
import type { PdProductTypeUpsertPayload } from "@/regionAPI/pd/pd_product_type/types";
import type { PdProductBrandViewModel } from "@/regionAPI/pd/pd_product_brand/types";
import { Alert } from "@/utils/alerts/sweetalert";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";
import { useProductBrandPage } from "@/regionAPI/pd/pd_product_brand/controller";

interface BrandSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const BrandSetup = ({
  hideTable = false,
  hideForm = false,
}: BrandSetupProps) => {
  const {
    editingId,
    formData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
  } = useProductBrandPage();

  const { data: typeRows, createProductType } = usePdProductType();

  const [detailItem, setDetailItem] = useState<PdProductBrandViewModel | null>(
    null,
  );
  const [isProductTypeModalOpen, setIsProductTypeModalOpen] = useState(false);
  const [productTypeForm, setProductTypeForm] =
    useState<PdProductTypeUpsertPayload>({
      code: "",
      name: "",
      remark: "",
      is_active: true,
    });
  const [isCreatingProductType, setIsCreatingProductType] = useState(false);

  const handleProductTypeSubmit = async () => {
    if (!productTypeForm.code || !productTypeForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสและชื่อประเภทสินค้า");
      return;
    }
    setIsCreatingProductType(true);
    try {
      const res = await createProductType(productTypeForm);

      Alert.success(
        "สำเร็จ",
        `เพิ่มประเภทสินค้า "${productTypeForm.name}" เรียบร้อยแล้ว`,
      );
      updateField("product_type_id", res.pd_product_type_id);
      setIsProductTypeModalOpen(false);
    } catch (error) {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลประเภทสินค้าได้");
    } finally {
      setIsCreatingProductType(false);
    }
  };

  const productTypeOptions = typeRows
    .filter((row) => row.is_active !== false)
    .map((row) => ({
      value: row.pd_product_type_id,
      label: row.pd_product_type_name,
    }));

  const columns: ColumnDefinition<PdProductBrandViewModel>[] = [
    {
      header: "รหัสยี่ห้อ",
      key: "brand_id",
    },
    {
      header: "ชื่อยี่ห้อ",
      key: "brand_name",
    },
    {
      header: "ประเภทสินค้า",
      key: "product_type_name",
      render: (item) => item.product_type_name || "-",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "160px",
      render: (item) => (
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => setDetailItem(item)}
            disabled={loading}
            className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
            title="ดูรายละเอียด"
          >
            <FaEye />
          </button>
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ยี่ห้อ"
        subtitle="จัดการข้อมูลยี่ห้อสินค้า"
        icon={FaPencil}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขยี่ห้อ" : "เพิ่มยี่ห้อใหม่"}
          icon={FaPencil}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <InlineCreateSelect
              label="ประเภทสินค้า"
              placeholder="เลือกหรือเพิ่มประเภทสินค้า..."
              options={productTypeOptions}
              value={formData.product_type_id}
              onChange={(v) =>
                updateField("product_type_id", v ? Number(v) : null)
              }
              onTriggerCreate={(searchTerm) => {
                setProductTypeForm({
                  code: "",
                  name: searchTerm,
                  remark: "",
                  is_active: true,
                });
                setIsProductTypeModalOpen(true);
              }}
            />
            <FormInput
              label="ชื่อยี่ห้อ"
              placeholder="เช่น Honda"
              value={formData.name || ""}
              onChange={(v) => updateField("name", v as string)}
              required
            />
            <div>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมของยี่ห้อ..."
                value={formData.remark || ""}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
            <div>
              <IsActive
                value={formData.is_active ?? true}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <NotifySave
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
            formData={formData}
          />
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<PdProductBrandViewModel>
          title="รายการยี่ห้อ"
          subtitle="ยี่ห้อทั้งหมด"
          icon={FaPencil}
          columns={columns}
          data={pagination.pagedItems}
          loading={loading}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา ยี่ห้อ, ประเภท..."
              />
            </>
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
      )}

      {detailItem && (
        <ModalFrame
          title="รายละเอียดข้อมูลยี่ห้อ"
          onClose={() => setDetailItem(null)}
          subtitle={`รหัส: ${detailItem.brand_id}`}
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-500">ชื่อยี่ห้อ</label>
              <p className="font-medium text-slate-900">
                {detailItem.brand_name}
              </p>
            </div>
            <div>
              <label className="text-sm text-slate-500">หมายเหตุ</label>
              <p className="text-slate-900">{detailItem.remark || "-"}</p>
            </div>
            <div>
              <label className="text-sm text-slate-500">สถานะ</label>
              <p
                className={
                  detailItem.is_active !== false
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {detailItem.is_active !== false ? "เปิด" : "ปิด"}
              </p>
            </div>
          </div>
        </ModalFrame>
      )}

      {isProductTypeModalOpen && (
        <ModalFrame
          title="เพิ่มประเภทสินค้าใหม่"
          maxWidth="md"
          onClose={() => setIsProductTypeModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="รหัสประเภทสินค้า"
              placeholder="กรอกรหัสประเภทสินค้า"
              value={productTypeForm.code}
              onChange={(v) =>
                setProductTypeForm((prev) => ({
                  ...prev,
                  code: v as string,
                }))
              }
              required
            />
            <FormInput
              label="ชื่อประเภทสินค้า"
              placeholder="กรอกชื่อประเภทสินค้า"
              value={productTypeForm.name}
              onChange={(v) =>
                setProductTypeForm((prev) => ({
                  ...prev,
                  name: v as string,
                }))
              }
              required
            />

            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={productTypeForm.remark || ""}
              onChange={(v) =>
                setProductTypeForm((prev) => ({
                  ...prev,
                  remark: v as string,
                }))
              }
            />

            <div className="space-y-4 w-full max-w-[420px] mx-auto">
              <IsActive
                value={productTypeForm.is_active ?? true}
                onChange={(v) =>
                  setProductTypeForm((prev) => ({
                    ...prev,
                    is_active: v,
                  }))
                }
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 ">
              <button
                onClick={() => setIsProductTypeModalOpen(false)}
                className="min-w-[100px] px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                ยกเลิก
              </button>

              <button
                onClick={handleProductTypeSubmit}
                disabled={isCreatingProductType}
                className="min-w-[100px] px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default BrandSetup;
