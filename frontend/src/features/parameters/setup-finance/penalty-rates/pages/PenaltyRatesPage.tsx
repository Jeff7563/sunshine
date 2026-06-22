import { FaExclamationTriangle } from "react-icons/fa";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import FormInput from "@/features/parameters/shared/components/FormInput";
import type { ColumnDefinition } from "@/components";
import { useSlPenaltyRates } from "@/regionAPI/sl/sl_penalty_rates/hook";
import { useState, useMemo, useEffect } from "react";
import { Alert } from "../../../../../utils/sweetalert";

interface PenaltyRateFormData {
  rate_value: number | '';
  effective_start_date: string;
  effective_end_date: string;
  is_active: boolean;
}

const INITIAL_FORM: PenaltyRateFormData = {
  rate_value: '',
  effective_start_date: new Date().toISOString().split('T')[0] || '',
  effective_end_date: '',
  is_active: true,
};

const PenaltyRatesPage = () => {
  const {
    data: items,
    loading,
    error,
    createRate,
    updateRate,
    deleteRate,
  } = useSlPenaltyRates();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<PenaltyRateFormData>(INITIAL_FORM);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const search = searchTerm.toLowerCase();
      return String(item.rate_value).toLowerCase().includes(search);
    });
  }, [items, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const pagedItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, currentPage]);

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
  };

  const handleBeforeSubmit = async () => {
    if (formData.rate_value === '') {
      await Alert.error("กรุณากรอกข้อมูล", "ค่าอัตราเบี้ยปรับจำเป็นต้องกรอก");
      return false;
    }
    if (!formData.effective_start_date) {
      await Alert.error("กรุณากรอกข้อมูล", "วันที่เริ่มต้นจำเป็นต้องกรอก");
      return false;
    }

    return {
      "อัตราเบี้ยปรับ (%)": formData.rate_value,
      "วันที่มีผล (เริ่มต้น)": formData.effective_start_date,
      "วันที่มีผล (สิ้นสุด)": formData.effective_end_date || "-",
      "สถานะการใช้งาน": formData.is_active ? "เปิดใช้งาน" : "ปิดใช้งาน",
    };
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        rate_value: Number(formData.rate_value),
        effective_start_date: formData.effective_start_date,
        effective_end_date: formData.effective_end_date || null,
        is_active: formData.is_active,
      };

      if (editingId !== null) {
        await updateRate(editingId, payload);
        await Alert.success("อัพเดตสำเร็จ", "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createRate(payload);
        await Alert.success("บันทึกสำเร็จ", "ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      await Alert.error("บันทึกไม่สำเร็จ", err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      rate_value: item.rate_value,
      effective_start_date: item.effective_start_date ? item.effective_start_date.split('T')[0] : '',
      effective_end_date: item.effective_end_date ? item.effective_end_date.split('T')[0] : '',
      is_active: item.is_active ?? true,
    });
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?");
    if (!result.isConfirmed) return;
    try {
      await deleteRate(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      await Alert.error("ลบไม่สำเร็จ", err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    }
  };

  const columns: ColumnDefinition<any>[] = [
    {
      header: "อัตราเบี้ยปรับ (%)",
      key: "rate_value",
      width: "25%",
    },
    {
      header: "วันที่มีผล (เริ่มต้น)",
      key: "effective_start_date",
      width: "25%",
      render: (item) => item.effective_start_date ? item.effective_start_date.split('T')[0] : "-",
    },
    {
      header: "วันที่มีผล (สิ้นสุด)",
      key: "effective_end_date",
      width: "25%",
      render: (item) => item.effective_end_date ? item.effective_end_date.split('T')[0] : "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "15%",
      render: (item) => (
        <span className={item.is_active !== false ? "text-green-600" : "text-red-600"}>
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "80px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าอัตราเบี้ยปรับ"
        subtitle="Setup Penalty Rates - จัดการข้อมูลอัตราเบี้ยปรับ"
        icon={FaExclamationTriangle}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขอัตราเบี้ยปรับ" : "เพิ่มอัตราเบี้ยปรับใหม่"}
      >
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded mb-4">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <FormInput
            type="number"
            label="อัตราเบี้ยปรับ (%)"
            placeholder="เช่น 1.5, 2.0"
            value={formData.rate_value}
            onChange={(v) => setFormData({ ...formData, rate_value: v ? Number(v) : '' })}
            required
          />
          <FormInput
            type="date"
            label="วันที่มีผล (เริ่มต้น)"
            value={formData.effective_start_date}
            onChange={(v) => setFormData({ ...formData, effective_start_date: String(v) })}
            required
          />
          <FormInput
            type="date"
            label="วันที่มีผล (สิ้นสุด)"
            value={formData.effective_end_date}
            onChange={(v) => setFormData({ ...formData, effective_end_date: String(v) })}
          />
          <div className="mt-4">
            <IsActive
              value={formData.is_active}
              onChange={(v) => setFormData({ ...formData, is_active: v })}
            />
          </div>
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          onBeforeSubmit={handleBeforeSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable
        title="รายการอัตราเบี้ยปรับ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaExclamationTriangle}
        columns={columns}
        data={pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาอัตราเบี้ยปรับ..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มอัตราเบี้ยปรับใหม่" />
            )}
          </>
        }
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize: PAGE_SIZE,
          onPageChange: setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default PenaltyRatesPage;
