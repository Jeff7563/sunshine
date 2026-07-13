import { useMemo } from "react";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from "@/components";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import type { ColumnDefinition } from "@/components";
import type { SlInterestRateRecord } from "@/regionAPI/sl/sl_interest_rates/types";
import type { SlPenaltyRateRecord } from "@/regionAPI/sl/sl_penalty_rates/types";
import { getRateId } from "@/regionAPI/sl/sl_interest_rates/useInterestRatePage";
import {
  DATE_END_LABEL,
  DATE_START_LABEL,
  getStatusLabel,
  RATE_VALUE_LABELS,
  STATUS_LABEL,
  TABLE_ICON,
  TAB_TABLE_CONFIG,
  type RateFormData,
  type RateType,
} from '@/regionAPI/sl/sl_interest_rates/constants';
import {
  useInterestRatePage,
  usePenaltyRatePage,
} from '@/regionAPI/sl/sl_interest_rates/useInterestRatePage';
import type { usePagination } from "@/components/pagination";

type RateRecord = SlInterestRateRecord | SlPenaltyRateRecord;

type RateTabPanelContentProps = {
  rateType: RateType;
  formSectionId: string;
  editingId: number | null;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  formData: RateFormData;
  updateField: (field: keyof RateFormData, value: string | number | boolean) => void;
  pagination: ReturnType<typeof usePagination<RateRecord>>;
  filteredItems: RateRecord[];
  loading: boolean;
  error: string | null;
  isSaving: boolean;
  handleSubmit: () => Promise<void>;
  handleBeforeSubmit: () => Promise<false | Record<string, string | number>>;
  handleEdit: (item: RateRecord) => void;
  handleDelete: (id: number) => Promise<void>;
  resetForm: () => void;
  getTabEditingTitle: () => string;
};

const RateTabPanelContent = ({
  rateType,
  formSectionId,
  editingId,
  searchTerm,
  setSearchTerm,
  formData,
  updateField,
  pagination,
  filteredItems,
  loading,
  error,
  isSaving,
  handleSubmit,
  handleBeforeSubmit,
  handleEdit,
  handleDelete,
  resetForm,
  getTabEditingTitle,
}: RateTabPanelContentProps) => {
  const tabConfig = TAB_TABLE_CONFIG[rateType];

  const columns: ColumnDefinition<RateRecord>[] = useMemo(
    () => [
      {
        header: RATE_VALUE_LABELS[rateType],
        key: "rate_value",
        width: "18%",
      },
      {
        header: DATE_START_LABEL,
        key: "effective_start_date",
        width: "22%",
        render: (item) =>
          item.effective_start_date
            ? item.effective_start_date.split("T")[0]
            : "-",
      },
      {
        header: DATE_END_LABEL,
        key: "effective_end_date",
        width: "22%",
        render: (item) =>
          item.effective_end_date ? item.effective_end_date.split("T")[0] : "-",
      },
      {
        header: STATUS_LABEL,
        align: "center",
        width: "16%",
        render: (item) => (
          <span
            className={
              item.is_active !== false ? "text-green-600" : "text-red-600"
            }
          >
            {getStatusLabel(item.is_active)}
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
              onDelete={() => handleDelete(getRateId(item))}
            />
          </div>
        ),
      },
    ],
    [handleDelete, handleEdit, rateType],
  );

  return (
    <div className="space-y-6">
      <FormSection id={formSectionId} title={getTabEditingTitle()}>
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <FormInput
            type="number"
            label={RATE_VALUE_LABELS[rateType]}
            placeholder="เช่น 1.5, 2.0"
            value={formData.rate_value}
            onChange={(v) =>
              updateField("rate_value", v === "" || v === null ? "" : Number(v))
            }
            required
          />
          <FormInput
            type="date"
            label={DATE_START_LABEL}
            value={formData.effective_start_date}
            onChange={(v) => updateField("effective_start_date", String(v))}
            required
          />
          <FormInput
            type="date"
            label={DATE_END_LABEL}
            value={formData.effective_end_date}
            onChange={(v) => updateField("effective_end_date", String(v))}
          />
          <div className="mt-4">
            <IsActive
              value={formData.is_active}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          onBeforeSubmit={handleBeforeSubmit}
          formData={formData}
          disabled={isSaving}
        />
      </FormSection>

      <DashboardMainTable<RateRecord>
        title={tabConfig.tableTitle}
        subtitle={`${filteredItems.length} รายการ`}
        icon={TABLE_ICON}
        columns={columns}
        data={pagination.pagedItems as RateRecord[]}
        loading={loading || isSaving}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder={tabConfig.searchPlaceholder}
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

interface RateTabPanelProps {
  isSaving: boolean;
  onSavingChange: (saving: boolean) => void;
}

export const InterestRateTabPanel = ({ isSaving, onSavingChange }: RateTabPanelProps) => {
  const pageState = useInterestRatePage(isSaving, onSavingChange);
  return <RateTabPanelContent {...pageState} />;
};

export const PenaltyRateTabPanel = ({ isSaving, onSavingChange }: RateTabPanelProps) => {
  const pageState = usePenaltyRatePage(isSaving, onSavingChange);
  return <RateTabPanelContent {...pageState} />;
};

export default RateTabPanelContent;
