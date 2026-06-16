import { FaPencil, FaEye } from "react-icons/fa6";
import { useEffect, useState, useMemo } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable } from "@/components";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import ActionButtons from "../../../shared/components/ActionButtons";
import { pdProductBrandAPI } from "@/regionAPI/pd/pd_product_brand/api";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import type { PdProductBrandUpsertPayload } from "@/regionAPI/pd/pd_product_brand/types";
import { Alert } from "../../../../../utils/sweetalert";
import { usePagination } from "../../../../../shared";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

// Local UI types (mapped from regionAPI)
interface BrandFormData {
  brand_name: string;
  product_type_id: number | null;
  remark: string;
  is_active: boolean;
}

interface BrandItem {
  id: number;
  brand_id: number;
  brand_name: string;
  product_type_id?: number | null;
  product_type_name?: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

const BRAND_INITIAL_FORM: BrandFormData = {
  brand_name: "",
  product_type_id: null,
  remark: "",
  is_active: true,
};

// map backend response -> UI format
const toBrandItem = (item: {
  id: number;
  name: string;
  brand_name?: string;
  product_type_id?: number | null;
  product_type_name?: string;
  remark?: string;
  is_active?: boolean;
}): BrandItem => ({
  id: item.id,
  brand_id: item.id,
  brand_name: item.brand_name || item.name,
  product_type_id: item.product_type_id,
  product_type_name: item.product_type_name,
  remark: item.remark,
  is_active: item.is_active,
});

// map UI form -> backend payload
const toApiPayload = (form: BrandFormData): PdProductBrandUpsertPayload => ({
  name: form.brand_name,
  product_type_id: form.product_type_id,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

// --- Component ----------------------------------------------------------------

interface BrandSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const BrandSetup = ({ hideTable = false, hideForm = false }: BrandSetupProps) => {
  const [items, setItems] = useState<BrandItem[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<BrandFormData>(BRAND_INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [detailItem, setDetailItem] = useState<BrandItem | null>(null);

  const { data: typeRows, loading: typeLoading } = usePdProductType();

  const searchFields: (keyof BrandItem)[] = [
    "brand_id",
    "brand_name",
    "product_type_name",
    "remark",
  ];

  const productTypeOptions = [
    { value: "", label: "-- เลือกประเภทสินค้า --" },
    ...typeRows.map(row => ({ value: row.category_id, label: row.category_name }))
  ];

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
      setItems(data.map(toBrandItem));
    } catch (error) {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลยี่ห้อได้");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const updateField = <K extends keyof BrandFormData>(
    key: K,
    value: BrandFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(BRAND_INITIAL_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: BrandItem) => {
    setEditingId(item.id);
    setFormData({
      brand_name: item.brand_name,
      product_type_id: item.product_type_id ?? null,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    });
  };

  const handleSubmit = async () => {
    if (!formData.brand_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อยี่ห้อ");
      return;
    }

    setLoading(true);
    try {
      if (editingId !== null) {
        await pdProductBrandAPI.updateBrand(editingId, toApiPayload(formData));
        Alert.success("อัพเดตสำเร็จ", "ยี่ห้อถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        const created = await pdProductBrandAPI.createBrand(
          toApiPayload(formData),
        );
        setItems((prev) => [
          ...prev,
          toBrandItem({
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

  const columns: ColumnDefinition<BrandItem>[] = [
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
            <FormInput
              type="select"
              label="ประเภทสินค้า"
              options={productTypeOptions}
              value={formData.product_type_id || ""}
              onChange={(v) => updateField("product_type_id", v ? Number(v) : null)}
            />
            <FormInput
              label="ชื่อยี่ห้อ"
              placeholder="เช่น Honda"
              value={formData.brand_name}
              onChange={(v) => updateField("brand_name", v as string)}
              required
            />
            <div>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมของยี่ห้อ..."
                value={formData.remark}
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

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
           formData={formData}/>
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<BrandItem>
          title="รายการยี่ห้อ"
          subtitle="ยี่ห้อทั้งหมด"
          icon={FaPencil}
          columns={columns}
          data={pagination.pagedItems as BrandItem[]}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา ยี่ห้อ, ประเภท..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มยี่ห้อใหม่"
                />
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
                    <p className="font-medium text-slate-900">{detailItem.brand_name}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">หมายเหตุ</label>
                    <p className="text-slate-900">{detailItem.remark || '-'}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">สถานะ</label>
                    <p className={detailItem.is_active !== false ? "text-green-600" : "text-red-600"}>
                        {detailItem.is_active !== false ? "เปิด" : "ปิด"}
                    </p>
                </div>
            </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default BrandSetup;
