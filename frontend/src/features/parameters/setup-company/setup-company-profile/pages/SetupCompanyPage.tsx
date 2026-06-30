import { useEffect, useMemo, useState } from "react";
import { TbBuilding } from 'react-icons/tb';
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import SetupAddButton from "../../../shared/components/SetupAddButton";
import FormInput from "../../../shared/components/FormInput";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useOgCompany, useOgPrefixesCompany } from "@/regionAPI";
import type {
  OgCompanyUpsertPayload as CompanySetupFormData,
  OgCompanyRecord as CompanyProfileItem,
} from "@/regionAPI";
import type { ColumnDefinition } from "@/components";
import ActionButtons from "../../../shared/components/ActionButtons";
import NotifySave from '@/components/notifysave/NotifySave';
import {
  validateForm,
  companyProfileSchema,
} from "../../../../../utils/validation";

const defaultFormData: CompanySetupFormData = {
  prefix_id: undefined,
  company_name: "",
  address_line: "",
  phone_number: "",
  tax_id: "",
  email: "",
  is_active: true,
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const SetupCompanyPage = () => {
  const {
    data: items,
    loading,
    error,
    createOgCompany: createCompanySetup,
    updateOgCompany: updateCompanySetup,
    deleteOgCompany: deleteCompanySetup,
  } = useOgCompany();
  const { data: prefixes } = useOgPrefixesCompany();
  const prefixOptions = useMemo(
    () =>
      (prefixes || [])
        .filter((p) => p.id != null)
        .map((p) => ({ value: p.id as number, label: `${p.code_prefix} - ${p.prefix_name}` })),
    [prefixes]
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<CompanySetupFormData>(defaultFormData);
    const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["company_name", "phone_number", "tax_id"],
      }),
    [items, searchTerm],
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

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
          onEdit={() => handleEdit(item)}
          onDelete={() =>
            item.id !== undefined ? handleDelete(item.id) : undefined
          }
        />
      ),
    },
  ];

  const validateFormData = () => {
    const errors = validateForm(companyProfileSchema, formData);
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find(
        (err) => typeof err === "string",
      );
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        (firstError as string) || "กรุณาตรวจสอบข้อมูลที่กรอก",
      );
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
  };

  const handleSubmit = async () => {
      console.log("ข้อมูลที่กำลังจะบันทึก (Form Data):", formData);
    if (!validateFormData()) return;
    try {
      if (editingId !== null) {
        await updateCompanySetup(editingId, formData);
      } else {
        await createCompanySetup(formData);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving company setup:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลบริษัทได้",
      );
    }
  };

  const handleEdit = (item: CompanyProfileItem) => {
    setEditingId(item.id ?? null);
    setFormData({
      prefix_id: item.prefix_id,
      company_name: item.company_name,
      address_line: item.address_line,
      phone_number: item.phone_number,
      tax_id: item.tax_id,
      email: item.email,
      is_active: item.is_active,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
    );

    if (!result.isConfirmed) return;

    try {
      await deleteCompanySetup(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting company setup:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลบริษัทได้",
      );
    }
  };

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาชื่อบริษัท, เบอร์โทร, เลขภาษี..."
        />
      </div>
      {editingId !== null && (
        <SetupAddButton onClick={resetForm} label="เพิ่มข้อมูลใหม่" />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ข้อมูลบริษัท"
        subtitle="Setup Company Profile - จัดการข้อมูลบริษัท"
        icon={TbBuilding}
      />

      <FormSection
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
            onChange={(v) => setFormData({ ...formData, prefix_id: v ? Number(v) : undefined })}
          />
          <FormInput
            label="ชื่อบริษัท"
            placeholder="ระบุชื่อบริษัท"
            value={formData.company_name}
            onChange={(value) =>
              setFormData({ ...formData, company_name: String(value) })
            }
            required
          />
          <FormInput
            label="เบอร์โทรศัพท์"
            placeholder="ระบุเบอร์โทรศัพท์"
            type="tel"
            value={formData.phone_number}
            onChange={(value) =>
              setFormData({ ...formData, phone_number: String(value) })
            }
            required
            allowDigitsOnly
            maxLength={10}
          />

          <FormInput
            label="ที่อยู่"
            placeholder="ระบุที่อยู่บริษัท"
            value={formData.address_line ?? ""}
            onChange={(value) =>
              setFormData({ ...formData, address_line: String(value) })
            }
          />

          <FormInput
            label="เลขประจำตัวผู้เสียภาษี"
            placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
            value={formData.tax_id ?? ""}
            onChange={(value) =>
              setFormData({ ...formData, tax_id: String(value) })
            }
            allowDigitsOnly
          />
          <FormInput
            label="E-mail"
            placeholder="example@company.com"
            type="email"
            value={formData.email}
            onChange={(value) =>
              setFormData({ ...formData, email: String(value) })
            }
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
            onChange={(v) => setFormData({ ...formData, is_active: v })}
          />
        </div>
      </FormSection>

      <DashboardMainTable
        title="รายการข้อมูลบริษัท"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={paginatedItems}
        loading={loading}
        error={error}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={headerActions}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default SetupCompanyPage;
