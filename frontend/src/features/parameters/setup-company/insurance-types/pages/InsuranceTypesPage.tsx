import { FaPencil, FaEye } from "react-icons/fa6";
import { useState, useMemo } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { DashboardMainTable } from "@/components";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { Alert } from "../../../../../utils/sweetalert";
import { usePagination } from "../../../../../shared";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";
import {
  useInsInsuranceTypes,
  type InsInsuranceTypeRecord,
  type InsInsuranceTypeUpsertPayload
} from "@/regionAPI/ins/ins_insurance_types";

const INITIAL_FORM: InsInsuranceTypeUpsertPayload = {
  insurance_type_code: "",
  insurance_type_name: "",
  insurance_remark: "",
  insurance_is_active: true,
};

const InsuranceTypesPage = () => {
  const { data: items, loading: apiLoading, createItem, updateItem, deleteItem } = useInsInsuranceTypes();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<InsInsuranceTypeUpsertPayload>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [detailItem, setDetailItem] = useState<InsInsuranceTypeRecord | null>(null);

  const searchFields: (keyof InsInsuranceTypeRecord)[] = [
    "insurance_type_code",
    "insurance_type_name",
    "insurance_remark",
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

  const updateField = <K extends keyof InsInsuranceTypeUpsertPayload>(
    key: K,
    value: InsInsuranceTypeUpsertPayload[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: InsInsuranceTypeRecord) => {
    setEditingId(item.id);
    setFormData({
      insurance_type_code: item.insurance_type_code,
      insurance_type_name: item.insurance_type_name,
      insurance_remark: item.insurance_remark ?? "",
      insurance_is_active: item.insurance_is_active ?? true,
    });
  };

  const handleSubmit = async () => {
    if (!formData.insurance_type_code) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสประเภท");
      return;
    }
    if (!formData.insurance_type_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อประเภท");
      return;
    }

    setLoading(true);
    try {
      if (editingId !== null) {
        await updateItem(editingId, formData);
        Alert.success("อัพเดตสำเร็จ", "ประเภทประกันภัยถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createItem(formData);
        Alert.success("บันทึกสำเร็จ", "ประเภทประกันภัยถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (error) {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตประเภทประกันภัยได้"
          : "ไม่สามารถบันทึกประเภทประกันภัยได้",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบประเภทประกันภัยนี้?", "ยืนยันการลบ").then(
      async (result) => {
        if (result.isConfirmed) {
          setLoading(true);
          try {
            await deleteItem(id);
            Alert.success("ลบสำเร็จ", "ประเภทประกันภัยถูกลบเรียบร้อยแล้ว");
          } catch (error) {
            Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบประเภทประกันภัยได้");
          } finally {
            setLoading(false);
          }
        }
      },
    );
  };

  const columns: ColumnDefinition<InsInsuranceTypeRecord>[] = [
    {
      header: "รหัสประเภท",
      key: "insurance_type_code",
    },
    {
      header: "ชื่อประเภท",
      key: "insurance_type_name",
    },
    {
      header: "หมายเหตุ",
      key: "insurance_remark",
      render: (item) => item.insurance_remark || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            item.insurance_is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.insurance_is_active !== false ? "เปิด" : "ปิด"}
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
        title="ประเภทประกันภัย"
        subtitle="จัดการข้อมูลประเภทประกันภัย"
        icon={FaPencil}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขประเภทประกันภัย" : "เพิ่มประเภทประกันภัยใหม่"}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
          <FormInput
            label="รหัสประเภท"
            placeholder="เช่น IN001"
            value={formData.insurance_type_code || ""}
            onChange={(v) => updateField("insurance_type_code", v as string)}
            required
          />
          <FormInput
            label="ชื่อประเภท"
            placeholder="ระบุชื่อประเภทประกันภัย..."
            value={formData.insurance_type_name || ""}
            onChange={(v) => updateField("insurance_type_name", v as string)}
            required
          />
          <div>
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={formData.insurance_remark || ""}
              onChange={(v) => updateField("insurance_remark", v as string)}
            />
          </div>
          <div>
            <IsActive
              value={formData.insurance_is_active ?? true}
              onChange={(v) => updateField("insurance_is_active", v)}
            />
          </div>
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
          isSaving={loading}
        />
      </FormSection>

      <DashboardMainTable<InsInsuranceTypeRecord>
        title="รายการประเภทประกันภัย"
        subtitle="ประเภทประกันภัยทั้งหมด"
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems as InsInsuranceTypeRecord[]}
        loading={apiLoading}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อประเภท..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มประเภทประกันภัยใหม่" />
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

      {detailItem && (
        <ModalFrame
          title="รายละเอียดข้อมูลประเภทประกันภัย"
          onClose={() => setDetailItem(null)}
          subtitle={`รหัส: ${detailItem.insurance_type_code}`}
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-500">ชื่อประเภท</label>
              <p className="font-medium text-slate-900">
                {detailItem.insurance_type_name}
              </p>
            </div>
            <div>
              <label className="text-sm text-slate-500">หมายเหตุ</label>
              <p className="text-slate-900">{detailItem.insurance_remark || "-"}</p>
            </div>
            <div>
              <label className="text-sm text-slate-500">สถานะ</label>
              <p
                className={
                  detailItem.insurance_is_active !== false
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {detailItem.insurance_is_active !== false ? "เปิด" : "ปิด"}
              </p>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default InsuranceTypesPage;
