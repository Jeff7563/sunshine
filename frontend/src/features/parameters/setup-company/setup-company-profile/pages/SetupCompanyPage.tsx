import { useEffect, useMemo, useState, useRef } from "react";
import { TbX, TbBuilding } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import SetupAddButton from '../../../shared/components/SetupAddButton';
import FormInput from '../../../shared/components/FormInput';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import IsActive from '../../../shared/components/IsActive';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useCompanySetup } from '@/regionAPI';
import type { OgSetupCompanyUpsertPayload as CompanySetupFormData, OgSetupCompanyRecord as CompanyProfileItem } from '@/regionAPI';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import ActionButtons from '../../../shared/components/ActionButtons';
import { validateForm, companyProfileSchema } from "../../../../../utils/validation";


const defaultFormData: CompanySetupFormData = {
  license_key: "",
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
    createCompanySetup,
    updateCompanySetup,
    deleteCompanySetup,
  } = useCompanySetup();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<CompanySetupFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["license_key", "company_name", "phone_number", "tax_id"],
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
      header: "License Key",
      key: "license_key",
      width: "15%",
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
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateFormData()) return;

    setIsSaving(true);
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
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: CompanyProfileItem) => {
    setEditingId(item.id ?? null);
    setFormData({
      license_key: item.license_key,
      company_name: item.company_name,
      address_line: item.address_line,
      phone_number: item.phone_number,
      tax_id: item.tax_id,
      email: item.email,
      is_active: item.is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
    );

    if (!result.isConfirmed) return;

    try {
      await deleteCompanySetup(id);
      await Alert.success('ลบสำเร็จ', 'ข้อมูลถูกลบเรียบร้อยแล้ว');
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
          placeholder="ค้นหา License, ชื่อบริษัท, เบอร์โทร, เลขภาษี..."
        />
      </div>
      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} />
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

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัทใหม่"
          }
          icon={TbBuilding}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="License Key"
              placeholder="ระบุ License Key"
              value={formData.license_key}
              onChange={(value) =>
                setFormData({ ...formData, license_key: String(value) })
              }
              required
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
            <div className="md:col-span-2 lg:col-span-3">
              <FormInput
                label="ที่อยู่"
                placeholder="ระบุที่อยู่บริษัท"
                type="textarea"
                rows={3}
                value={formData.address_line ?? ''}
                onChange={(value) => setFormData({ ...formData, address_line: String(value) })}
              />
            </div>
            <FormInput
              label="เลขประจำตัวผู้เสียภาษี"
              placeholder="ระบุเลขประจำตัวผู้เสียภาษี"
              value={formData.tax_id ?? ''}
              onChange={(value) => setFormData({ ...formData, tax_id: String(value) })}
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

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orange-500 text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving
                ? "กำลังบันทึก..."
                : editingId !== null
                  ? "บันทึกการแก้ไข"
                  : "บันทึกข้อมูล"}
            </button>
            <button
              onClick={resetForm}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>

          <div>
            <IsActive
              value={formData.is_active}
              onChange={(v) => setFormData({ ...formData, is_active: v })}
            />
          </div>
        </FormSection>
      )}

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
