<<<<<<< HEAD
import { useEffect, useMemo, useState, useRef } from "react";
import { TbX, TbPlus, TbMapPin } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import LookupInput from "../../../../../components/LookupInput";
import type { LookupColumn } from "../../../../../components/LookupModal";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useCollectionZone } from "../hooks/useCollectionZone";
import { collectionZoneApi } from "../services/collectionZoneApi";
import type { CollectionZoneFormData, CollectionZoneItem } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import {
  MOCK_COLLECTION_ZONES as COLLECTION_ZONE_LOOKUP_DATA,
  MOCK_TAMBONS as TAMBON_LOOKUP_DATA,
  MOCK_AMPHOES as AMPHOE_LOOKUP_DATA,
  MOCK_PROVINCES as PROVINCE_LOOKUP_DATA,
} from "@/mocks";
=======
﻿import { useEffect, useMemo, useState, useRef } from 'react';
import { TbEdit, TbX, TbTrash, TbPlus, TbMapPin } from 'react-icons/tb';
import { FaListUl } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';
import LookupInput from '../../../../../components/LookupInput';
import type { LookupColumn } from '../../../../../components/LookupModal';

import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useCollectionZone } from '../hooks/useCollectionZone';
import { collectionZoneApi } from '../services/collectionZoneApi';
import type { CollectionZoneFormData, CollectionZoneItem } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
>>>>>>> c210bc1da257681e17a68602b96640504cae594f

const getZoneDisplay = (
  code: string,
  zoneItems: CollectionZoneItem[],
): string => {
  if (!code) return "";
  const selected = zoneItems.find((item) => item.zone_code === code);
  if (!selected) return code;
  return `${selected.zone_code} - ${selected.zone_name}`;
};

const defaultFormData: CollectionZoneFormData = {
  zone_code: "",
  zone_name: "",
  tambon: "",
  amphoe: "",
  province: "",
  is_active: true,
};

const CollectionZones = () => {
  const { data, loading } = useCollectionZone();
  const [items, setItems] = useState<CollectionZoneItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<CollectionZoneFormData>(defaultFormData);
  const [searchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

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

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: [
          "zone_code",
          "zone_name",
          "tambon",
          "amphoe",
          "province",
        ],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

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
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const validateForm = () => {
    if (
      !formData.zone_code.trim() ||
      !formData.zone_name.trim() ||
      !formData.tambon.trim() ||
      !formData.amphoe.trim() ||
      !formData.province.trim()
    ) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกรหัสเขต ชื่อเขตบริหารหนี้ และข้อมูลที่อยู่ทั้งหมด",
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
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await collectionZoneApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
      } else {
        const created = await collectionZoneApi.create(formData);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving collection zone:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลเขตบริหารหนี้ได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: CollectionZoneItem) => {
    setEditingId(item.id);
    setFormData({
      zone_code: item.zone_code,
      zone_name: item.zone_name,
      tambon: item.tambon,
      amphoe: item.amphoe,
      province: item.province,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: CollectionZoneFormData = {
      ...item,
      is_active: value,
    };

    try {
      const updated = await collectionZoneApi.update(id, payload);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      await Alert.success("อัพเดตสถานะ", "สถานะถูกอัพเดตเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error toggling active:", err);
      await Alert.error(
        "อัพเดตสถานะไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถอัพเดตสถานะได้",
      );
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      await collectionZoneApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting collection zone:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถลบข้อมูลเขตบริหารหนี้ได้",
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
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เขตบริหารหนี้"
        subtitle="จัดการข้อมูลเขตบริหารหนี้ที่ใช้ในระบบ"
        icon={TbMapPin}
      />

      {(showForm || editingId !== null) && (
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
                onChange={(value) =>
                  setFormData({ ...formData, zone_code: value })
                }
                onSelect={(item) => {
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
                lookupData={COLLECTION_ZONE_LOOKUP_DATA}
                lookupTitle="เลือกรหัสเขต"
                displayValue={getZoneDisplay(formData.zone_code, items)}
                required
              />
            </div>
            <FormInput
              label="ชื่อเขตบริหารหนี้"
              placeholder="ระบุชื่อเขตบริหารหนี้"
              value={formData.zone_name}
              onChange={(value) =>
                setFormData({ ...formData, zone_name: String(value) })
              }
              required
            />
            <div>
              <LookupInput
                label="ตำบล/แขวง"
                placeholder="เลือกตำบล/แขวง..."
                value={formData.tambon}
                displayValue={formData.tambon}
                onChange={(value) =>
                  setFormData({ ...formData, tambon: value })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    tambon: String(item.tambonName ?? ""),
                  });
                }}
                lookupColumns={tambonLookupColumns}
                lookupData={TAMBON_LOOKUP_DATA}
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
                onChange={(value) =>
                  setFormData({ ...formData, amphoe: value })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    amphoe: String(item.amphurName ?? ""),
                  });
                }}
                lookupColumns={amphoeLookupColumns}
                lookupData={AMPHOE_LOOKUP_DATA}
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
                onChange={(value) =>
                  setFormData({ ...formData, province: value })
                }
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    province: String(item.provinceName ?? ""),
                  });
                }}
                lookupColumns={provinceLookupColumns}
                lookupData={PROVINCE_LOOKUP_DATA}
                lookupTitle="เลือกจังหวัด"
                required
              />
            </div>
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
        title="รายการเขตบริหารหนี้"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default CollectionZones;
