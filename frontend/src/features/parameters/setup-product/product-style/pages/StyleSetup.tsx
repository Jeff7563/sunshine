import { FaSwatchbook } from "react-icons/fa6";
import { useState, useMemo } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import type { ColumnDefinition } from "@/components";
import { usePdProductDesignStyle } from "@/regionAPI/pd/pd_product_design_style/hook";
import type { PdProductDesignStyleUpsertPayload } from "@/regionAPI/pd/pd_product_design_style/types";
import { Alert } from "@/utils/sweetalert";
import { usePagination } from "@/shared";

interface StyleItem {
  id: number;
  design_id: number;
  name: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

interface StyleFormData {
  name: string;
  remark: string;
  is_active: boolean;
}

const INITIAL_STYLE_FORM: StyleFormData = {
  name: "",
  remark: "",
  is_active: true,
};

const mapToStyleItem = (item: {
  id: number;
  name: string;
  remark?: string;
  is_active?: boolean;
}): StyleItem => ({
  id: item.id,
  design_id: item.id,
  name: item.name,
  remark: item.remark,
  is_active: item.is_active,
  isActive: item.is_active,
});

const mapToApiPayload = (
  form: StyleFormData,
): PdProductDesignStyleUpsertPayload => ({
  name: form.name,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

interface StyleSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const StyleSetup = ({ hideTable = false, hideForm = false }: StyleSetupProps) => {
  const {
    data: apiData,
    createDesignStyle,
    updateDesignStyle,
    deleteDesignStyle,
  } = usePdProductDesignStyle();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<StyleFormData>(INITIAL_STYLE_FORM);

  const items = useMemo(() => apiData.map(mapToStyleItem), [apiData]);

  const searchFields: (keyof StyleItem)[] = ["design_id", "name", "remark"];

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    const term = searchTerm.toLowerCase();
    return items.filter((item: StyleItem) =>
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

  const updateField = <K extends keyof StyleFormData>(
    key: K,
    value: StyleFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_STYLE_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: StyleItem) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อแบบสินค้า");
      return;
    }

    try {
      const payload = mapToApiPayload(formData);
      if (editingId !== null) {
        await updateDesignStyle(editingId, payload);
        Alert.success("อัพเดตสำเร็จ", "แบบสินค้าถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createDesignStyle(payload);
        Alert.success("บันทึกสำเร็จ", "แบบสินค้าถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตแบบสินค้าได้"
          : "ไม่สามารถบันทึกแบบสินค้าได้",
      );
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบแบบสินค้านี้?",
      "ยืนยันการลบ",
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteDesignStyle(id);
          Alert.success("ลบสำเร็จ", "แบบสินค้าถูกลบเรียบร้อยแล้ว");
        } catch (error) {
          Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบแบบสินค้าได้");
        }
      }
    });
  };

  const columns: ColumnDefinition<StyleItem>[] = [
    {
      header: "ID",
      key: "design_id",
      width: "20%",
    },
    {
      header: "ชื่อแบบสินค้า",
      key: "name",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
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
      width: "120px",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ดีไซน์สไตล์"
        subtitle="จัดการข้อมูลดีไซน์สไตล์รถจักรยานยนต์"
        icon={FaSwatchbook}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขแบบสินค้า" : "เพิ่มแบบสินค้าใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อแบบสินค้า"
              placeholder="เช่น สปอร์ต"
              required
              value={formData.name}
              onChange={(v) => updateField("name", v as string)}
            />
            <div className="">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุหมายเหตุหรือรายละเอียดเพิ่มเติม..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
            <div className="mt-9">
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
        <DashboardMainTable<StyleItem>
          title="รายการแบบสินค้า"
          subtitle="แบบสินค้าทั้งหมด"
          icon={FaSwatchbook}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา ID, ชื่อ, หมายเหตุ..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มแบบสินค้าใหม่"
                />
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
      )}
    </div>
  );
};

export default StyleSetup;
