import { FaPencil, FaEye } from "react-icons/fa6";
import { useEffect, useState, useMemo } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { DashboardMainTable, InlineCreateSelect } from "@/components";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { pdProductBrandAPI } from "@/regionAPI/pd/pd_product_brand/api";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import type { PdProductTypeUpsertPayload } from "@/regionAPI/pd/pd_product_type/types";
import type {
  PdProductBrandUpsertPayload,
  PdProductBrandRecord,
  PdProductBrandViewModel,
} from "@/regionAPI/pd/pd_product_brand/types";
import { Alert } from "../../../../../utils/sweetalert";
import { usePagination } from "../../../../../shared";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const BRAND_INITIAL_FORM: PdProductBrandUpsertPayload = {
  name: "",
  product_type_id: null,
  remark: "",
  is_active: true,
};

const toPdProductBrandViewModel = (
  item: PdProductBrandRecord,
): PdProductBrandViewModel => ({
  id: item.id,
  brand_id: item.id,
  brand_name: item.name,
  product_type_id: item.product_type_id,
  product_type_name: item.product_type_name,
  remark: item.remark,
  is_active: item.is_active ?? true,
});

interface BrandSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const BrandSetup = ({
  hideTable = false,
  hideForm = false,
}: BrandSetupProps) => {
  const [items, setItems] = useState<PdProductBrandViewModel[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] =
    useState<PdProductBrandUpsertPayload>(BRAND_INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [detailItem, setDetailItem] = useState<PdProductBrandViewModel | null>(
    null,
  );

  const { data: typeRows, createProductType } = usePdProductType();

  const [isProductTypeModalOpen, setIsProductTypeModalOpen] = useState(false);
  const [productTypeForm, setProductTypeForm] =
    useState<PdProductTypeUpsertPayload>({
      name: "",
      remark: "",
      is_active: true,
    });

  const handleProductTypeSubmit = async () => {
    if (!productTypeForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อประเภทสินค้า");
      return;
    }
    setLoading(true);
    try {
      const res = await createProductType(productTypeForm);

      Alert.success(
        "สำเร็จ",
        `เพิ่มประเภทสินค้า "${productTypeForm.name}" เรียบร้อยแล้ว`,
      );
      updateField("product_type_id", res.category_id);
      setIsProductTypeModalOpen(false);
    } catch (error) {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลประเภทสินค้าได้");
    } finally {
      setLoading(false);
    }
  };

  const searchFields: (keyof PdProductBrandViewModel)[] = [
    "brand_id",
    "brand_name",
    "product_type_name",
    "remark",
  ];

  const productTypeOptions = typeRows
    .filter((row) => row.is_active !== false)
    .map((row) => ({
      value: row.category_id,
      label: row.category_name,
    }));

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    const term = searchTerm.toLowerCase();
    return items.filter((item) =>
      searchFields.some((field) => {
        const value = item[field];
        return typeof value === "string" && value.toLowerCase().includes(term);
      }),
    );
  }, [items, searchTerm, searchFields]);

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const loadBrands = async () => {
    setLoading(true);
    try {
      const data = await pdProductBrandAPI.listBrands();
      setItems(data.map(toPdProductBrandViewModel));
    } catch (error) {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลยี่ห้อได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const updateField = <K extends keyof PdProductBrandUpsertPayload>(
    key: K,
    value: PdProductBrandUpsertPayload[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(BRAND_INITIAL_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: PdProductBrandViewModel) => {
    setEditingId(item.id);
    setFormData({
      name: item.brand_name,
      product_type_id: item.product_type_id ?? null,
      remark: item.remark ?? "",
      is_active: item.is_active,
    });
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อยี่ห้อ");
      return;
    }

    setLoading(true);
    try {
      if (editingId !== null) {
        await pdProductBrandAPI.updateBrand(editingId, formData);
        Alert.success("อัพเดตสำเร็จ", "ยี่ห้อถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        const created = await pdProductBrandAPI.createBrand(formData);
        setItems((prev) => [
          ...prev,
          toPdProductBrandViewModel({
            ...created,
            remark: formData.remark,
            is_active: formData.is_active,
          }),
        ]);
        Alert.success("บันทึกสำเร็จ", "ยี่ห้อถูกบันทึกเรียบร้อยแล้ว");
      }
      await loadBrands();
      resetForm();
    } catch (error) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตยี่ห้อได้"
          : "ไม่สามารถบันทึกยี่ห้อได้",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบยี่ห้อนี้?", "ยืนยันการลบ").then(
      async (result) => {
        if (result.isConfirmed) {
          setLoading(true);
          try {
            await pdProductBrandAPI.deleteBrand(id);
            Alert.success("ลบสำเร็จ", "ยี่ห้อถูกลบเรียบร้อยแล้ว");
            await loadBrands();
          } catch (error) {
            Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบยี่ห้อได้");
          } finally {
            setLoading(false);
          }
        }
      },
    );
  };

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
           formData={formData}/>
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<PdProductBrandViewModel>
          title="รายการยี่ห้อ"
          subtitle="ยี่ห้อทั้งหมด"
          icon={FaPencil}
          columns={columns}
          data={pagination.pagedItems as PdProductBrandViewModel[]}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา ยี่ห้อ, ประเภท..."
              />
              {editingId !== null && (
                <SetupAddButton onClick={resetForm} label="เพิ่มยี่ห้อใหม่" />
              )}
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
                className="min-w-[100px] px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700"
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
