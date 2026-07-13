import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TbBuilding } from "react-icons/tb";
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
import { useCompanyPage } from '@/regionAPI/og/og_company/controller';
import InlineCreateSelect from "@/components/forms/InlineCreateSelect";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import { getFirstValidationError } from "@/utils/schemas";
import { companyPrefixSchema } from "@/regionAPI/og/og_prefixes_company/schemas";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

type PrefixFormState = {
  code_prefix: string;
  prefix_name: string;
  is_active: boolean;
};

const INITIAL_PREFIX_FORM: PrefixFormState = {
  code_prefix: "",
  prefix_name: "",
  is_active: true,
};

const SetupCompanyPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);
  const { data: prefixes, createPrefixesCompany } = useOgPrefixesCompany();

  const safePrefixes = useMemo(() => prefixes ?? [], [prefixes]);
  const [isPrefixModalOpen, setIsPrefixModalOpen] = useState(false);
  const [prefixForm, setPrefixForm] = useState<PrefixFormState>(INITIAL_PREFIX_FORM);
  const [prefixSaving, setPrefixSaving] = useState(false);
  const [prefixError, setPrefixError] = useState<string | null>(null);
  const [pendingPrefixSelect, setPendingPrefixSelect] = useState<{
    code_prefix: string;
    prefix_name: string;
  } | null>(null);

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

  const prefixOptions = useMemo(
    () =>
      safePrefixes
        .filter((p) => p.og_prefixes_company_id != null)
        .map((p) => ({
          value: p.og_prefixes_company_id as number,
          label: `${p.code_prefix} - ${p.prefix_name}`,
        })),
    [safePrefixes],
  );

  useEffect(() => {
    if (!pendingPrefixSelect) return;
    const found = safePrefixes.find(
      (p) =>
        p.og_prefixes_company_id != null &&
        p.code_prefix === pendingPrefixSelect.code_prefix &&
        p.prefix_name === pendingPrefixSelect.prefix_name,
    );
    if (found?.og_prefixes_company_id != null) {
      updateField("prefix_id", found.og_prefixes_company_id);
      setPendingPrefixSelect(null);
    }
  }, [pendingPrefixSelect, safePrefixes, updateField]);

  const handleEditWithScroll = useCallback((item: CompanyProfileItem) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [handleEdit]);

  const columns: ColumnDefinition<CompanyProfileItem>[] = useMemo(
    () => [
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
            className={item.is_active !== false ? "text-green-600" : "text-red-600"}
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
            onDelete={() => (item.company_os_id !== undefined ? handleDelete(item.company_os_id) : undefined)}
          />
        ),
      },
    ],
    [handleDelete, handleEditWithScroll],
  );

  const headerActions = useMemo(
    () => (
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาชื่อบริษัท, เบอร์โทร, เลขภาษี..."
        />
      </div>
    ),
    [searchTerm, setSearchTerm],
  );

  const openPrefixModal = useCallback((initialName: string) => {
    setPrefixError(null);
    setPrefixForm((prev) => ({
      ...prev,
      prefix_name: initialName ?? "",
    }));
    setIsPrefixModalOpen(true);
  }, []);

  const closePrefixModal = useCallback((force = false) => {
    if (prefixSaving && !force) return;
    setIsPrefixModalOpen(false);
    setPrefixError(null);
    setPrefixForm(INITIAL_PREFIX_FORM);
  }, [prefixSaving]);

  const handleCreatePrefix = useCallback(async () => {
    if (prefixSaving) return;
    const validationError = getFirstValidationError(companyPrefixSchema, prefixForm);
    if (validationError) {
      setPrefixError(validationError);
      return;
    }

    setPrefixSaving(true);
    setPrefixError(null);
    try {
      const payload = {
        code_prefix: prefixForm.code_prefix.trim(),
        prefix_name: prefixForm.prefix_name.trim(),
        is_active: prefixForm.is_active,
      };
      setPendingPrefixSelect({ code_prefix: payload.code_prefix, prefix_name: payload.prefix_name });
      await createPrefixesCompany(payload);
      closePrefixModal(true);
    } catch (e) {
      console.error(e);
      setPrefixError("บันทึกคำนำหน้าบริษัทไม่สำเร็จ");
    } finally {
      setPrefixSaving(false);
    }
  }, [closePrefixModal, createPrefixesCompany, prefixForm, prefixSaving]);

  const renderPrefixModal = () => {
    if (!isPrefixModalOpen) return null;

    return (
      <ModalFrame
        title="เพิ่มคำนำหน้าบริษัท"
        subtitle="เพิ่มข้อมูลคำนำหน้าใหม่ แล้วกลับมาเลือกในฟอร์มบริษัทได้ทันที"
        maxWidth="3xl"
        onClose={closePrefixModal}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="รหัสคำนำหน้า"
            placeholder="เช่น บจก."
            value={prefixForm.code_prefix}
            onChange={(v) =>
              setPrefixForm((prev) => ({ ...prev, code_prefix: String(v) }))
            }
          />
          <FormInput
            label="ชื่อคำนำหน้า"
            placeholder="เช่น บริษัท จำกัด"
            required
            value={prefixForm.prefix_name}
            onChange={(v) =>
              setPrefixForm((prev) => ({ ...prev, prefix_name: String(v) }))
            }
          />
        </div>

        <div className="mt-4">
          <IsActive
            value={prefixForm.is_active}
            onChange={(v) => setPrefixForm((prev) => ({ ...prev, is_active: v }))}
          />
        </div>

        {prefixError && (
          <div className="mt-3 text-sm font-medium text-red-600">
            {prefixError}
          </div>
        )}

        <NotifySave
          editingId={null}
          onCancel={closePrefixModal}
          onSubmit={handleCreatePrefix}
          formData={prefixForm}
          disabled={prefixSaving}
          submitLabel="บันทึกคำนำหน้า"
          confirmTitle="ยืนยันบันทึกคำนำหน้าบริษัท"
          confirmDescription="ต้องการบันทึกคำนำหน้าบริษัทนี้หรือไม่?"
        />
      </ModalFrame>
    );
  };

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
          <InlineCreateSelect
            label="รหัสคำนำหน้าบริษัท"
            placeholder="เลือกคำนำหน้าบริษัท"
            options={prefixOptions}
            value={formData.prefix_id}
            onChange={(v) => updateField("prefix_id", v ? Number(v) : undefined)}
            onTriggerCreate={(search) => openPrefixModal(search)}
          />
          <FormInput
            label="ชื่อบริษัท"
            placeholder="ระบุชื่อบริษัท"
            value={formData.company_name ?? ""}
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
            value={formData.is_active ?? false}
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

      {renderPrefixModal()}
    </div>
  );
};

export default SetupCompanyPage;
