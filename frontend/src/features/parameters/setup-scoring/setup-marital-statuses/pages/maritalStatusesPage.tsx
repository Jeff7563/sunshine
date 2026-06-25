import React, { useState } from "react";
import { FiSave, FiList } from "react-icons/fi";
import { TbSettings, TbX } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import { useCtmMaritalStatus } from "@/regionAPI/ctm/ctm_marital_status/hook";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition  } from '@/components';
import type { CtmMaritalStatusRecord, CtmMaritalStatusUpsertPayload } from "@/regionAPI/ctm/ctm_marital_status/types";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { auditLogger, trackChanges } from "@/features/parameters/shared/utils/auditLogger";
import { useAuth } from '@/features/auth/hooks/useAuth';

const MaritalStatusPage: React.FC = () => {
  const { account } = useAuth();
  const { data: dataList, createItem, updateItem, deleteItem } = useCtmMaritalStatus();
  const [formData, setFormData] = useState<CtmMaritalStatusUpsertPayload>({
    code: "",
    name: "",
    score: 0,
    is_active: true,
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const isEditing = editingId !== null;

  const handleInputChange = (field: keyof CtmMaritalStatusUpsertPayload, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "name") next.code = value;
      return next;
    });
  };

  const handleSave = async () => {
    if (!formData.name) return;

    const payloadWithCompany = {
      ...formData,
      company_os_id: account?.company_os_id ?? null,
    };

    try {
      if (isEditing) {
        await updateItem(editingId, payloadWithCompany);
        const oldData = dataList?.find(i => i.id === editingId);
        if (oldData) {
          const changes = [];
          if (oldData.code !== formData.code) changes.push({ field_name: 'code', field_label: 'รหัสสถานภาพ', old_value: oldData.code, new_value: formData.code });
          if (oldData.name !== formData.name) changes.push({ field_name: 'name', field_label: 'คำอธิบายสถานะ', old_value: oldData.name, new_value: formData.name });
          if (oldData.score !== formData.score) changes.push({ field_name: 'score', field_label: 'คะแนน', old_value: String(oldData.score), new_value: String(formData.score) });
          if (oldData.is_active !== formData.is_active) changes.push({ field_name: 'is_active', field_label: 'สถานะ', old_value: String(oldData.is_active), new_value: String(formData.is_active) });
          await auditLogger.logAction('UPDATE', 'SETUP_MARITAL_STATUS', formData.code || String(editingId), 'แก้ไขสถานภาพสมรส', changes, account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User');
        }
      } else {
        await createItem(payloadWithCompany);
        await auditLogger.logAction('CREATE', 'SETUP_MARITAL_STATUS', formData.code || formData.name, 'สร้างสถานภาพสมรสใหม่', trackChanges({}, formData, ['code', 'name', 'score', 'remark', 'is_active']), account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User');
      }
      resetForm();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const itemToDelete = dataList?.find(i => i.id === id);
      await deleteItem(id);
      if (itemToDelete) {
        await auditLogger.logAction('DELETE', 'SETUP_MARITAL_STATUS', itemToDelete.code || String(id), 'ลบสถานภาพสมรส', [], account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const resetForm = () => {
    setFormData({ code: "", name: "", score: 0, is_active: true });
    setEditingId(null);
  };

  const handleCancel = () => {
    resetForm();
  };

  const onEditClick = (item: CtmMaritalStatusRecord) => {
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

  const onSaveClick = async () => {
    await handleSave();
  };

  const [searchTerm, setSearchTerm] = useState("");
  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหาคำอธิบายสถานภาพ..."
      />
      {isEditing && (
        <SetupAddButton onClick={resetForm} label="เพิ่มสถานภาพใหม่" />
      )}
    </>
  );

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <SetupPageHeader
          title="Setup สถานภาพสมรส และคะแนน"
          subtitle="จัดการเกณฑ์การให้คะแนนตามสถานภาพและทรัพย์สิน"
          icon={TbSettings}
        />
      </div>

      {/* Input Form Section - Always visible */}
      <FormSection
        id="form-section"
        title={isEditing ? "แก้ไขข้อมูลสถานภาพ" : "เพิ่มข้อมูลสถานภาพใหม่"}
      >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="รหัสสถานภาพ"
              placeholder="เช่น A, B, C"
              required
              value={formData.code}
              onChange={(val) => handleInputChange("code", val as string)}
            />
            <FormInput
              label="คำอธิบายสถานะ"
              placeholder="เช่น โสด, สมรส"
              required
              value={formData.name}
              onChange={(val) =>
                handleInputChange("name", val as string)
              }
            />
            <FormInput
              label="คะแนน"
              type="number"
              placeholder="ระบุคะแนน"
              required
              value={formData.score === 0 ? '' : formData.score}
              onChange={(val) => handleInputChange("score", val === '' ? 0 : Number(val))}
            />
          </div>

          <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-t pt-6">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(val) => handleInputChange("is_active", val)}
            />

            <div className="flex items-center gap-3">
              <button
                onClick={onSaveClick}
                className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-primary-text px-8 py-2.5 rounded-xl font-bold transition-all shadow-lg"
              >
                <FiSave />
                {isEditing ? "อัปเดตข้อมูล" : "บันทึกข้อมูล"}
              </button>
              <button
                onClick={handleCancel}
                className="flex items-center gap-2  hover:bg-gray-200 text-gray-600 px-6 py-2.5 rounded-xl font-bold transition-all"
              >
                <TbX />
                ยกเลิก
              </button>
            </div>
          </div>
        </FormSection>

      {/* Data Grid Section */}
      <DashboardMainTable<CtmMaritalStatusRecord>
        title="รายการข้อมูลสถานภาพ"
        icon={FiList}
        data={dataList}
        loading={false}
        columns={
          [
            {
              header: "รหัสสถานภาพ",
              key: "code",
              className: "text-gray-900",
              headerClassName: "text-gray-700",
            },
            {
              header: "คำอธิบายสถานะ (เกณฑ์การแบ่ง)",
              key: "name",
              className: "text-gray-600",
              headerClassName: "text-gray-700",
              render: (item) => (
                <div className="flex items-center gap-2">
                  <span>{item.name}</span>
                  {!item.is_active && (
                    <span className="text-[10px] bg-red-100 text-red-500 px-2 py-0.5 rounded-full font-bold">
                      ปิดใช้งาน
                    </span>
                  )}
                </div>
              ),
            },
            {
              header: "คะแนน",
              key: "score",
              className: "",
              headerClassName: "text-gray-700",
              render: (item) => (
                <span className="font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-lg">
                  {item.score} คะแนน
                </span>
              ),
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
              className: "text-center",
              headerClassName: "text-gray-700",
              align: "center",
              width: "120px",
              render: (item) => (
                <div className="flex items-center justify-center gap-1">
                  <ActionButtons
                    onEdit={() => onEditClick(item)}
                    onDelete={() => handleDelete(item.id)}
                  />
                </div>
              ),
            },
          ] satisfies ColumnDefinition<CtmMaritalStatusRecord>[]
        }
        emptyMessage="ไม่พบข้อมูลสถานภาพในระบบ"
        headerActions={headerActions} 
      />
    </div>
  );
};

export default MaritalStatusPage;
