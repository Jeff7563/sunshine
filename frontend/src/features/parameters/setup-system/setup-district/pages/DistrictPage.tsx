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
import { provinceApi } from "../../setup-provinces/services/provinceApi";
import { districtApi } from "../../setup-district/services/districtApi";
import type {
  DistrictFormData,
  DistrictItem,
} from "../../setup-district/types";
import type { ProvinceItem } from "../../setup-provinces/types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const defaultFormData: DistrictFormData = {
  province_code: "",
  province_name: "",
  district_code: "",
  district_name: "",
  is_active: true,
};

// Province lookup columns for LookupModal
const provinceLookupColumns: LookupColumn[] = [
  { key: "province_code", label: "รหัสจังหวัด" },
  { key: "province_name", label: "ชื่อจังหวัด" },
];

// District lookup columns for LookupModal
const districtLookupColumns: LookupColumn[] = [
  { key: "district_code", label: "รหัสอำเภอ" },
  { key: "district_name", label: "ชื่ออำเภอ" },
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

// Get province name from code
const getProvinceName = (code: string, provinces: ProvinceItem[]): string => {
  if (!code) return "";
  const selected = provinces.find((item) => item.province_code === code);
  return selected?.province_name ?? "";
};

// Get display text for district code
const getDistrictDisplay = (
  code: string,
  districts: DistrictItem[],
): string => {
  if (!code) return "";
  const selected = districts.find((item) => item.district_code === code);
  if (!selected) return code;
  return `${selected.district_code}`;
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const DistrictPage = () => {
  const [items, setItems] = useState<DistrictItem[]>([]);
  const [provinces, setProvinces] = useState<ProvinceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<DistrictFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  // Filter districts by selected province for table display
  const filteredItems = useMemo(() => {
    let result = items;

    // Filter by province if a province is selected (for add/edit mode)
    if (showForm || editingId !== null) {
      if (formData.province_code) {
        result = result.filter(
          (item) => item.province_code === formData.province_code,
        );
      }
    }

    // Apply search filter
    if (searchTerm) {
      result = filterItems({
        items: result,
        searchTerm,
        searchFields: ["district_code", "district_name"],
      });
    }

    return result;
  }, [items, searchTerm, formData.province_code, showForm, editingId]);

  // Filter districts for district lookup (only show districts in selected province)
  const lookupDistricts = useMemo(() => {
    if (!formData.province_code) return [];
    return items.filter(
      (item) => item.province_code === formData.province_code,
    );
  }, [items, formData.province_code]);

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, formData.province_code, showForm, editingId]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    fetchProvinces();
    fetchItems();
  }, []);

  const fetchProvinces = async () => {
    try {
      const data = await provinceApi.getAll();
      const mappedData = data.map((item: any) => ({
        ...item,
        id: item.province_id,
      }));
      setProvinces(mappedData);
    } catch (err) {
      console.error("Error fetching provinces:", err);
    }
  };

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await districtApi.getAll();
      const mappedData = data.map((item: any) => ({
        ...item,
        id: item.district_id,
      }));
      setItems(mappedData);
    } catch (err) {
      console.error("Error fetching districts:", err);
      await Alert.error(
        "ไม่สามารถโหลดข้อมูลได้",
        err instanceof Error ? err.message : "ไม่สามารถดึงข้อมูลอำเภอได้",
      );
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDefinition<DistrictItem>[] = [
    {
      header: "รหัสจังหวัด",
      key: "province_code",
      width: "12%",
    },
    {
      header: "รหัสอำเภอ",
      key: "district_code",
      width: "15%",
    },
    {
      header: "ชื่ออำเภอ",
      key: "district_name",
      width: "30%",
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
    if (!formData.province_code.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาระบุรหัสจังหวัด");
      return false;
    }
    if (!formData.district_code.trim() || !formData.district_name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณารหัสอำเภอและชื่ออำเภอ");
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
        const updated = await districtApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? { ...updated, id: updated.district_id }
              : item,
          ),
        );
      } else {
        const created = await districtApi.create(formData);
        setItems((prev) => [...prev, { ...created, id: created.district_id }]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving district:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลอำเภอได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: DistrictItem) => {
    setEditingId(item.id);
    setFormData({
      province_code: item.province_code,
      province_name: item.province_name,
      district_code: item.district_code,
      district_name: item.district_name,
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
      await districtApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting district:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลอำเภอได้",
      );
    }
  };

  // Handle province change with cascading logic
  const handleProvinceChange = (code: string) => {
    setFormData({
      ...defaultFormData,
      province_code: code,
      province_name: getProvinceName(code, provinces),
    });
  };

  const handleProvinceSelect = (item: Record<string, unknown>) => {
    const province = item as unknown as ProvinceItem;
    const code = String(province.province_code ?? "");
    handleProvinceChange(code);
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
          placeholder="ค้นหารหัสอำเภอ, ชื่ออำเภอ..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รหัสอำเภอ"
        subtitle="Setup Districts - จัดการข้อมูลรหัสและชื่ออำเภอ"
        icon={TbMap2}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId !== null ? "แก้ไขรหัสอำเภอ" : "เพิ่มรหัสอำเภอใหม่"}
          icon={TbMap2}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Province Code with Lookup */}
            <LookupInput
              label="รหัสจังหวัด"
              placeholder="เช่น 10, 50, 20"
              value={formData.province_code}
              displayValue={getProvinceDisplay(
                formData.province_code,
                provinces,
              )}
              onChange={handleProvinceChange}
              onSelect={handleProvinceSelect}
              lookupColumns={provinceLookupColumns}
              lookupData={provinces as unknown as Record<string, unknown>[]}
              lookupTitle="ค้นหารหัสจังหวัด"
              required
            />

            {/* Province Name (read-only display) */}
            <FormInput
              label="ชื่อจังหวัด"
              placeholder="จะแสดงเมื่อเลือกรหัสจังหวัด"
              value={formData.province_name ?? ""}
              onChange={() => {}}
              readOnly
              disabled={!formData.province_code}
            />

            {/* District Code with Lookup (filtered by province) */}
            <LookupInput
              label="รหัสอำเภอ"
              placeholder={
                formData.province_code
                  ? "เช่น 1001, 5001, 2001"
                  : "กรุณาเลือกรหัสจังหวัดก่อน"
              }
              value={formData.district_code}
              displayValue={getDistrictDisplay(
                formData.district_code,
                lookupDistricts,
              )}
              onChange={(value) =>
                setFormData({ ...formData, district_code: value })
              }
              onSelect={(item) => {
                const district = item as unknown as DistrictItem;
                setFormData({
                  ...formData,
                  district_code: String(district.district_code ?? ""),
                  district_name: String(district.district_name ?? ""),
                });
              }}
              lookupColumns={districtLookupColumns}
              lookupData={
                lookupDistricts as unknown as Record<string, unknown>[]
              }
              lookupTitle="ค้นหารหัสอำเภอ"
              required
            />

            {/* District Name */}
            <FormInput
              label="ชื่ออำเภอ"
              placeholder={
                formData.province_code
                  ? "เช่น พระนคร, เมืองเชียงใหม่"
                  : "กรุณาเลือกรหัสจังหวัดก่อน"
              }
              value={formData.district_name}
              onChange={(value) =>
                setFormData({ ...formData, district_name: String(value) })
              }
              disabled={!formData.province_code}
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
        title="รายการอำเภอ"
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

export default DistrictPage;
