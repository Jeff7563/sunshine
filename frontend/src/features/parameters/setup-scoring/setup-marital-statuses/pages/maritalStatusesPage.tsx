import React, { useState } from "react";
import { FiSave, FiEdit2, FiList } from "react-icons/fi";
import { TbSettings, TbX } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import { useMaritalStatus } from "../hooks/useMaritalStatus";
import SetupPageHeader from "@/features/parameters/setup-product/shared/components/SetupPageHeader";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components/DashboardMainTable";
import type { MaritalStatus } from "../types";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";

const MaritalStatusPage: React.FC = () => {
  const {
    formData,
    dataList,
    isEditing,
    handleInputChange,
    handleSave,
    handleEdit,
    handleDelete,
    resetForm,
  } = useMaritalStatus();

  // ควบคุมการแสดงผลฟอร์ม
  const [showForm, setShowForm] = useState(false);

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
  };

  const onEditClick = (item: MaritalStatus) => {
    handleEdit(item);
    setShowForm(true);
  };

  const onSaveClick = async () => {
    await handleSave(); // ถ้า handleSave มี error หน้าฟอร์มจะปิดหายไปเลย
    setShowForm(false);
  };

  const [searchTerm, setSearchTerm] = useState("");
  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหาคำอธิบายสถานภาพ..."
      />
      {!showForm && !isEditing && (
        <SetupAddButton onClick={() => setShowForm(true)} />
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

      {/* Input Form Section - แสดงเมื่อกดเพิ่ม หรือ กำลังแก้ไข */}
      {(showForm || isEditing) && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-2 mb-6 text-gray-700 font-semibold border-b pb-4">
            <FiEdit2 className="text-orange-500" />
            <span>
              {isEditing ? "แก้ไขข้อมูลสถานภาพ" : "เพิ่มข้อมูลสถานภาพใหม่"}
            </span>
          </div>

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
              placeholder="เช่น มีที่ดิน น้อยกว่า 5 ไร่"
              required
              value={formData.description}
              onChange={(val) =>
                handleInputChange("description", val as string)
              }
            />
            <FormInput
              label="คะแนน"
              type="number"
              placeholder="ระบุคะแนน"
              required
              value={formData.score}
              onChange={(val) => handleInputChange("score", val)}
            />
          </div>

          <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-t pt-6">
            <IsActive
              value={formData.is_active}
              onChange={(val) => handleInputChange("is_active", val)}
            />

            <div className="flex items-center gap-3">
              <button
                onClick={onSaveClick}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-8 py-2.5 rounded-xl font-bold transition-all shadow-lg"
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
        </div>
      )}

      {/* Data Grid Section */}
      <DashboardMainTable<MaritalStatus>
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
              key: "description",
              className: "text-gray-600",
              headerClassName: "text-gray-700",
              render: (item) => (
                <div className="flex items-center gap-2">
                  <span>{item.description}</span>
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
                <span className="font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-lg">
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
          ] satisfies ColumnDefinition<MaritalStatus>[]
        }
        emptyMessage="ไม่พบข้อมูลสถานภาพในระบบ"
        headerActions={headerActions} 
      />
    </div>
  );
};

export default MaritalStatusPage;
