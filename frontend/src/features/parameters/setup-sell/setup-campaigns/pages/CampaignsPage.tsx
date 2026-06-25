import { useEffect, useMemo, useState, useRef } from "react";
import { TbX, TbSpeakerphone } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import { LookupInput } from '@/components';
import type { LookupColumn } from '@/components/forms/LookupModal';
import SearchFilter from "../../../shared/components/SearchFilter";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";
import { useCampaign } from "../hooks/useCampaign";
import { campaignApi } from "../services/campaignApi";
import type { CampaignFormData, CampaignItem } from "../types";
import type { ColumnDefinition  } from '@/components';
// Mock data removed - use API instead

const CAMPAIGN_LOOKUP_DATA: any[] = [];
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { auditLogger } from "@/features/parameters/shared/utils/auditLogger";

type CampaignLookupItem = {
  code?: string;
  campaign_name?: string;
  description?: string;
  start_time?: string;
  end_time?: string;
};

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
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CampaignFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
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
        const oldData = items.find(i => i.id === editingId);
        if (oldData) {
          const changes = [];
          if (oldData.code !== formData.code) changes.push({ field_name: 'code', field_label: 'รหัสแคมเปญ', old_value: oldData.code, new_value: formData.code });
          if (oldData.campaign_name !== formData.campaign_name) changes.push({ field_name: 'campaign_name', field_label: 'ชื่อแคมเปญ', old_value: oldData.campaign_name, new_value: formData.campaign_name });
          if (oldData.description !== formData.description) changes.push({ field_name: 'description', field_label: 'คำอธิบาย', old_value: oldData.description || '', new_value: formData.description || '' });
          if (oldData.start_time !== formData.start_time) changes.push({ field_name: 'start_time', field_label: 'เวลาที่เริ่ม', old_value: oldData.start_time, new_value: formData.start_time });
          if (oldData.end_time !== formData.end_time) changes.push({ field_name: 'end_time', field_label: 'เวลาที่สิ้นสุด', old_value: oldData.end_time, new_value: formData.end_time });
          if (oldData.is_active !== formData.is_active) changes.push({ field_name: 'is_active', field_label: 'สถานะ', old_value: String(oldData.is_active), new_value: String(formData.is_active) });
          await auditLogger.logAction('UPDATE', 'SETUP_CAMPAIGN', formData.code || String(editingId), 'แก้ไขแคมเปญ', changes);
        }
      } else {
        const created = await campaignApi.create(formData);
        setItems((prev) => [...prev, created]);
        await auditLogger.logAction('CREATE', 'SETUP_CAMPAIGN', formData.code || formData.campaign_name, 'สร้างแคมเปญใหม่', []);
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
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      const itemToDelete = items.find(i => i.id === id);
      await campaignApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (itemToDelete) {
        await auditLogger.logAction('DELETE', 'SETUP_CAMPAIGN', itemToDelete.code || String(id), 'ลบแคมเปญ', []);
      }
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
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, ชื่อแคมเปญ..."
        />
      </div>
      {editingId !== null && (
        <SetupAddButton onClick={resetForm} label="เพิ่มแคมเปญใหม่" />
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

      <FormSection
        ref={formSectionRef}
        title={
          editingId !== null ? "แก้ไขข้อมูลแคมเปญ" : "เพิ่มข้อมูลแคมเปญใหม่"
        }
        icon={TbSpeakerphone}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <LookupInput<CampaignLookupItem>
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
              lookupData={(CAMPAIGN_LOOKUP_DATA as any)?.filter((item: any) => item.is_active !== false)}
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
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
