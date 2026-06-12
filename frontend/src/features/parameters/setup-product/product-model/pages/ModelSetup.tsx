import { FaSitemap } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { LookupInput } from "@/components";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useEffect, useMemo, useState } from "react";
import { pdProductBrandAPI } from "@/regionAPI/pd/pd_product_brand/api";
import { Alert } from "../../../../../utils/sweetalert";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import type { ColumnDefinition } from "@/components";
import { usePagination } from "../../../../../shared";
import { filterItems } from "../../../shared/utils/filterUtils";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import type {
  PdProductModelRecord,
  PdProductModelUpsertPayload,
} from "@/regionAPI/pd/pd_product_model/types";
import type { ModelFormData } from "../types";

const MODEL_INITIAL_FORM: ModelFormData = {
  model_name: "",
  secondary_model_name: "",
  brand_id: 0,
  remark: "",
  model_year: new Date().getFullYear(),
  is_active: true,
};

type BrandLookupItem = {
  brand_id: number;
  brand_name: string;
};

interface ModelSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ModelSetup = ({ hideTable = false, hideForm = false }: ModelSetupProps) => {
  const [brandLookupData, setBrandLookupData] = useState<BrandLookupItem[]>([]);

  const getBrandDisplay = (brandId: number) => {
    if (!brandId) return "";
    const selected = brandLookupData.find((item) => item.brand_id === brandId);
    if (!selected) return String(brandId);
    return ` ${selected.brand_name}`;
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await pdProductBrandAPI.listBrands();
        if (!mounted) return;
        setBrandLookupData(
          res.map((b) => ({ brand_id: b.id, brand_name: b.name })),
        );
      } catch (e) {
        Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลยี่ห้อสินค้าได้");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const {
    data: apiData,
    error,
    refetch,
    createModel,
    updateModel,
    deleteModel,
  } = usePdProductModel();

  const [items, setItems] = useState<PdProductModelRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<ModelFormData>(MODEL_INITIAL_FORM);

