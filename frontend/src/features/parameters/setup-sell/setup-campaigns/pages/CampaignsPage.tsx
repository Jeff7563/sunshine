<<<<<<< HEAD
import { useEffect, useMemo, useState, useRef } from "react";
import { TbX, TbPlus, TbSpeakerphone } from "react-icons/tb";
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
import { useCampaign } from "../hooks/useCampaign";
import { campaignApi } from "../services/campaignApi";
import type { CampaignFormData, CampaignItem } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import { MOCK_CAMPAIGNS as CAMPAIGN_LOOKUP_DATA } from "@/mocks";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
=======
﻿import { useEffect, useMemo, useState, useRef } from 'react';
import { TbEdit, TbX, TbTrash, TbPlus, TbSpeakerphone } from 'react-icons/tb';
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
import { useCampaign } from '../hooks/useCampaign';
import { campaignApi } from '../services/campaignApi';
import type { CampaignFormData, CampaignItem } from '../types';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
>>>>>>> c210bc1da257681e17a68602b96640504cae594f

const getCampaignDisplay = (
  code: string,
  campaignItems: CampaignItem[],
): string => {
  if (!code) return "";
  const selected = campaignItems.find((item) => item.code === code);
  if (!selected) return code;
  return `${selected.code} - ${selected.campaign_name}`;
};

const defaultFormData: CampaignFormData = {
  code: "",
  campaign_name: "",
  description: "",
  start_time: "",
  end_time: "",
  is_active: true,
};

const CampaignsPage = () => {
  const { data, loading } = useCampaign();
  const [items, setItems] = useState<CampaignItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CampaignFormData>(defaultFormData);
  const [searchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const campaignLookupColumns: LookupColumn[] = [
    { key: "code", label: "รหัสแคมเปญ" },
    { key: "campaign_name", label: "ชื่อแคมเปญ" },
    { key: "description", label: "คำอธิบาย" },
  ];

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["code", "campaign_name", "description"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<CampaignItem>[] = [
    {
      header: "รหัสแคมเปญ",
      key: "code",
      width: "15%",
    },
    {
      header: "ชื่อแคมเปญ",
      key: "campaign_name",
      width: "20%",
    },
    {
      header: "คำอธิบาย",
      key: "description",
      width: "25%",
    },
    {
      header: "ช่วงเวลา",
      align: "center",
      width: "15%",
      render: (item) => (
        <span className="text-sm text-gray-600">
          {item.start_time} - {item.end_time}
        </span>
      ),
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
      width: "15%",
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
      !formData.code.trim() ||
      !formData.campaign_name.trim() ||
      !formData.start_time ||
      !formData.end_time
    ) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกรหัสแคมเปญ ชื่อแคมเปญ และช่วงเวลา",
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
        const updated = await campaignApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
      } else {
        const created = await campaignApi.create(formData);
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
      console.error("Error saving campaign:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลแคมเปญได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: CampaignItem) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      campaign_name: item.campaign_name,
      description: item.description,
      start_time: item.start_time,
      end_time: item.end_time,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: CampaignFormData = {
      ...item,
      is_active: value,
    };

    try {
      const updated = await campaignApi.update(id, payload);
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
      await campaignApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting campaign:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลแคมเปญได้",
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
        title="แคมเปญ"
        subtitle="จัดการข้อมูลแคมเปญที่ใช้ในระบบ"
        icon={TbSpeakerphone}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null ? "แก้ไขข้อมูลแคมเปญ" : "เพิ่มข้อมูลแคมเปญใหม่"
          }
          icon={TbSpeakerphone}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <LookupInput
                label="รหัสแคมเปญ"
                placeholder="เลือกรหัสแคมเปญ..."
                value={formData.code}
                onChange={(value) => setFormData({ ...formData, code: value })}
                onSelect={(item) => {
                  setFormData({
                    ...formData,
                    code: String(item.code ?? ""),
                    campaign_name: String(item.campaign_name ?? ""),
                    description: String(item.description ?? ""),
                    start_time: String(item.start_time ?? ""),
                    end_time: String(item.end_time ?? ""),
                  });
                }}
                lookupColumns={campaignLookupColumns}
                lookupData={CAMPAIGN_LOOKUP_DATA}
                lookupTitle="เลือกรหัสแคมเปญ"
                displayValue={getCampaignDisplay(formData.code, items)}
                required
              />
            </div>
            <FormInput
              label="ชื่อแคมเปญ"
              placeholder="ระบุชื่อแคมเปญ"
              value={formData.campaign_name}
              onChange={(value) =>
                setFormData({ ...formData, campaign_name: String(value) })
              }
              required
            />
            <FormInput
              label="เวลาที่เริ่ม"
              type="time"
              value={formData.start_time}
              onChange={(value) =>
                setFormData({ ...formData, start_time: String(value) })
              }
              required
            />
            <FormInput
              label="เวลาที่สิ้นสุด"
              type="time"
              value={formData.end_time}
              onChange={(value) =>
                setFormData({ ...formData, end_time: String(value) })
              }
              required
            />
            <FormInput
              label="คำอธิบาย"
              placeholder="ระบุคำอธิบาย"
              value={formData.description}
              onChange={(value) =>
                setFormData({ ...formData, description: String(value) })
              }
            />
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
        title="รายการแคมเปญ"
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

export default CampaignsPage;
