import { useRef } from "react";
import { TbBook2 } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import { LookupInput } from "@/components";
import type { LookupColumn } from "@/components/forms/LookupModal";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import NotifySave from "@/components/notifysave/NotifySave";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import ActionButtons from "@/components/setup/ActionButtons";
import { useBkBankCompany } from "@/regionAPI/bk";
import type { BkPassbookRecord, BkBankCompanyRecord } from "@/regionAPI/bk";
import { usePassbookPage } from '@/regionAPI/bk/bk_passbook/usePassbookPage';

const CHART_OF_ACCOUNTS_DATA: Record<string, unknown>[] = [];

const bankLookupColumns: LookupColumn[] = [
  { key: "bank_company_code", label: "รหัสธนาคาร" },
  { key: "bank_company_name", label: "ชื่อธนาคาร" },
];

const chartOfAccountsLookupColumns: LookupColumn[] = [
  { key: "account_code", label: "รหัสบัญชี" },
  { key: "account_name", label: "ชื่อบัญชี" },
  { key: "account_group", label: "กลุ่มบัญชี" },
];

const passbookLookupColumns: LookupColumn[] = [
  { key: "account_number", label: "เลขที่บัญชี" },
  { key: "bank_name", label: "ธนาคาร" },
  { key: "description", label: "ชื่อบัญชี" },
];

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const PassBookPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);
  const { data: bankCompanyItems } = useBkBankCompany();

  const {
    editingId,
    formData,
    setFormData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    items,
  } = usePassbookPage();

  const handleEditWithScroll = (item: BkPassbookRecord) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<BkPassbookRecord>[] = [
    {
      header: "เลขที่บัญชี",
      key: "account_number",
      width: "18%",
      render: (item) => (
        <span className="font-medium text-gray-900">{item.account_number}</span>
      ),
    },
    {
      header: "ธนาคาร",
      key: "bank_name",
      width: "15%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">{item.bank_name}</div>
          <div className="text-xs text-gray-500">{item.bank_code || "-"}</div>
        </div>
      ),
    },
    {
      header: "ชื่อบัญชี",
      key: "description",
      width: "20%",
      render: (item) => (
        <span className="text-sm text-gray-700">{item.description || "-"}</span>
      ),
    },
    {
      header: "รหัสบัญชี",
      key: "account_code",
      width: "20%",
      render: (item) => (
        <div>
          <div className="font-medium text-gray-900">
            {item.account_code || "-"}
          </div>
          <div className="text-xs text-gray-500">{item.account_name || ""}</div>
        </div>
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
      align: "center",
      width: "15%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEditWithScroll(item)}
          onDelete={() => handleDelete(item.bk_passbook_id ?? 0)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สมุดบัญชีนำฝาก"
        subtitle="Setup รหัสบัญชีนำฝาก - จัดการข้อมูลบัญชีนำฝากเงิน"
        icon={FaBuildingColumns}
      />

      <FormSection
        ref={formSectionRef}
        title={editingId !== null ? "แก้ไขบัญชีนำฝาก" : "เพิ่มบัญชีนำฝากใหม่"}
        icon={TbBook2}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <LookupInput
            label="เลขที่บัญชี"
            placeholder="เช่น 123-4-56789-0"
            value={formData.account_number}
            displayValue={formData.account_number}
            onChange={(value) => updateField("account_number", value)}
            onSelect={(item) => {
              const selectedItem = item as unknown as BkPassbookRecord;
              setFormData({
                ...formData,
                account_number: String(selectedItem.account_number ?? ""),
                bank_code: String(selectedItem.bank_code ?? ""),
                bank_name: String(selectedItem.bank_name ?? ""),
                description: String(selectedItem.description ?? ""),
                account_code: String(selectedItem.account_code ?? ""),
                account_name: String(selectedItem.account_name ?? ""),
              });
            }}
            lookupColumns={passbookLookupColumns}
            lookupData={items as unknown as Record<string, unknown>[]}
            lookupTitle="ค้นหาบัญชีนำฝาก"
            required
          />

          <LookupInput
            label="ธนาคาร"
            placeholder="เลือกธนาคาร..."
            value={formData.bank_code}
            displayValue=""
            onChange={(value) => updateField("bank_code", value)}
            onSelect={(item) => {
              setFormData({
                ...formData,
                bank_code: String(
                  (item as unknown as BkBankCompanyRecord).bank_company_code ?? "",
                ),
                bank_name: String(
                  (item as unknown as BkBankCompanyRecord).bank_company_name ?? "",
                ),
              });
            }}
            lookupColumns={bankLookupColumns}
            lookupData={(
              bankCompanyItems as unknown as Record<string, unknown>[]
            ).filter((b) => (b as unknown as BkBankCompanyRecord).is_active !== false)}
            lookupTitle="ค้นหาธนาคาร"
            required
          />

          <LookupInput
            label="รหัสบัญชี"
            placeholder="เลือกรหัสบัญชี..."
            value={formData.account_code || ""}
            displayValue=""
            onChange={(value) => updateField("account_code", value)}
            onSelect={(item) => {
              const account = item as { account_code?: string; account_name?: string };
              setFormData({
                ...formData,
                account_code: String(account.account_code ?? ""),
                account_name: String(account.account_name ?? ""),
              });
            }}
            lookupColumns={chartOfAccountsLookupColumns}
            lookupData={CHART_OF_ACCOUNTS_DATA.filter(
              (c) => (c as { is_active?: boolean }).is_active !== false,
            )}
            lookupTitle="ค้นหารหัสบัญชี "
          />

          <FormInput
            label="ชื่อบัญชี"
            placeholder="เช่น บัญชีออมทรัพย์ - สาขาเซ็นทรัลพลาซา"
            value={formData.description}
            onChange={(value) => updateField("description", String(value))}
            required
          />

          <div className="md:col-span-2">
            <FormInput
              label="หมายเหตุ"
              placeholder="รายละเอียดเพิ่มเติม..."
              type="textarea"
              rows={1}
              value={formData.notes || ""}
              onChange={(value) => updateField("notes", String(value))}
            />
          </div>

          <div className="flex items-center">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable
        title="รายการบัญชีนำฝาก"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaBuildingColumns}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        headerActions={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาเลขที่บัญชี, ธนาคาร, ชื่อบัญชี..."
            />
          </div>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default PassBookPage;
