import { useRef } from "react";
import { TbX, TbMapPin } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { LookupInput } from '@/components';
import type { LookupColumn } from '@/components/forms/LookupModal';

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { CollectionZoneItem } from '@/regionAPI/sl/sl_collection_zone/types';
import type { ColumnDefinition } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useCollectionZonePage } from '@/regionAPI/sl/sl_collection_zone/useCollectionZonePage';

const TAMBON_LOOKUP_DATA: Record<string, unknown>[] = [];
const AMPHOE_LOOKUP_DATA: Record<string, unknown>[] = [];
const PROVINCE_LOOKUP_DATA: Record<string, unknown>[] = [];
const COLLECTION_ZONE_LOOKUP_DATA: Record<string, unknown>[] = [];

type LookupItem = {
  zone_code?: string;
  zone_name?: string;
  tambon?: string;
  amphoe?: string;
  province?: string;
  tambonName?: string;
  amphurName?: string;
  provinceName?: string;
  is_active?: boolean;
};

const getZoneDisplay = (
  code: string,
  zoneItems: CollectionZoneItem[],
): string => {
  if (!code) return "";
  const selected = zoneItems.find((item) => item.zone_code === code);
  if (!selected) return code;
  return `${selected.zone_code} - ${selected.zone_name}`;
};

const CollectionZones = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

  const {
    editingId,
    formData,
    setFormData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    items,
  } = useCollectionZonePage();

  const zoneLookupColumns: LookupColumn[] = [
    { key: "zone_code", label: "รหัสเขต" },
    { key: "zone_name", label: "ชื่อเขตบริหารหนี้" },
    { key: "province", label: "จังหวัด" },
  ];

  const tambonLookupColumns: LookupColumn[] = [
    { key: "tambonCode", label: "รหัสตำบล", width: "130px" },
    { key: "tambonName", label: "ชื่อตำบล" },
  ];

  const amphoeLookupColumns: LookupColumn[] = [
    { key: "amphurCode", label: "รหัสอำเภอ", width: "130px" },
    { key: "amphurName", label: "ชื่ออำเภอ" },
  ];

  const provinceLookupColumns: LookupColumn[] = [
    { key: "provinceCode", label: "รหัสจังหวัด", width: "130px" },
    { key: "provinceName", label: "ชื่อจังหวัด" },
  ];

  const handleEditWithScroll = (item: CollectionZoneItem) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<CollectionZoneItem>[] = [
    {
      header: "รหัสเขต",
      key: "zone_code",
      width: "15%",
    },
    {
      header: "ชื่อเขตบริหารหนี้",
      key: "zone_name",
      width: "25%",
    },
    {
      header: "ตำบล/แขวง",
      key: "tambon",
      width: "15%",
    },
    {
      header: "อำเภอ/เขต",
      key: "amphoe",
      width: "15%",
    },
    {
      header: "จังหวัด",
      key: "province",
      width: "15%",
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
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEditWithScroll(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เขตบริหารหนี้"
        subtitle="จัดการข้อมูลเขตบริหารหนี้ที่ใช้ในระบบ"
        icon={TbMapPin}
      />

      <FormSection
        ref={formSectionRef}
        title={
          editingId !== null
            ? "แก้ไขข้อมูลเขตบริหารหนี้"
            : "เพิ่มข้อมูลเขตบริหารหนี้ใหม่"
        }
        icon={TbMapPin}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <LookupInput
              label="รหัสเขต"
              placeholder="เลือกรหัสเขต..."
              value={formData.zone_code}
              onChange={(value) => updateField("zone_code", value)}
              onSelect={(item: LookupItem) => {
                setFormData({
                  ...formData,
                  zone_code: String(item.zone_code ?? ""),
                  zone_name: String(item.zone_name ?? ""),
                  tambon: String(item.tambon ?? ""),
                  amphoe: String(item.amphoe ?? ""),
                  province: String(item.province ?? ""),
                });
              }}
              lookupColumns={zoneLookupColumns}
              lookupData={COLLECTION_ZONE_LOOKUP_DATA.filter(
                (item) => (item as LookupItem).is_active !== false,
              )}
              lookupTitle="เลือกรหัสเขต"
              displayValue={getZoneDisplay(formData.zone_code, items)}
              required
            />
          </div>
          <FormInput
            label="ชื่อเขตบริหารหนี้"
            placeholder="ระบุชื่อเขตบริหารหนี้"
            value={formData.zone_name}
            onChange={(value) => updateField("zone_name", String(value))}
            required
          />
          <div>
            <LookupInput
              label="ตำบล/แขวง"
              placeholder="เลือกตำบล/แขวง..."
              value={formData.tambon}
              displayValue={formData.tambon}
              onChange={(value) => updateField("tambon", value)}
              onSelect={(item: LookupItem) => {
                updateField("tambon", String(item.tambonName ?? ""));
              }}
              lookupColumns={tambonLookupColumns}
              lookupData={TAMBON_LOOKUP_DATA.filter(
                (item) => (item as LookupItem).is_active !== false,
              )}
              lookupTitle="เลือกตำบล/แขวง"
              required
            />
          </div>
          <div>
            <LookupInput
              label="อำเภอ/เขต"
              placeholder="เลือกอำเภอ/เขต..."
              value={formData.amphoe}
              displayValue={formData.amphoe}
              onChange={(value) => updateField("amphoe", value)}
              onSelect={(item: LookupItem) => {
                updateField("amphoe", String(item.amphurName ?? ""));
              }}
              lookupColumns={amphoeLookupColumns}
              lookupData={AMPHOE_LOOKUP_DATA.filter(
                (item) => (item as LookupItem).is_active !== false,
              )}
              lookupTitle="เลือกอำเภอ/เขต"
              required
            />
          </div>
          <div>
            <LookupInput
              label="จังหวัด"
              placeholder="เลือกจังหวัด..."
              value={formData.province}
              displayValue={formData.province}
              onChange={(value) => updateField("province", value)}
              onSelect={(item: LookupItem) => {
                updateField("province", String(item.provinceName ?? ""));
              }}
              lookupColumns={provinceLookupColumns}
              lookupData={PROVINCE_LOOKUP_DATA.filter(
                (item) => (item as LookupItem).is_active !== false,
              )}
              lookupTitle="เลือกจังหวัด"
              required
            />
          </div>
          <div className="flex items-center">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId !== null ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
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
        title="รายการเขตบริหารหนี้"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหารหัสเขต, ชื่อเขต..."
          />
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default CollectionZones;