  const updateField = <K extends keyof ModelFormData>(
    key: K,
    value: ModelFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    // Debug: ตรวจสอบ response shape จาก API
    // eslint-disable-next-line no-console
    console.log("[ModelSetup] apiData:", apiData);
    setItems(apiData);
  }, [apiData]);

  useEffect(() => {
    if (error) Alert.error("เกิดข้อผิดพลาด", error);
  }, [error]);

  const filteredItems = useMemo(() => {
    const searched = filterItems({
      items,
      searchTerm,
      searchFields: [
        "id" as any,
        "name" as any,
        "brand_id" as any,
        "remark" as any,
        "model_year" as any,
      ],
    });
    return searched as any;
  }, [items, searchTerm]);

  const pagination = usePagination({
    items: filteredItems as any,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const resetForm = () => {
    setFormData(MODEL_INITIAL_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: PdProductModelRecord) => {
    const anyItem = item as any;
    const modelId = anyItem.id;
    setEditingId(modelId);

    setFormData({
      model_name: anyItem.name ?? "",
      secondary_model_name:
        anyItem.secondary_model_name ?? anyItem.secondaryModelName ?? "",
      brand_id: anyItem.brand_id ?? 0,
      remark: anyItem.remark ?? "",
      model_year: anyItem.model_year ?? new Date().getFullYear(),
      is_active: anyItem.is_active ?? anyItem.isActive ?? true,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้านี้?",
      "ยืนยันการลบ",
    ).then((result) => {
      if (!result.isConfirmed) return;
      deleteModel(id)
        .then(() => {
          resetForm();
          refetch();
          Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
        })
        .catch(() =>
          Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบข้อมูลรุ่นสินค้าได้"),
        );
    });
  };

  const validate = (form: ModelFormData) => {
    if (!form.model_name || !form.brand_id)
      return "กรุณากรอกชื่อรุ่นหลักและเลือกยี่ห้อสินค้า";
    return null;
  };

  const handleSubmit = async () => {
    const errorMsg = validate(formData);
    if (errorMsg) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", errorMsg);
      return;
    }

    const payload: PdProductModelUpsertPayload = {
      brand_id: formData.brand_id,
      model_name: formData.model_name,
      remark: formData.remark || undefined,
      is_active: formData.is_active,
      // backend อาจไม่รองรับ model_code/model_year ใน payload ที่นิยามไว้—ถ้า endpoint ต้องการเพิ่มให้ปรับ types/payload อีกครั้ง
    };

    try {
      if (editingId !== null) {
        await updateModel(editingId, payload);
      } else {
        await createModel(payload);
      }
      await refetch();
      resetForm();
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลรุ่นสินค้าได้");
    }
  };

  const columns: ColumnDefinition<any>[] = [
    {
      header: "รหัสรุ่นหลัก",
      key: "model_id",
      width: "12%",
      render: (item) => item.model_id ?? item.id ?? "-",
    },
    {
      header: "ชื่อรุ่นหลัก",
      key: "model_name",
      render: (item) => item.model_name ?? item.name ?? "-",
    },
    {
      header: "ชื่อรุ่นรอง",
      key: "secondary_model_name",
      render: (item) =>
        item.secondary_model_name ?? item.secondaryModelName ?? "-",
    },
    {
      header: "รหัสยี่ห้อสินค้า",
      key: "brand_id",
      render: (item) => getBrandDisplay(item.brand_id ?? ""),
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark ?? "-",
    },
    {
      header: "รุ่นปี",
      key: "model_year",
      render: (item) => item.model_year ?? "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            (item.is_active ?? item.isActive) !== false
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {(item.is_active ?? item.isActive) !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.model_id ?? item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รุ่นสินค้าหลัก"
        subtitle="จัดการข้อมูลรุ่นสินค้าหลักที่ใช้ในระบบ"
        icon={FaSitemap}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อรุ่นหลัก"
              placeholder="เช่น CB150R"
              value={formData.model_name}
              onChange={(v) => updateField("model_name", v as string)}
              required
            />

            <LookupInput
              label="ยี่ห้อสินค้า"
              placeholder="เลือกยี่ห้อ..."
              value={formData.brand_id ? String(formData.brand_id) : ""}
              displayValue={getBrandDisplay(formData.brand_id)}
              onChange={(value) => {
                const parsed = Number(value);
                updateField("brand_id", Number.isNaN(parsed) ? 0 : parsed);
              }}
              onSelect={(item) =>
                updateField("brand_id", Number((item as any).brand_id ?? 0))
              }
              lookupColumns={[
                { key: "brand_id", label: "Brand ID", width: "30%" },
                { key: "brand_name", label: "ชื่อยี่ห้อ", width: "70%" },
              ]}
              lookupData={
                brandLookupData as unknown as Record<string, unknown>[]
              }
              lookupTitle="เลือกยี่ห้อสินค้า"
              required
            />

            <FormInput
              label="ชื่อรุ่นรอง"
              placeholder="เช่น CB150R Streetfire"
              value={formData.secondary_model_name}
              onChange={(v) => updateField("secondary_model_name", v as string)}
            />

            <FormInput
              label="รุ่นปี"
              placeholder="เช่น 2024"
              value={String(formData.model_year ?? "")}
              onChange={(value) => {
                const parsed = Number(value);
                updateField(
                  "model_year",
                  Number.isNaN(parsed) ? new Date().getFullYear() : parsed,
                );
              }}
            />

            <div>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้านี้..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <IsActive
              value={formData.is_active ?? true}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<any>
          title="รุ่นสินค้าหลัก"
          subtitle="จัดการข้อมูลรุ่นสินค้าหลักที่ใช้ในระบบ"
          icon={FaSitemap}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา model_id, model_name, brand_id..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มรุ่นสินค้าหลักใหม่"
                />
              )}
            </>
          }
          pagination={{
            currentPage: pagination.currentPage,
            totalItems: pagination.totalItems,
            pageSize: 10,

            onPageChange: (page) => pagination.setCurrentPage(page),
            onPageSizeChange: () => {},
            pageSizeOptions: [10, 20, 50],
          }}
        />
      )}
    </div>
  );
};

export default ModelSetup;
