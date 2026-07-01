import { useCallback, useMemo, useState } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { DashboardMainTable } from "@/components";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import type { ColumnDefinition } from "@/components";
import { Alert } from "@/utils/sweetalert";
import { usePagination } from "@/shared";
import { filterItems } from "@/features/parameters/shared/utils/filterUtils";
import { useSlInterestRates } from "@/regionAPI/sl/sl_interest_rates/hook";
import { useSlPenaltyRates } from "@/regionAPI/sl/sl_penalty_rates/hook";
import type { SlInterestRateRecord } from "@/regionAPI/sl/sl_interest_rates/types";
import type { SlPenaltyRateRecord } from "@/regionAPI/sl/sl_penalty_rates/types";
import {
  DATE_END_LABEL,
  DATE_START_LABEL,
  getStatusLabel,
  INITIAL_RATE_FORM,
  RATE_VALUE_LABELS,
  STATUS_LABEL,
  TABLE_ICON,
  TAB_TABLE_CONFIG,
  type RateFormData,
  type RateType,
} from "../constants";
import {
  buildSingleRateConfirmPreview,
  getTabEditingTitle,
  recordToRateForm,
  toRatePayload,
} from "../utils/rateFormUtils";

type RateRecord = SlInterestRateRecord | SlPenaltyRateRecord;

interface RateTabPanelProps {
  rateType: RateType;
  items: RateRecord[];
  loading: boolean;
  error: string | null;
  createRate: (payload: ReturnType<typeof toRatePayload>) => Promise<void>;
  updateRate: (
    id: number,
    payload: ReturnType<typeof toRatePayload>,
  ) => Promise<void>;
  deleteRate: (id: number) => Promise<void>;
  isSaving: boolean;
  onSavingChange: (saving: boolean) => void;
}

const RateTabPanel = ({
  rateType,
  items,
  loading,
  error,
  createRate,
  updateRate,
  deleteRate,
  isSaving,
  onSavingChange,
}: RateTabPanelProps) => {
  const tabConfig = TAB_TABLE_CONFIG[rateType];
  const formSectionId = `form-section-${rateType}`;

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<RateFormData>(INITIAL_RATE_FORM);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["rate_value"],
      }),
    [items, searchTerm],
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const resetForm = useCallback(() => {
    setFormData(INITIAL_RATE_FORM);
    setEditingId(null);
  }, []);

  const updateField = useCallback(
    (field: keyof RateFormData, value: string | number | boolean) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const validateForm = async (): Promise<boolean> => {
    if (formData.rate_value === "") {
      await Alert.error(
        "กรุณากรอกข้อมูล",
        `ค่า${RATE_VALUE_LABELS[rateType]}จำเป็นต้องกรอก`,
      );
      return false;
    }
    if (!formData.effective_start_date) {
      await Alert.error("กรุณากรอกข้อมูล", `${DATE_START_LABEL}จำเป็นต้องกรอก`);
      return false;
    }
    return true;
  };

  const handleBeforeSubmit = async () => {
    if (!(await validateForm())) return false;
    return buildSingleRateConfirmPreview(rateType, formData);
  };

  const handleSubmit = async () => {
    onSavingChange(true);
    try {
      const payload = toRatePayload(formData);
      if (editingId !== null) {
        await updateRate(editingId, payload);
        await Alert.success("อัพเดตสำเร็จ", "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createRate(payload);
        await Alert.success("บันทึกสำเร็จ", "ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาด",
      );
    } finally {
      onSavingChange(false);
    }
  };

  const handleEdit = useCallback(
    (item: RateRecord) => {
      setEditingId(item.id);
      setFormData(recordToRateForm(item));
      document
        .getElementById(formSectionId)
        ?.scrollIntoView({ behavior: "smooth" });
    },
    [formSectionId],
  );

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?");
    if (!result.isConfirmed) return;

    try {
      await deleteRate(id);
      if (editingId === id) resetForm();
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาด",
      );
    }
  };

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
              onDelete={() => handleDelete(item.id)}
            />
          </div>
        ),
      },
    ],
    [handleEdit, rateType],
  );

  return (
    <div className="space-y-6">
      <FormSection
        id={formSectionId}
        title={getTabEditingTitle(rateType, editingId)}
      >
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

export const InterestRateTabPanel = ({
  isSaving,
  onSavingChange,
}: Pick<RateTabPanelProps, "isSaving" | "onSavingChange">) => {
  const { data, loading, error, createRate, updateRate, deleteRate } =
    useSlInterestRates();

  return (
    <RateTabPanel
      rateType="interest"
      items={data}
      loading={loading}
      error={error}
      createRate={createRate}
      updateRate={updateRate}
      deleteRate={deleteRate}
      isSaving={isSaving}
      onSavingChange={onSavingChange}
    />
  );
};

export const PenaltyRateTabPanel = ({
  isSaving,
  onSavingChange,
}: Pick<RateTabPanelProps, "isSaving" | "onSavingChange">) => {
  const { data, loading, error, createRate, updateRate, deleteRate } =
    useSlPenaltyRates();

  return (
    <RateTabPanel
      rateType="penalty"
      items={data}
      loading={loading}
      error={error}
      createRate={createRate}
      updateRate={updateRate}
      deleteRate={deleteRate}
      isSaving={isSaving}
      onSavingChange={onSavingChange}
    />
  );
};

export default RateTabPanel;
