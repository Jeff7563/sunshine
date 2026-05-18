import { useState, useMemo, useRef, useEffect } from "react";
import { TbEdit, TbTrash, TbPlus, TbX, TbShieldCheck } from "react-icons/tb";
import { FaCertificate } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import { filterItems } from "../../../shared/utils/filterUtils";
import type {
  SoftwareLicenseCompany,
  SoftwareLicenseCompanyFormData,
} from "../types";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import IsActive from "@/features/parameters/shared/components/IsActive";

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const initialFormData: SoftwareLicenseCompanyFormData = {
  licenseNumber: "",
  companyName: "",
  address1: "",
  address2: "",
  phone: "",
  taxId: "",
  is_active: true,
};

const CompanyLicensePage = () => {
  const [items, setItems] = useState<SoftwareLicenseCompany[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<SoftwareLicenseCompanyFormData>(initialFormData);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["licenseNumber", "companyName", "phone", "taxId"],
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

  const columns: ColumnDefinition<SoftwareLicenseCompany>[] = [
    {
      header: "เลขที่ลิขสิทธิ์ซอฟต์แวร์",
      key: "licenseNumber",
      width: "20%",
    },
    {
      header: "ชื่อบริษัท",
      key: "companyName",
      width: "25%",
    },
    {
      header: "ที่อยู่",
      key: "address1",
      width: "20%",
      render: (item: SoftwareLicenseCompany) => item.address1 || "-",
    },
    {
      header: "เบอร์โทร",
      key: "phone",
      width: "12%",
      render: (item: SoftwareLicenseCompany) => item.phone || "-",
    },
    {
      header: "เลขประจำตัวภาษี",
      key: "taxId",
      width: "12%",
      render: (item: SoftwareLicenseCompany) => item.taxId || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "8%",
      render: (item: SoftwareLicenseCompany) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.is_active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
        >
          {item.is_active ? "เปิดใช้งาน" : "ปิดใช้งาน"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item: SoftwareLicenseCompany) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(item.id);
            }}
            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!formData.licenseNumber || !formData.companyName || !formData.phone) {
      await Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกข้อมูลที่จำเป็นทั้งหมด",
      );
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, ...formData } : item,
        ),
      );
      setEditingId(null);
    } else {
      const newItem: SoftwareLicenseCompany = {
        id: items.reduce((max, i) => Math.max(max, i.id), 0) + 1,
        ...formData,
      };
      setItems((prev) => [...prev, newItem]);
    }

    await Alert.success(
      editingId ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
      editingId
        ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
        : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
    );

    resetForm();
  };

  const handleEdit = (item: SoftwareLicenseCompany) => {
    setEditingId(item.id);
    setFormData({
      licenseNumber: item.licenseNumber,
      companyName: item.companyName,
      address1: item.address1,
      address2: item.address2,
      phone: item.phone,
      taxId: item.taxId,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );
    if (!result.isConfirmed) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มข้อมูล
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหาเลขลิขสิทธิ์, ชื่อบริษัท..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="บริษัทลิขสิทธิ์"
        subtitle=" จัดการข้อมูลบริษัทลิขสิทธิ์"
        icon={TbShieldCheck}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId ? "แก้ไขข้อมูลบริษัท" : "เพิ่มข้อมูลบริษัทใหม่"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="เลขที่ลิขสิทธิ์ซอฟต์แวร์"
              placeholder="เช่น LIC001, LIC002"
              value={formData.licenseNumber}
              onChange={(value) =>
                setFormData({ ...formData, licenseNumber: String(value) })
              }
              required
            />
            <FormInput
              label="ชื่อบริษัท"
              placeholder="ระบุชื่อบริษัท"
              value={formData.companyName}
              onChange={(value) =>
                setFormData({ ...formData, companyName: String(value) })
              }
              required
            />
            <FormInput
              label="ที่อยู่ 1"
              placeholder="ที่อยู่ 1"
              value={formData.address1}
              onChange={(value) =>
                setFormData({ ...formData, address1: String(value) })
              }
            />
            <FormInput
              label="ที่อยู่ 2"
              placeholder="ที่อยู่ 2"
              value={formData.address2}
              onChange={(value) =>
                setFormData({ ...formData, address2: String(value) })
              }
            />
            <FormInput
              label="เบอร์โทร"
              placeholder="เบอร์โทร"
              type="tel"
              value={formData.phone}
              onChange={(value) =>
                setFormData({ ...formData, phone: String(value) })
              }
              required
            />
            <FormInput
              label="เลขประจำตัวภาษี"
              placeholder="เลขประจำตัวภาษี"
              value={formData.taxId}
              onChange={(value) =>
                setFormData({ ...formData, taxId: String(value) })
              }
            />
            <div>
              <IsActive
                value={formData.is_active}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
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
      )}

      <DashboardMainTable
        title="รายการบริษัทลิขสิทธิ์"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaCertificate}
        columns={columns}
        data={paginatedItems}
        loading={false}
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
