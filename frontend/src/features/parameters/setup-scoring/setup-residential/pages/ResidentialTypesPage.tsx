import { useEffect, useMemo, useState } from "react";
import { TbHome, TbX } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCtmResidentialType } from "@/regionAPI/ctm/ctm_residential_type";
import type { CtmResidentialTypeRecord, CtmResidentialTypeUpsertPayload } from "@/regionAPI/ctm/ctm_residential_type/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { trackChanges, createAuditEntry } from '@/features/parameters/shared/utils/auditLogger';

const defaultFormData: CtmResidentialTypeUpsertPayload = {
  code: "",
  name: "",
  score: 0,
  is_active: true,
};

const ResidentialTypesPage = () => {
  const { account } = useAuth();
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmResidentialType();
  const [items, setItems] = useState<CtmResidentialTypeRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<CtmResidentialTypeUpsertPayload>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: [
          "code",
          "name",
          "score",
        ],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    if (!data.length) return;
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<CtmResidentialTypeRecord>[] = [
    {
      header: "รหัสลักษณะที่อยู่",
      key: "code",
      width: "25%",
    },
    {
      header: "คำอธิบายลักษณะที่อยู่อาศัย",
      key: "name",
      width: "30%",
    },
    {
      header: "คะแนน",
      key: "score",
      align: "center",
      width: "15%",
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
      header: "อัพเดตล่าสุด",
      align: "center",
      width: "15%",
      render: (item) => item.updated_at ? new Date(item.updated_at).toLocaleString('th-TH') : '-',
    },
    {
      header: "ผู้แก้ไข",
      align: "center",
      width: "15%",
      render: (item) => item.updated_by || '-',
    },
    {
      header: "จัดการ",
      align: "center",
      width: "15%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const validateForm = () => {
    if (
      !formData.code.toString().trim() ||
      !formData.name.toString().trim()
    ) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกรหัสลักษณะที่อยู่และคำอธิบายลักษณะที่อยู่อาศัย",
      );
      return false;
    }

    if (formData.score === undefined || Number.isNaN(Number(formData.score))) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกคะแนนลักษณะที่อยู่อาศัย");
      return false;
    }

    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    const payloadWithCompany = {
      ...formData,
      company_os_id: account?.company_os_id ?? null,
    };

    try {
      if (editingId !== null) {
        await updateItem(editingId, payloadWithCompany);
        const originalItem = items.find((i) => i.id === editingId);
        if (originalItem) {
          const changes = trackChanges(originalItem, formData, ['code', 'name', 'score', 'is_active', 'remark']);
          if (changes.length > 0) {
            createAuditEntry({
              action_type: 'UPDATE',
              module_name: 'SETUP_RESIDENTIAL',
              ref_no: formData.code,
              performed_by: account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User',
              changes,
            });
          }
        }
      } else {
        await createItem(payloadWithCompany);
        createAuditEntry({
          action_type: 'CREATE',
          module_name: 'SETUP_RESIDENTIAL',
          ref_no: formData.code,
          performed_by: account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User',
          changes: trackChanges({}, formData, ['code', 'name', 'score', 'is_active', 'remark']),
        });
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลลักษณะที่อยู่อาศัยถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลลักษณะที่อยู่อาศัยถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving residential type:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลลักษณะที่อยู่อาศัยได้",
      );
    }
  };

  const handleEdit = (item: CtmResidentialTypeRecord) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      score: item.score ?? 0,
      is_active: item.is_active ?? true,
      remark: item.remark,
      min_age: item.min_age,
      max_age: item.max_age,
      min_income: item.min_income,
      max_income: item.max_income,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      await deleteItem(id);
      await Alert.success(
        "ลบสำเร็จ",
        "ข้อมูลลักษณะที่อยู่อาศัยถูกลบเรียบร้อยแล้ว",
      );
    } catch (err) {
      console.error("Error deleting residential type:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถลบข้อมูลลักษณะที่อยู่อาศัยได้",
      );
    }
  };

  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหารหัส, คำอธิบาย, คะแนน..."
      />
      {editingId !== null && (
        <SetupAddButton onClick={resetForm} label="เพิ่มลักษณะที่อยู่ใหม่" />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ลักษณะที่อยู่อาศัย"
        subtitle="จัดการข้อมูลลักษณะที่อยู่อาศัยที่ใช้ในระบบ"
        icon={TbHome}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null
            ? "แก้ไขข้อมูลลักษณะที่อยู่อาศัย"
            : "เพิ่มข้อมูลลักษณะที่อยู่อาศัยใหม่"
        }
        icon={TbHome}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormInput
            label="รหัสลักษณะที่อยู่"
            placeholder="ระบุรหัสลักษณะที่อยู่"
            value={formData.code}
            onChange={(value) =>
              setFormData({
                ...formData,
                code: String(value),
              })
            }
            required
          />
          <FormInput
            label="คำอธิบายลักษณะที่อยู่อาศัย"
            placeholder="ระบุคำอธิบายลักษณะที่อยู่อาศัย"
            value={formData.name}
            onChange={(value) =>
              setFormData({
                ...formData,
                name: String(value),
              })
            }
            required
          />
          <FormInput
            label="คะแนน"
            placeholder="ระบุคะแนน"
            type="number"
            value={formData.score === 0 ? '' : formData.score}
            onChange={(value) =>
              setFormData({ ...formData, score: value === '' ? 0 : Number(value) })
            }
            required
          />
          <div className="flex items-center">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => setFormData({ ...formData, is_active: v })}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId !== null ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
          </button>
          <button
            onClick={resetForm}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
          >
            <TbX className="w-4 h-4" />
            ยกเลิก
          </button>
        </div>
      </FormSection>

      <DashboardMainTable
        title="รายการข้อมูลลักษณะที่อยู่อาศัย"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        error={error}
        headerActions={headerActions}
      />
    </div>
  );
};

export default ResidentialTypesPage;
