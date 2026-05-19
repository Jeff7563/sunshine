import { useEffect, useMemo, useState, useRef } from "react";
import { TbEdit, TbX, TbTrash, TbPlus, TbMap2 } from "react-icons/tb";
import { FaMapLocation } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import LookupInput from "../../../../../components/LookupInput";
import type { LookupColumn } from "../../../../../components/LookupModal";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { provinceApi } from "../services/provinceApi";
import type { ProvinceFormData, ProvinceItem } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const defaultFormData: ProvinceFormData = {
  province_code: "",
  province_name: "",
  is_active: true,
};

// Province lookup columns for LookupModal
const provinceLookupColumns: LookupColumn[] = [
  { key: "province_code", label: "รหัสจังหวัด" },
  { key: "province_name", label: "ชื่อจังหวัด" },
];

// Get display text for province code
const getProvinceDisplay = (
  code: string,
  provinces: ProvinceItem[],
): string => {
  if (!code) return "";
  const selected = provinces.find((item) => item.province_code === code);
  if (!selected) return code;
  return `${selected.province_code}`;
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const ProvincesPage = () => {
  const [items, setItems] = useState<ProvinceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<ProvinceFormData>(defaultFormData);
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
        searchFields: ["province_code", "province_name"],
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

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await provinceApi.getAll();
      const mappedData = data.map((item: any) => ({
        ...item,
        id: item.province_id,
      }));
      setItems(mappedData);
    } catch (err) {
      console.error("Error fetching provinces:", err);
      await Alert.error(
        "ไม่สามารถโหลดข้อมูลได้",
        err instanceof Error ? err.message : "ไม่สามารถดึงข้อมูลจังหวัดได้",
      );
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDefinition<ProvinceItem>[] = [
    {
      header: "รหัสจังหวัด",
      key: "province_code",
      width: "15%",
    },
    {
      header: "ชื่อจังหวัด",
      key: "province_name",
      width: "25%",
    },

    {
      header: "สถานะ",
      align: "center",
      width: "150px",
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
      width: "20%",
      render: (item) => (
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

  const validateForm = () => {
    if (!formData.province_code.trim() || !formData.province_name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสจังหวัดและชื่อจังหวัด");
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
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await provinceApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? { ...updated, id: updated.province_id }
              : item,
          ),
        );
      } else {
        const created = await provinceApi.create(formData);
        setItems((prev) => [...prev, { ...created, id: created.province_id }]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving province:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลจังหวัดได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: ProvinceItem) => {
    setEditingId(item.id);
    setFormData({
      province_code: item.province_code,
      province_name: item.province_name,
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

    try {
      await provinceApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting province:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลจังหวัดได้",
      );
    }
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
          placeholder="ค้นหารหัสจังหวัด, ชื่อจังหวัด..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รหัสจังหวัด"
        subtitle="Setup Provinces - จัดการข้อมูลรหัสและชื่อจังหวัด"
        icon={TbMap2}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null ? "แก้ไขรหัสจังหวัด" : "เพิ่มรหัสจังหวัดใหม่"
          }
          icon={TbMap2}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Province Code with Lookup */}
            <LookupInput
              label="รหัสจังหวัด"
              placeholder="เช่น 10, 11, 12"
              value={formData.province_code}
              displayValue={getProvinceDisplay(formData.province_code, items)}
              onChange={(value) =>
                setFormData({ ...formData, province_code: value })
              }
              onSelect={(item) => {
                setFormData({
                  ...formData,
                  province_code: String(
                    (item as unknown as ProvinceItem).province_code ?? "",
                  ),
                  province_name: String(
                    (item as unknown as ProvinceItem).province_name ?? "",
                  ),
                });
              }}
              lookupColumns={provinceLookupColumns}
              lookupData={items as unknown as Record<string, unknown>[]}
              lookupTitle="ค้นหารหัสจังหวัด"
              required
            />

            {/* Province Name */}
            <FormInput
              label="ชื่อจังหวัด"
              placeholder="เช่น กรุงเทพมหานคร, เชียงใหม่"
              value={formData.province_name}
              onChange={(value) =>
                setFormData({ ...formData, province_name: String(value) })
              }
              required
            />

            {/* Active Status */}
            <div className="flex items-center">
              <IsActive
                value={Boolean(formData.is_active ?? true)}
                onChange={(v) => setFormData({ ...formData, is_active: v })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการจังหวัด"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaMapLocation}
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

export default ProvincesPage;
