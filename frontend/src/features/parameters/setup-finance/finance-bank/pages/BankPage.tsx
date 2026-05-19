import { TbBuildingBank } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import LookupInput from "../../../../../components/LookupInput";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import { useSetupCrud } from "../../../setup-product/shared/hooks/useSetupCrud";
import SetupAddButton from "../../../setup-product/shared/components/SetupAddButton";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import type { BankItem, BankFormData } from "../types";
import { MOCK_BANKS, INITIAL_BANK_FORM } from "../../../../../mocks";

const BankPage = () => {
  const {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<BankItem, BankFormData>({
    initialData: MOCK_BANKS as any,
    initialForm: INITIAL_BANK_FORM as any,
    idField: "bank_id",
    searchFields: ["bank_code", "bank_name", "bank_description"],
    toFormData: (item: BankItem) => ({
      bank_code: item.bank_code,
      bank_name: item.bank_name,
      bank_description: item.bank_description ?? "",
      is_active: item.is_active ?? true,
    }),
    toItem: (form: BankFormData, id: number) => ({
      id,
      bank_id: id,
      ...form,
    }),
    validate: (form: BankFormData) =>
      !form.bank_code || !form.bank_name ? "กรุณากรอกรหัสและชื่อธนาคาร" : null,
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบรหัสธนาคารนี้?",
    entityLabel: "รหัสธนาคาร",
  });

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
      header: "รายละเอียดเพิ่มเติม",
      key: "bank_description",
      width: "25%",
      render: (item) => item.bank_description || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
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
          onDelete={() => handleDelete(item.bank_id)}
        />
      ),
    },
  ];

  const getBankDisplay = (code: string) => {
    const bank = MOCK_BANKS.find((b) => b.bank_code === code);
    return bank ? `${bank.bank_code} - ${bank.bank_name}` : code;
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รหัสธนาคาร"
        subtitle="จัดการข้อมูลรหัสและชื่อธนาคารที่ใช้ในระบบ"
        icon={TbBuildingBank}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขรหัสธนาคาร" : "เพิ่มรหัสธนาคารใหม่"}
          icon={TbBuildingBank}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <LookupInput
              label="รหัสธนาคาร"
              placeholder="ค้นหารหัส..."
              required
              value={formData.bank_code}
              displayValue={getBankDisplay(formData.bank_code)}
              onSelect={(item) => {
                updateField("bank_code", (item as any).bank_code);
                updateField("bank_name", (item as any).bank_name);
              }}
              onChange={() => {}}
              lookupTitle="เลือกธนาคาร"
              lookupColumns={[
                { key: "bank_code", label: "รหัสธนาคาร", width: "30%" },
                { key: "bank_name", label: "ชื่อธนาคาร", width: "70%" },
              ]}
              lookupData={MOCK_BANKS as any}
            />
            <FormInput
              label="ชื่อธนาคาร"
              placeholder="ระบุชื่อธนาคาร"
              required
              value={formData.bank_name}
              onChange={(v) => updateField("bank_name", v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติม..."
                value={formData.bank_description}
                type="textarea"
                rows={2}
                onChange={(v) => updateField("bank_description", v as string)}
              />
            </div>
          </div>
          <div className="mt-4">
            <IsActive
              value={!!formData.is_active}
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

      <DashboardMainTable<BankItem>
        title="รายการธนาคาร"
        subtitle="ธนาคารทั้งหมดในระบบ"
        icon={FaBuildingColumns}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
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
