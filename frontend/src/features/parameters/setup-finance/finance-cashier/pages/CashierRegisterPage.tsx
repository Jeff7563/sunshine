import { TbCash, TbList } from "react-icons/tb";
import { FaCashRegister } from "react-icons/fa6";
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
import type { CashierRegisterItem, CashierRegisterFormData } from "../types";
import {
  MOCK_CASHIERS,
  MOCK_BRANCHES,
  INITIAL_CASHIER_FORM,
} from "../../../../../mocks";

const CashierRegisterPage = () => {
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
  } = useSetupCrud<CashierRegisterItem, CashierRegisterFormData>({
    initialData: MOCK_CASHIERS as any,
    initialForm: INITIAL_CASHIER_FORM as any,
    idField: "cashier_register_id",
    searchFields: ["register_id", "register_name", "branch_name"],
    toFormData: (item: CashierRegisterItem) => ({
      branch_id: String(item.branch_id),
      branch_name: item.branch_name,
      register_id: item.register_id,
      register_name: item.register_name,
      details: item.details ?? "",
      is_active: item.is_active ?? true,
    }),
    toItem: (form: CashierRegisterFormData, id: number) => ({
      id,
      cashier_register_id: id,
      ...form,
      branch_id: String(form.branch_id),
    }),
    validate: (form: CashierRegisterFormData) =>
      !form.register_id || !form.register_name || !form.branch_id
        ? "กรุณากรอกข้อมูลให้ครบถ้วน"
        : null,
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบจุดรับชำระนี้?",
    entityLabel: "จุดรับชำระ",
  });

  const columns: ColumnDefinition<CashierRegisterItem>[] = [
    {
      header: "รหัสจุดรับชำระ",
      key: "register_id",
      width: "15%",
    },
    {
      header: "ชื่อจุดรับชำระ",
      key: "register_name",
      width: "30%",
    },
    {
      header: "สาขา",
      key: "branch_name",
      width: "25%",
      render: (item) => item.branch_name || "-",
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
          onDelete={() => handleDelete(item.cashier_register_id)}
        />
      ),
    },
  ];

  const getBranchDisplay = (branchId: number | string) => {
    const branch = MOCK_BRANCHES.find((b) => b.branch_id === Number(branchId));
    return branch ? `${branch.branch_code} - ${branch.branch_name}` : "";
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="จุดรับชำระเงิน"
        subtitle="จัดการข้อมูลจุดรับชำระเงินและเคาน์เตอร์แคชเชียร์"
        icon={FaCashRegister}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขจุดรับชำระ" : "เพิ่มจุดรับชำระใหม่"}
          icon={TbCash}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <LookupInput
              label="สาขา"
              placeholder="เลือกสาขา..."
              required
              value={String(formData.branch_id)}
              displayValue={getBranchDisplay(formData.branch_id)}
              onSelect={(item) =>
                updateField("branch_id", String((item as any).branch_id))
              }
              onChange={() => {}}
              lookupTitle="เลือกสาขา"
              lookupColumns={[
                { key: "branch_code", label: "รหัสสาขา", width: "30%" },
                { key: "branch_name", label: "ชื่อสาขา", width: "70%" },
              ]}
              lookupData={MOCK_BRANCHES as any}
            />
            <FormInput
              label="รหัสจุดรับชำระ"
              placeholder="เช่น CS01"
              required
              value={formData.register_id}
              onChange={(v) => updateField("register_id", v as string)}
            />
            <FormInput
              label="ชื่อจุดรับชำระ"
              placeholder="ระบุชื่อจุดรับชำระ"
              required
              value={formData.register_name}
              onChange={(v) => updateField("register_name", v as string)}
            />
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

      <DashboardMainTable<CashierRegisterItem>
        title="รายการจุดรับชำระ"
        subtitle="จุดรับชำระเงินทั้งหมดในระบบ"
        icon={TbList}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อจุดรับชำระ, สาขา..."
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

export default CashierRegisterPage;
