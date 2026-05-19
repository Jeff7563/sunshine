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
import { subDistrictApi } from "../services/subDistrictApi";
import type { SubDistrictFormData, SubDistrictItem } from "../types";
import type { ProvinceItem } from "../../setup-provinces/types";
import type { DistrictItem } from "../../setup-district/types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const defaultFormData: SubDistrictFormData = {
  province_code: "",
  province_name: "",
  district_code: "",
  district_name: "",
  sub_district_code: "",
  sub_district_name: "",
  postal_code: "",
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

// Sub-district lookup columns for LookupModal
const subDistrictLookupColumns: LookupColumn[] = [
  { key: "sub_district_code", label: "รหัสตำบล" },
  { key: "sub_district_name", label: "ชื่อตำบล" },
  { key: "postal_code", label: "รหัสไปรษณีย์" },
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

// Get district name from code
const getDistrictName = (code: string, districts: DistrictItem[]): string => {
  if (!code) return "";
  const selected = districts.find((item) => item.district_code === code);
  return selected?.district_name ?? "";
};

// Get display text for sub-district code
const getSubDistrictDisplay = (
  code: string,
  subDistricts: SubDistrictItem[],
): string => {
  if (!code) return "";
  const selected = subDistricts.find((item) => item.sub_district_code === code);
  if (!selected) return code;
  return `${selected.sub_district_code}`;
};

const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const SubDistrictPage = () => {
  const [items, setItems] = useState<SubDistrictItem[]>([]);
  const [provinces, setProvinces] = useState<ProvinceItem[]>([]);
  const [districts, setDistricts] = useState<DistrictItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<SubDistrictFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const formSectionRef = useRef<HTMLDivElement>(null);

  // Filter districts by selected province for lookup and form
  const lookupDistricts = useMemo(() => {
    if (!formData.province_code) return [];
    return districts.filter(
      (item) => item.province_code === formData.province_code,
    );
  }, [districts, formData.province_code]);

  // Filter sub-districts by selected district for lookup
  const lookupSubDistricts = useMemo(() => {
    if (!formData.district_code) return [];
    return items.filter(
      (item) => item.district_code === formData.district_code,
    );
  }, [items, formData.district_code]);

  // Filter items for table display - show all if no district selected, otherwise filter by district
  const filteredItems = useMemo(() => {
    let result = items;

    // In add/edit mode, show only sub-districts in the selected district
    if (showForm || editingId !== null) {
      if (formData.district_code) {
        result = result.filter(
          (item) => item.district_code === formData.district_code,
        );
      }
    }

    // Apply search filter
    if (searchTerm) {
      result = filterItems({
        items: result,
        searchTerm,
        searchFields: ["sub_district_code", "sub_district_name", "postal_code"],
      });
    }

    return result;
  }, [items, searchTerm, formData.district_code, showForm, editingId]);

  // Reset to page 1 when search term or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, formData.district_code, showForm, editingId]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    fetchProvinces();
    fetchDistricts();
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

  const fetchDistricts = async () => {
    try {
      const data = await districtApi.getAll();
      const mappedData = data.map((item: any) => ({
        ...item,
        id: item.district_id,
      }));
      setDistricts(mappedData);
    } catch (err) {
      console.error("Error fetching districts:", err);
    }
  };

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await subDistrictApi.getAll();
      const mappedData = data.map((item: any) => ({
        ...item,
        id: item.sub_district_id,
      }));
      setItems(mappedData);
    } catch (err) {
      console.error("Error fetching sub-districts:", err);
      await Alert.error(
        "ไม่สามารถโหลดข้อมูลได้",
        err instanceof Error ? err.message : "ไม่สามารถดึงข้อมูลตำบลได้",
      );
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDefinition<SubDistrictItem>[] = [
    {
      header: "รหัสจังหวัด",
      key: "province_code",
      width: "10%",
    },
    {
      header: "รหัสอำเภอ",
      key: "district_code",
      width: "12%",
    },
    {
      header: "รหัสตำบล",
      key: "sub_district_code",
      width: "15%",
    },
    {
      header: "ชื่อตำบล",
      key: "sub_district_name",
      width: "25%",
    },
    {
      header: "รหัสไปรษณีย์",
      key: "postal_code",
      width: "10%",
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
      width: "18%",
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
    if (!formData.district_code.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาระบุรหัสอำเภอ");
      return false;
    }
    if (
      !formData.sub_district_code.trim() ||
      !formData.sub_district_name.trim()
    ) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาระบุรหัสตำบลและชื่อตำบล");
      return false;
    }
    // Validate postal code (5 digits)
    if (formData.postal_code && formData.postal_code.trim() !== "") {
      const postalCodeRegex = /^\d{5}$/;
      if (!postalCodeRegex.test(formData.postal_code.trim())) {
        Alert.warning("รูปแบบไม่ถูกต้อง", "รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก");
        return false;
      }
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
        const updated = await subDistrictApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? { ...updated, id: updated.sub_district_id }
              : item,
          ),
        );
      } else {
        const created = await subDistrictApi.create(formData);
        setItems((prev) => [
          ...prev,
          { ...created, id: created.sub_district_id },
        ]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving sub-district:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลตำบลได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: SubDistrictItem) => {
    setEditingId(item.id);
    setFormData({
      province_code: item.province_code,
      province_name:
        item.province_name ?? getProvinceName(item.province_code, provinces),
      district_code: item.district_code,
      district_name:
        item.district_name ?? getDistrictName(item.district_code, districts),
      sub_district_code: item.sub_district_code,
      sub_district_name: item.sub_district_name,
      postal_code: item.postal_code ?? "",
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
      await subDistrictApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting sub-district:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลตำบลได้",
      );
    }
  };

  // Handle province change - cascading: clear district, sub-district, postal code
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

  // Handle district change - cascading: clear sub-district, postal code
  const handleDistrictChange = (code: string) => {
    setFormData({
      ...defaultFormData,
      province_code: formData.province_code,
      province_name: formData.province_name,
      district_code: code,
      district_name: getDistrictName(code, lookupDistricts),
    });
  };

  const handleDistrictSelect = (item: Record<string, unknown>) => {
    const district = item as unknown as DistrictItem;
    const code = String(district.district_code ?? "");
    handleDistrictChange(code);
  };

  // Handle sub-district change - auto-fill postal code
  const handleSubDistrictSelect = (item: Record<string, unknown>) => {
    const subDistrict = item as unknown as SubDistrictItem;
    setFormData({
      ...formData,
      sub_district_code: String(subDistrict.sub_district_code ?? ""),
      sub_district_name: String(subDistrict.sub_district_name ?? ""),
      postal_code: String(subDistrict.postal_code ?? ""),
    });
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
          placeholder="ค้นหารหัสตำบล, ชื่อตำบล, รหัสไปรษณีย์..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รหัสตำบล"
        subtitle="Setup Sub-districts - จัดการข้อมูลรหัสและชื่อตำบล"
        icon={TbMap2}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={editingId !== null ? "แก้ไขรหัสตำบล" : "เพิ่มรหัสตำบลใหม่"}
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
              onChange={
                formData.province_code ? handleDistrictChange : () => {}
              }
              onSelect={handleDistrictSelect}
              lookupColumns={districtLookupColumns}
              lookupData={
                lookupDistricts as unknown as Record<string, unknown>[]
              }
              lookupTitle="ค้นหารหัสอำเภอ"
              required
            />

            {/* District Name (read-only display) */}
            <FormInput
              label="ชื่ออำเภอ"
              placeholder={
                formData.province_code
                  ? "จะแสดงเมื่อเลือกรหัสอำเภอ"
                  : "กรุณาเลือกรหัสจังหวัดก่อน"
              }
              value={formData.district_name ?? ""}
              onChange={() => {}}
              readOnly
              disabled={!formData.district_code}
            />

            {/* Sub-district Code with Lookup (filtered by district) */}
            <LookupInput
              label="รหัสตำบล"
              placeholder={
                formData.district_code
                  ? "เช่น 100101, 500101, 200101"
                  : "กรุณาเลือกรหัสอำเภอก่อน"
              }
              value={formData.sub_district_code}
              displayValue={getSubDistrictDisplay(
                formData.sub_district_code,
                lookupSubDistricts,
              )}
              onChange={
                formData.district_code
                  ? (value) =>
                      setFormData({ ...formData, sub_district_code: value })
                  : () => {}
              }
              onSelect={handleSubDistrictSelect}
              lookupColumns={subDistrictLookupColumns}
              lookupData={
                lookupSubDistricts as unknown as Record<string, unknown>[]
              }
              lookupTitle="ค้นหารหัสตำบล"
              required
            />

            {/* Sub-district Name */}
            <FormInput
              label="ชื่อตำบล"
              placeholder={
                formData.district_code
                  ? "เช่น พระบรมมหาราชวัง, สุเทพ"
                  : "กรุณาเลือกรหัสอำเภอก่อน"
              }
              value={formData.sub_district_name}
              onChange={(value) =>
                setFormData({ ...formData, sub_district_name: String(value) })
              }
              disabled={!formData.district_code}
              required
            />

            {/* Postal Code */}
            <FormInput
              label="รหัสไปรษณีย์"
              placeholder="5 หลัก (เช่น 10200, 50000)"
              value={formData.postal_code}
              onChange={(value) =>
                setFormData({ ...formData, postal_code: String(value) })
              }
              type="number"
              disabled={!formData.district_code}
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
        title="รายการตำบล"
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

export default SubDistrictPage;
