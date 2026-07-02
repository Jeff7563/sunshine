import { useRef } from "react";
import { TbBuilding } from 'react-icons/tb';
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import { useOgPrefixesCompany } from "@/regionAPI";
import type { OgCompanyRecord as CompanyProfileItem } from "@/regionAPI";
import type { ColumnDefinition } from "@/components";
import ActionButtons from "@/components/setup/ActionButtons";
import NotifySave from '@/components/notifysave/NotifySave';
import { useCompanyPage } from '@/regionAPI/og/og_company/useCompanyPage';
import { useMemo } from "react";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const SetupCompanyPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);
  const { data: prefixes } = useOgPrefixesCompany();
  const prefixOptions = useMemo(
    () =>
      (prefixes || [])
        .filter((p) => p.id != null)
        .map((p) => ({ value: p.id as number, label: `${p.code_prefix} - ${p.prefix_name}` })),
    [prefixes]
  );

  const {
    editingId,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    error,
    searchTerm,
    setSearchTerm,
  } = useCompanyPage();

  const handleEditWithScroll = (item: CompanyProfileItem) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<CompanyProfileItem>[] = [
    {
      header: "รหัสคำนำหน้า",
      key: "prefix_id",
      width: "15%",
      render: (item) => item.prefix_id?.toString() || "-",
    },
    {
      header: "ชื่อบริษัท",
      key: "company_name",
      width: "25%",
    },
    {
      header: "เบอร์โทรศัพท์",
      key: "phone_number",
      width: "15%",
    },
    {
      header: "เลขภาษี",
      key: "tax_id",
      width: "15%",
      render: (item) => item.tax_id || "-",
    },
    {
      header: "E-mail",
      key: "email",
      width: "15%",
      render: (item) => item.email || "-",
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
          onDelete={() =>
            item.id !== undefined ? handleDelete(item.id) : undefined
          }
        />
      ),
    },
  ];

  const headerActions = (
    <div className="w-80">
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหาชื่อบริษัท, เบอร์โทร, เลขภาษี..."
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ข้อมูลบริษัท"
        subtitle="Setup Company Profile - จัดการข้อมูลบริษัท"
        icon={TbBuilding}
      />

      <FormSection
        ref={formSectionRef}
        id="form-section"
        title={
          editingId !== null ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัทใหม่"
        }
        icon={TbBuilding}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            type="select"
            label="รหัสคำนำหน้าบริษัท"
            placeholder="เลือกคำนำหน้าบริษัท"
            options={prefixOptions}
            value={formData.prefix_id?.toString() || ""}
            onChange={(v) => updateField("prefix_id", v ? Number(v) : undefined)}
          />
          <FormInput
            label="ชื่อบริษัท"
            placeholder="ระบุชื่อบริษัท"
            value={formData.company_name}
            onChange={(value) => updateField("company_name", String(value))}
            required
          />
          <FormInput
            label="เบอร์โทรศัพท์"
            placeholder="ระบุเบอร์โทรศัพท์"
            type="tel"
            value={formData.phone_number}
            onChange={(value) => updateField("phone_number", String(value))}
            required
            allowDigitsOnly
            maxLength={10}
          />
          <FormInput
            label="ที่อยู่"
            placeholder="ระบุที่อยู่บริษัท"
            value={formData.address_line ?? ""}
            onChange={(value) => updateField("address_line", String(value))}
          />
          <FormInput
            label="เลขประจำตัวผู้เสียภาษี"
            placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
            value={formData.tax_id ?? ""}
            onChange={(value) => updateField("tax_id", String(value))}
            allowDigitsOnly
          />
          <FormInput
            label="E-mail"
            placeholder="example@company.com"
            type="email"
            value={formData.email}
            onChange={(value) => updateField("email", String(value))}
            required
            allowNoThai
          />
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />

        <div>
          <IsActive
            value={formData.is_active}
            onChange={(v) => updateField("is_active", v)}
          />
        </div>
      </FormSection>

      <DashboardMainTable
        title="รายการข้อมูลบริษัท"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        error={error}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={headerActions}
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

export default SetupCompanyPage;
