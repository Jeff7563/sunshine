import { FaRulerCombined } from "react-icons/fa6";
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
import { usePdProductSize } from "@/regionAPI/pd/pd_product_size/hook";
import type { PdProductSizeRecord, PdProductSizeUpsertPayload } from "@/regionAPI/pd/pd_product_size/types";
import { Alert } from "@/utils/sweetalert";
import { usePagination } from "@/shared";

// Local UI types
export interface SizeFormData {
  size_cc: string;
  remark: string;
  is_active: boolean;
}

export interface SizeItem {
  id: number;
  size_id: number;
  size_cc: string;
  remark?: string;
  is_active?: boolean;
}

const INITIAL_SIZE_FORM: SizeFormData = {
  size_cc: "",
  remark: "",
  is_active: true,
};

// map backend response -> UI format
const mapToSizeItem = (item: PdProductSizeRecord): SizeItem => ({
  id: item.id,
  size_id: item.id,
  size_cc: item.name,
  remark: item.remark,
  is_active: item.is_active,
});

// map UI form -> backend payload
const mapToApiPayload = (form: SizeFormData): PdProductSizeUpsertPayload => ({
  name: form.size_cc,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

interface SizeSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const SizeSetup = ({ hideTable = false, hideForm = false }: SizeSetupProps) => {
  const {
    data: apiData,
    createSize,
    updateSize,
    deleteSize,
  } = usePdProductSize();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<SizeFormData>(INITIAL_SIZE_FORM);

  const items = useMemo(() => apiData.map(mapToSizeItem), [apiData]);

  const searchFields: (keyof SizeItem)[] = ["size_id", "size_cc", "remark"];

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    const term = searchTerm.toLowerCase();
    return items.filter((item: SizeItem) =>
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

  const updateField = <K extends keyof SizeFormData>(
    key: K,
    value: SizeFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_SIZE_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: SizeItem) => {
    setEditingId(item.id);
    setFormData({
      size_cc: item.size_cc,
      remark: item.remark ?? "",
      is_active: item.is_active !== false,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!formData.size_cc) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกขนาดกระบอกสูบ (ซีซี)");
      return;
    }

    try {
      const payload = mapToApiPayload(formData);
      if (editingId !== null) {
        await updateSize(editingId, payload);
        Alert.success("อัพเดตสำเร็จ", "ขนาดกระบอกสูบถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createSize(payload);
        Alert.success("บันทึกสำเร็จ", "ขนาดกระบอกสูบถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตขนาดกระบอกสูบได้"
          : "ไม่สามารถบันทึกขนาดกระบอกสูบได้",
      );
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบขนาดกระบอกสูบนี้?",
      "ยืนยันการลบ",
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteSize(id);
          Alert.success("ลบสำเร็จ", "ขนาดกระบอกสูบถูกลบเรียบร้อยแล้ว");
        } catch (error) {
          Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบขนาดกระบอกสูบได้");
        }
      }
    });
  };

  const columns: ColumnDefinition<SizeItem>[] = [
    {
      header: "Size ID",
      key: "size_id",
      width: "30%",
    },
    {
      header: "ขนาด (ซีซี)",
      key: "size_cc",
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
      width: "120px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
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
        title="ขนาดกระบอกสูบ (ซีซี)"
        subtitle="จัดการข้อมูลขนาดกระบอกสูบรถจักรยานยนต์"
        icon={FaRulerCombined}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={
            editingId !== null ? "แก้ไขขนาดกระบอกสูบ" : "เพิ่มขนาดกระบอกสูบใหม่"
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="ขนาด (ซีซี)"
              placeholder="เช่น 125"
              required
              value={formData.size_cc}
              onChange={(v) => updateField("size_cc", v as string)}
            />
            <div>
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
        <DashboardMainTable<SizeItem>
          title="รายการขนาดกระบอกสูบ"
          subtitle="ขนาดกระบอกสูบทั้งหมด (ซีซี)"
          icon={FaRulerCombined}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา Size ID, ขนาด (ซีซี), หมายเหตุ..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มขนาดกระบอกสูบใหม่"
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
    </div>
  );
};

export default SizeSetup;
