import { FaShieldHalved, FaEye } from "react-icons/fa6";
import { useState, useMemo } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import type { ColumnDefinition } from "@/components";
import { usePdProductCondition } from "@/regionAPI/pd/pd_product_condition/hook";
import type { PdProductConditionUpsertPayload } from "@/regionAPI/pd/pd_product_condition/types";
import { Alert } from "../../../../../utils/sweetalert";
import { usePagination } from "../../../../../shared";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

// Local UI types (mapped from regionAPI)
interface ConditionItem {
  id: number;
  cond_id: number;
  cond_name: string;
  remark?: string;
  isActive?: boolean;
  is_active?: boolean;
}

interface ConditionFormData {
  cond_name: string;
  remark: string;
  is_active: boolean;
}

const INITIAL_CONDITION_FORM: ConditionFormData = {
  cond_name: "",
  remark: "",
  is_active: true,
};

// Map backend response -> UI format
const mapToConditionItem = (item: {
  id: number;
  name: string;
  remark?: string;
  is_active?: boolean;
}): ConditionItem => ({
  id: item.id,
  cond_id: item.id,
  cond_name: item.name,
  remark: item.remark,
  is_active: item.is_active,
  isActive: item.is_active,
});

// Map UI form -> backend payload
const mapToApiPayload = (
  form: ConditionFormData,
): PdProductConditionUpsertPayload => ({
  name: form.cond_name,
  remark: form.remark || undefined,
  is_active: form.is_active,
});

interface ConditionsSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ConditionsSetup = ({ hideTable = false, hideForm = false }: ConditionsSetupProps) => {
  const {
    data: apiData,
    createCondition,
    updateCondition,
    deleteCondition,
  } = usePdProductCondition();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<ConditionFormData>(
    INITIAL_CONDITION_FORM,
  );
  const [detailItem, setDetailItem] = useState<ConditionItem | null>(null);

  const items = useMemo(() => apiData.map(mapToConditionItem), [apiData]);

  const searchFields: (keyof ConditionItem)[] = ["cond_id", "cond_name", "remark"];

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    const term = searchTerm.toLowerCase();
    return items.filter((item: ConditionItem) =>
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

  const updateField = <K extends keyof ConditionFormData>(
    key: K,
    value: ConditionFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_CONDITION_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: ConditionItem) => {
    setEditingId(item.id);
    setFormData({
      cond_name: item.cond_name,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!formData.cond_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อสภาพรถ");
      return;
    }

    try {
      const payload = mapToApiPayload(formData);
      if (editingId !== null) {
        await updateCondition(editingId, payload);
        Alert.success("อัพเดตสำเร็จ", "สภาพถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createCondition(payload);
        Alert.success("บันทึกสำเร็จ", "สภาพถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตสภาพได้"
          : "ไม่สามารถบันทึกสภาพได้",
      );
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบสภาพรถนี้?",
      "ยืนยันการลบ",
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCondition(id);
          Alert.success("ลบสำเร็จ", "สภาพถูกลบเรียบร้อยแล้ว");
        } catch (error) {
          Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบสภาพได้");
        }
      }
    });
  };

  const columns: ColumnDefinition<ConditionItem>[] = [
    {
      header: "Cond ID",
      key: "cond_id",
      width: "30%",
    },
    {
      header: "ชื่อสภาพรถ",
      key: "cond_name",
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
        title="สภาพรถ"
        subtitle="จัดการข้อมูลสภาพรถที่ใช้ในระบบ"
        icon={FaShieldHalved}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขสภาพรถ" : "เพิ่มสภาพรถใหม่"}
          icon={FaShieldHalved}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อสภาพรถ"
              placeholder="เช่น สภาพดี"
              required
              value={formData.cond_name}
              onChange={(v) => updateField("cond_name", v as string)}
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
        <DashboardMainTable<ConditionItem>
          title="รายการสภาพรถ"
          subtitle="สภาพรถทั้งหมด"
          icon={FaShieldHalved}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา Cond ID, ชื่อสภาพรถ, หมายเหตุ..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มสภาพรถใหม่"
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
            title="รายละเอียดสภาพรถ" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัส: ${detailItem.cond_id}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อสภาพรถ</label>
                    <p className="font-medium text-slate-900">{detailItem.cond_name}</p>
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

export default ConditionsSetup;
