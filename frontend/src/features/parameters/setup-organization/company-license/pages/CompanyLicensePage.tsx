import { useState, useMemo, useRef, useEffect } from "react";
import { TbX, TbShieldCheck } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaCertificate } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useCompanySetup } from "@/regionAPI/og/og_setup_company/hook";
import type {
  OgSetupCompanyRecord,
  OgSetupCompanyUpsertPayload,
} from "@/regionAPI/og/og_setup_company/types";
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition  } from '@/components';
import IsActive from "@/features/parameters/shared/components/IsActive";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const generateLicenseKey = () => {
  const year = new Date().getFullYear();
  const s1 = Math.random().toString(36).substring(2, 7).toUpperCase();
  const s2 = Math.random().toString(36).substring(2, 7).toUpperCase();
  const s3 = Math.random().toString(36).substring(2, 7).toUpperCase();
  const s4 = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `ENT-${year}-${s1}-${s2}-${s3}-${s4}`;
};

const getInitialFormData = (): OgSetupCompanyUpsertPayload => ({
  License_Key: generateLicenseKey(),
  company_name: "",
  address_line: "",
  phone_number: "",
  tax_id: "",
  email: "",
});

const CompanyLicensePage = () => {
  const {
    data: items,
    loading,
    createCompanySetup,
    updateCompanySetup,
    deleteCompanySetup,
  } = useCompanySetup();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<OgSetupCompanyUpsertPayload>(getInitialFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["License_Key", "company_name", "phone_number", "tax_id"],
      }),
    [items, searchTerm],
  );

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const columns: ColumnDefinition<OgSetupCompanyRecord>[] = [
    {
      header: "เลขที่ลิขสิทธิ์ซอฟต์แวร์",
      key: "License_Key",
      width: "20%",
    },
    {
      header: "ชื่อบริษัท",
      key: "company_name",
      width: "25%",
    },
    {
      header: "ที่อยู่",
      key: "address_line",
      width: "20%",
      render: (item) => item.address_line || "-",
    },
    {
      header: "เบอร์โทร",
      key: "phone_number",
      width: "12%",
      render: (item) => item.phone_number || "-",
    },
    {
      header: "เลขประจำตัวภาษี",
      key: "tax_id",
      width: "12%",
      render: (item) => item.tax_id || "-",
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!formData.License_Key || !formData.company_name || !formData.phone_number) {
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด",
      );
      return;
    }

    try {
      if (editingId) {
        await updateCompanySetup(editingId, formData);
      } else {
        await createCompanySetup(formData);
      }

      await Alert.success(
        editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (error) {
      // error is handled in hook/api, but we can catch it here if we want to stop flow
    }
  };

  const handleEdit = (item: OgSetupCompanyRecord) => {
    if (!item.id) return;
    setEditingId(item.id);
    setFormData({
      License_Key: item.License_Key,
      company_name: item.company_name,
      address_line: item.address_line,
      phone_number: item.phone_number,
      tax_id: item.tax_id,
      email: item.email,
    });
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number | undefined) => {
    if (!id) return;
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );
    if (!result.isConfirmed) return;
    
    try {
      await deleteCompanySetup(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (e) {
      // Error handled in hook
    }
  };

  const resetForm = () => {
    setFormData(getInitialFormData());
    setEditingId(null);
  };

  const headerActions = (
    <>
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาเลขลิขสิทธิ์, ชื่อบริษัท..."
        />
      </div>
      {editingId !== null && (
        <SetupAddButton onClick={resetForm} label="เพิ่มบริษัทลิขสิทธิ์ใหม่" />
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="บริษัทลิขสิทธิ์"
        subtitle=" จัดการข้อมูลบริษัทลิขสิทธิ์"
        icon={TbShieldCheck}
      />

      <FormSection
        ref={formSectionRef}
        title={editingId ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัทใหม่"}
        className="transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex flex-col">
            <FormInput
              label="เลขที่ลิขสิทธิ์ซอฟต์แวร์"
              placeholder="เช่น ENT-2026-A1B2C-D3E4F-G5H6I-J7K8L"
              value={formData.License_Key || ""}
              onChange={(value) =>
                setFormData({ ...formData, License_Key: String(value) })
              }
              required
            />
            <div className="flex justify-end mt-1">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, License_Key: generateLicenseKey() })}
                className="text-xs text-primary-500 hover:text-primary-600 font-semibold"
              >
                สุ่มเลขใหม่
              </button>
            </div>
          </div>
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
            label="อีเมล"
            type="email"
            placeholder="อีเมล"
            value={formData.email}
            onChange={(value) =>
              setFormData({ ...formData, email: String(value) })
            }
          />
          <FormInput
            label="ที่อยู่"
            placeholder="ที่อยู่"
            value={formData.address_line}
            onChange={(value) =>
              setFormData({ ...formData, address_line: String(value) })
            }
          />
          <FormInput
            label="เบอร์โทร"
            placeholder="เบอร์โทร 9-10 หลัก"
            type="tel"
            value={formData.phone_number}
            onChange={(value) =>
              setFormData({ ...formData, phone_number: String(value) })
            }
            allowDigitsOnly={true}
            maxLength={10}
            required
          />
          <FormInput
            label="เลขประจำตัวภาษี"
            placeholder="เลขประจำตัวภาษี 13 หลัก"
            value={formData.tax_id}
            onChange={(value) =>
              setFormData({ ...formData, tax_id: String(value) })
            }
            allowDigitsOnly={true}
            maxLength={13}
          />
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-primary-500 text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
          </button>
          <button
            onClick={resetForm}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
          >
            <TbX className="w-4 h-4" />
            ยกเลิก
          </button>
        </div>
      </FormSection>

      <DashboardMainTable
        title="รายการบริษัทลิขสิทธิ์"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaCertificate}
        columns={columns}
        data={paginatedItems}
        loading={loading}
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

export default CompanyLicensePage;
