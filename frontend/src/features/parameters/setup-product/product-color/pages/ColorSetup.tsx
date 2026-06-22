import { FaPalette, FaEye } from "react-icons/fa6";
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
import { usePdProductColor } from "@/regionAPI/pd/pd_product_color/hook";
import type { PdProductColorUpsertPayload } from "@/regionAPI/pd/pd_product_color/types";
import { Alert } from "../../../../../utils/sweetalert";
import { usePagination } from "../../../../../shared";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

// Local UI types (mapped from regionAPI)
interface ColorFormData {
  color_name: string;
  remark: string;
  is_active: boolean;
}

interface ColorItem {
  id: number;
  color_id: number;
  color_name: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

const INITIAL_COLOR_FORM: ColorFormData = {
  color_name: "",
  remark: "",
  is_active: true,
};

// map backend response -> UI format
const mapToColorItem = (item: {
  id: number;
  name: string;
  remark?: string;
  is_active?: boolean;
}): ColorItem => ({
  id: item.id,
  color_id: item.id,
  color_name: item.name,
  remark: item.remark,
  is_active: item.is_active,
});

// map UI form -> backend payload
const mapToApiPayload = (form: ColorFormData): PdProductColorUpsertPayload => ({
  name: form.color_name,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

interface ColorSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ColorSetup = ({ hideTable = false, hideForm = false }: ColorSetupProps) => {
  const {
    data: apiData,
    createColor,
    updateColor,
    deleteColor,
  } = usePdProductColor();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<ColorFormData>(INITIAL_COLOR_FORM);
  const [detailItem, setDetailItem] = useState<ColorItem | null>(null);

  const items = useMemo(() => apiData.map(mapToColorItem), [apiData]);

  const searchFields: (keyof ColorItem)[] = [
    "color_id",
    "color_name",
    "remark",
  ];

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    const term = searchTerm.toLowerCase();
    return items.filter((item: ColorItem) =>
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

  const updateField = <K extends keyof ColorFormData>(
    key: K,
    value: ColorFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_COLOR_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: ColorItem) => {
    setEditingId(item.id);
    setFormData({
      color_name: item.color_name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    });
  };

  const handleSubmit = async () => {
    if (!formData.color_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อสี");
      return;
    }

    try {
      const payload = mapToApiPayload(formData);
      if (editingId !== null) {
        await updateColor(editingId, payload);
        Alert.success("อัพเดตสำเร็จ", "สีถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createColor(payload);
        Alert.success("บันทึกสำเร็จ", "สีถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null ? "ไม่สามารถอัพเดตสีได้" : "ไม่สามารถบันทึกสีได้",
      );
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบสีนี้?", "ยืนยันการลบ").then(
      async (result) => {
        if (result.isConfirmed) {
          try {
            await deleteColor(id);
            Alert.success("ลบสำเร็จ", "สีถูกลบเรียบร้อยแล้ว");
          } catch (error) {
            Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบสีได้");
          }
        }
      },
    );
  };

  const columns: ColumnDefinition<ColorItem>[] = [
    {
      header: "Color ID",
      key: "color_id",
      width: "25%",
    },
    {
      header: "ชื่อสี",
      key: "color_name",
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
      <div className="flex items-center justify-between">
        <SetupPageHeader
          title="สีรถ"
          subtitle="จัดการข้อมูลสีรถจักรยานยนต์ทั้งหมด"
          icon={FaPalette}
        />
      </div>

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูลสีรถ" : "เพิ่มสีรถใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อสี"
              placeholder="เช่น สีแดง"
              required
              value={formData.color_name}
              onChange={(v) => updateField("color_name", v as string)}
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
        <DashboardMainTable<ColorItem>
          title="รายการข้อมูลสีรถ"
          subtitle="สีรถทั้งหมด"
          icon={FaPalette}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูลสีรถ"}
          headerActions={
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา Color ID, ชื่อสี, หมายเหตุ..."
              />

              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มสีรถใหม่"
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
      
      {detailItem && (
        <ModalFrame 
            title="รายละเอียดข้อมูลสี" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัส: ${detailItem.color_id}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อสี</label>
                    <p className="font-medium text-slate-900">{detailItem.color_name}</p>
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

export default ColorSetup;
