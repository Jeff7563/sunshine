import { FaCar } from "react-icons/fa6";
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
import { usePdProductSegment } from "@/regionAPI/pd/pd_product_setup_segment/hook";
import { useState, useMemo, useEffect } from "react";
import { Alert } from "../../../../../utils/sweetalert";
import { filterItems } from "../../../shared/utils/filterUtils";

// ─── Types ─────────────────────────────────────────────────────────────

interface SegmentFormData {
  code: string;
  name: string;
  is_active: boolean;
}

const INITIAL_FORM: SegmentFormData = {
  code: "",
  name: "",
  is_active: true,
};

// ─── Component ──────────────────────────────────────────────────────────

interface SegmentPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const SegmentPage = ({
  hideTable = false,
  hideForm = false,
}: SegmentPageProps) => {
  // 1. First, initialize the CRUD hook
  const {
    data: items,
    loading,
    error,
    createSegment,
    updateSegment,
    deleteSegment,
  } = usePdProductSegment();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<SegmentFormData>(INITIAL_FORM);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["code", "name"],
      }),
    [items, searchTerm],
  );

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

  const handleSubmit = async () => {
    if (!formData.code.trim() || !formData.name.trim()) {
      await Alert.error(
        "กรุณากรอกข้อมูล",
        "รหัสและชื่อระบบเกียร์จำเป็นต้องกรอก",
      );
      return;
    }
    try {
      if (editingId !== null) {
        await updateSegment(editingId, {
          code: formData.code.trim(),
          name: formData.name.trim(),
          is_active: formData.is_active,
        });
        await Alert.success("อัพเดตสำเร็จ", "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createSegment({
          code: formData.code.trim(),
          name: formData.name.trim(),
          is_active: formData.is_active,
        });
        await Alert.success("บันทึกสำเร็จ", "ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาด",
      );
    } finally {
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      is_active: item.is_active ?? true,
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
      await deleteSegment(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาด",
      );
    }
  };

  const columns: ColumnDefinition<any>[] = [
    {
      header: "รหัสระบบเกียร์",
      key: "code",
      width: "20%",
    },
    {
      header: "ชื่อระบบเกียร์",
      key: "name",
      width: "50%",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "15%",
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
        title="ตั้งค่าผลิตภัณฑ์โครงสร้าง "
        subtitle="Setup ผลิตภัณฑ์โครงสร้าง - จัดการข้อมูลผลิตภัณฑ์โครงสร้าง "
        icon={FaCar}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={
            editingId !== null
              ? "แก้ไขข้อมูลผลิตภัณฑ์โครงสร้าง"
              : "เพิ่มข้อมูลผลิตภัณฑ์โครงสร้างใหม่"
          }
        >
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded mb-4">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="รหัสระบบเกียร์"
              placeholder="เช่น MT, AT, CVT"
              value={formData.code}
              onChange={(v) => setFormData({ ...formData, code: String(v) })}
              required
            />
            <FormInput
              label="ชื่อระบบเกียร์"
              placeholder="เช่น เกียร์ธรรมดา, ออโต้, CVT"
              value={formData.name}
              onChange={(v) => setFormData({ ...formData, name: String(v) })}
              required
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
            formData={formData}
          />
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable
          title="รายการผลิตภัณฑ์โครงสร้าง (ระบบเกียร์)"
          subtitle={`${filteredItems.length} รายการ`}
          icon={FaCar}
          columns={columns}
          data={pagedItems}
          loading={loading}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อผลิตภัณฑ์โครงสร้าง..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มผลิตภัณฑ์โครงสร้างใหม่"
                />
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
      )}
    </div>
  );
};

export default SegmentPage;
