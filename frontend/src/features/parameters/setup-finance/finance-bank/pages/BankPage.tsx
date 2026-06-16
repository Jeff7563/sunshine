import { useState, useMemo } from "react";
import { TbBuildingBank } from "react-icons/tb";
import { FaBuildingColumns } from "react-icons/fa6";
import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import type { BankItem, BankFormData } from "../types";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import { useBkBankCompany } from "@/regionAPI/bk";

const BankPage = () => {
  const { data: banks, loading, createBkBankCompany, updateBkBankCompany } = useBkBankCompany();
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  const defaultFormData: BankFormData = {
    bank_company_code: "",
    bank_company_name: "",
    description: "",
    is_active: true,
  };
  const [formData, setFormData] = useState<BankFormData>(defaultFormData);

  const filteredBanks = useMemo(() => {
    return banks.filter(
      (b) =>
        b.bank_company_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.bank_company_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [banks, searchTerm]);

  const paginatedBanks = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredBanks.slice(start, start + pageSize);
  }, [filteredBanks, currentPage, pageSize]);

  const handleEdit = (item: BankItem) => {
    setEditingId(item.id || null);
    setFormData({
      bank_company_code: item.bank_company_code || "",
      bank_company_name: item.bank_company_name || "",
      description: item.description || "",
      is_active: item.is_active !== undefined ? item.is_active : true,
    });
    // scroll to top smoothly
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData(defaultFormData);
  };

  const handleSubmit = async () => {
    try {
      if (editingId) {
        await updateBkBankCompany(editingId, formData);
      } else {
        await createBkBankCompany(formData);
      }
      resetForm();
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  };

  const columns: ColumnDefinition<BankItem>[] = [
    {
      header: "รหัสธนาคาร",
      key: "bank_company_code",
      width: "15%",
    },
    {
      header: "ชื่อธนาคาร",
      key: "bank_company_name",
      width: "25%",
    },
    {
      header: "รายละเอียดธนาคาร",
      key: "description",
      width: "25%",
      render: (item) => item.description || "-",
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
      width: "10%",
      render: (item) => (
        <button
          onClick={() => handleEdit(item)}
          className="text-primary-600 hover:text-primary-800 font-medium text-sm transition-colors"
        >
          แก้ไข
        </button>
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

      <FormSection
        id="form-section"
        title={
          editingId !== null ? "แก้ไขข้อมูลธนาคาร" : "เพิ่มข้อมูลธนาคารใหม่"
        }
        icon={TbBuildingBank}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-4 items-end">
          <FormInput
            label="รหัสธนาคาร"
            placeholder="ระบุรหัสธนาคาร"
            required
            value={formData.bank_company_code}
            onChange={(val) => setFormData({ ...formData, bank_company_code: String(val) })}
            disabled={editingId !== null} // Usually code is not editable
          />
          <FormInput
            label="ชื่อธนาคาร"
            placeholder="ระบุชื่อธนาคาร"
            required
            value={formData.bank_company_name}
            onChange={(val) => setFormData({ ...formData, bank_company_name: String(val) })}
          />
          <FormInput
            label="รายละเอียดธนาคาร"
            placeholder="ระบุรายละเอียดเพิ่มเติม..."
            value={formData.description || ""}
            onChange={(val) => setFormData({ ...formData, description: String(val) })}
          />
          <div className="pb-2">
            <IsActive 
              value={!!formData.is_active} 
              onChange={(val) => setFormData({ ...formData, is_active: val })} 
            />
          </div>
        </div>

        <SetupFormActions
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          submitDisabled={!formData.bank_company_code || !formData.bank_company_name}
         formData={formData}/>
      </FormSection>

      <DashboardMainTable<BankItem>
        title="รายการธนาคาร"
        subtitle="รายการข้อมูลธนาคาร"
        icon={FaBuildingColumns}
        columns={columns}
        data={paginatedBanks}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลค้นหา" : "ไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อธนาคาร..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มข้อมูลธนาคารใหม่" />
            )}
          </>
        }
        pagination={{
          currentPage,
          totalItems: filteredBanks.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize,
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default BankPage;
