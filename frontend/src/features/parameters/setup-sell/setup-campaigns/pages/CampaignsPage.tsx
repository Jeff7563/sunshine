import { useRef } from "react";
import { TbX, TbSpeakerphone } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { LookupInput } from '@/components';
import type { LookupColumn } from '@/components/forms/LookupModal';
import SearchFilter from "@/components/setup/SearchFilter";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import { DashboardMainTable } from '@/components';
import type { CampaignItem } from '@/regionAPI/sl/sl_campaign/types';
import type { ColumnDefinition } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useCampaignPage } from '@/regionAPI/sl/sl_campaign/useCampaignPage';

const CAMPAIGN_LOOKUP_DATA: Record<string, unknown>[] = [];

type CampaignLookupItem = {
  code?: string;
  campaign_name?: string;
  description?: string;
  start_time?: string;
  end_time?: string;
  is_active?: boolean;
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

const CampaignsPage = () => {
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
  } = useCampaignPage();

  const campaignLookupColumns: LookupColumn[] = [
    { key: "code", label: "รหัสแคมเปญ" },
    { key: "campaign_name", label: "ชื่อแคมเปญ" },
    { key: "description", label: "คำอธิบาย" },
  ];

  const handleEditWithScroll = (item: CampaignItem) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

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
          onEdit={() => handleEditWithScroll(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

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
              onChange={(value) => updateField("code", value)}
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
              lookupData={CAMPAIGN_LOOKUP_DATA.filter(
                (item) => (item as CampaignLookupItem).is_active !== false,
              )}
              lookupTitle="เลือกรหัสแคมเปญ"
              displayValue={getCampaignDisplay(formData.code, items)}
              required
            />
          </div>
          <FormInput
            label="ชื่อแคมเปญ"
            placeholder="ระบุชื่อแคมเปญ"
            value={formData.campaign_name}
            onChange={(value) => updateField("campaign_name", String(value))}
            required
          />
          <FormInput
            label="เวลาที่เริ่ม"
            type="time"
            value={formData.start_time}
            onChange={(value) => updateField("start_time", String(value))}
            required
          />
          <FormInput
            label="เวลาที่สิ้นสุด"
            type="time"
            value={formData.end_time}
            onChange={(value) => updateField("end_time", String(value))}
            required
          />
          <FormInput
            label="คำอธิบาย"
            placeholder="ระบุคำอธิบาย"
            value={formData.description}
            onChange={(value) => updateField("description", String(value))}
          />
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
        title="รายการแคมเปญ"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        headerActions={
          <div className="w-80">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อแคมเปญ..."
            />
          </div>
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

export default CampaignsPage;
