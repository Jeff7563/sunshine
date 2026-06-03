import { useState } from "react";
import { TbBuildingBank } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition } from '@/components';
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import type { BankItem } from "../types";
import SetupAddButton from "../../../shared/components/SetupAddButton";

const BankPage = () => {
  const editingId = null;
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const formData = {
    bank_code: "",
    bank_name: "",
    bank_description: "",
    is_active: true,
  };
  const pagination = {
    pagedItems: [],
    currentPage: 1,
    totalItems: 0,
    pageSize: 10,
    setCurrentPage: () => {},
  };
  const handleSubmit = () => {};
  const resetForm = () => setShowForm(false);

  const columns: ColumnDefinition<BankItem>[] = [
    {
      header: "รหัสธนาคาร",
      key: "bank_code",
      width: "15%",
    },
    {
      header: "ชื่อธนาคาร",
      key: "bank_name",
      width: "25%",
    },
    {
      header: "รายละเอียดธนาคาร",
      key: "bank_description",
      width: "25%",
      render: (item) => item.bank_description || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
      render: (item) => (
        <span className={item.is_active !== false ? "text-green-600" : "text-red-600"}>
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ธนาคาร"
        subtitle="Setup ข้อมูลธนาคาร - จัดการข้อมูลธนาคาร"
        icon={TbBuildingBank}
      />

      {(showForm || editingId !== null) && (
            <FormSection
              id="form-section"
              title={editingId !== null ? "แก้ไขข้อมูลธนาคาร" : "เพิ่มข้อมูลธนาคารใหม่"}
              icon={TbBuildingBank}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
                <FormInput
                  label="ชื่อธนาคาร"
                  placeholder="ระบุชื่อธนาคาร"
                  required
                  value={formData.bank_name}
                  onChange={() => {}}
                />
                <div className="md:col-span-2">
                  <FormInput
                    label="รายละเอียดธนาคาร"
                    placeholder="ระบุรายละเอียดเพิ่มเติม..."
                    value={formData.bank_description}
                    type="textarea"
                    rows={2}
                    onChange={() => {}}
                  />
                </div>
              </div>
              <div className="mt-8 px-4 pb-4 flex justify-between items-center border-t pt-4">
                <IsActive value={!!formData.is_active} onChange={() => {}} />
                <SetupFormActions editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} />
              </div>
            </FormSection>
      )}

        <DashboardMainTable<BankItem>
          title="รายการธนาคาร"
          subtitle="รายการข้อมูลธนาคาร"
          icon={FaBuildingColumns}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลค้นหา" : "ไม่มีข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อธนาคาร..."
              />
              {!showForm && editingId === null && (
                <SetupAddButton onClick={() => setShowForm(true)} />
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
    </div>
  );
};

export default BankPage;
