import { useCallback, useMemo, useState } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { DashboardMainTable } from "@/components";
import NotifySave from "@/components/notifysave/NotifySave";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import type { ColumnDefinition } from "@/components";
import { Alert } from "@/utils/sweetalert";
import { usePagination } from "@/shared";
import { filterItems } from "@/features/parameters/shared/utils/filterUtils";
import { useSlInterestRates } from "@/regionAPI/sl/sl_interest_rates/hook";
import { useSlPenaltyRates } from "@/regionAPI/sl/sl_penalty_rates/hook";
import FormSectionBlock from "../components/FormSectionBlock";
import {
  DATE_END_LABEL,
  DATE_START_LABEL,
  getStatusLabel,
  INITIAL_PAGE_FORM,
  PAGE_ICON,
  RATE_TYPE_LABELS,
  RATE_VALUE_LABELS,
  SEARCH_FIELDS,
  SEARCH_PLACEHOLDER,
  STATUS_LABEL,
  TABLE_ICON,
  TABLE_SUBTITLE,
  TABLE_TITLE,
  type CombinedRateRecord,
  type RateFormData,
  type RatesPageFormState,
  type RateType,
} from "../constants";
import {
  combineRateRows,
  buildRatesConfirmPreview,
  getEditingTitle,
  hasRateValue,
  recordToRateForm,
  resetOtherSection,
  toRatePayload,
} from "../utils/rateFormUtils";

const InterestRatesPage = () => {
  const {
    data: interestItems,
    loading: interestLoading,
    error: interestError,
    createRate: createInterestRate,
    updateRate: updateInterestRate,
    deleteRate: deleteInterestRate,
  } = useSlInterestRates();

  const {
    data: penaltyItems,
    loading: penaltyLoading,
    error: penaltyError,
    createRate: createPenaltyRate,
    updateRate: updatePenaltyRate,
    deleteRate: deletePenaltyRate,
  } = useSlPenaltyRates();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTarget, setEditingTarget] = useState<RateType | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] =
    useState<RatesPageFormState>(INITIAL_PAGE_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const combinedItems = useMemo(
    () => combineRateRows(interestItems, penaltyItems),
    [interestItems, penaltyItems],
  );

  const filteredItems = useMemo(
    () =>
      filterItems({
        items: combinedItems,
        searchTerm,
        searchFields: [...SEARCH_FIELDS],
      }),
    [combinedItems, searchTerm],
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const resetForm = useCallback(() => {
    setFormData(INITIAL_PAGE_FORM);
    setEditingId(null);
    setEditingTarget(null);
  }, []);

  const updateRateField = useCallback(
    (target: RateType, field: keyof RateFormData, value: string | number | boolean) => {
      setFormData((prev) => ({
        ...prev,
        [target]: { ...prev[target], [field]: value },
      }));
    },
    [],
  );

  const validateRateForm = async (
    target: RateType,
    data: RateFormData,
  ): Promise<boolean> => {
    if (!hasRateValue(data)) {
      await Alert.error(
        "กรุณากรอกข้อมูล",
        `ค่า${RATE_VALUE_LABELS[target]}จำเป็นต้องกรอก`,
      );
      return false;
    }
    if (!data.effective_start_date) {
      await Alert.error("กรุณากรอกข้อมูล", `${DATE_START_LABEL}จำเป็นต้องกรอก`);
      return false;
    }
    return true;
  };

  const saveRate = async (target: RateType, data: RateFormData) => {
    const payload = toRatePayload(data);
    const isEditing = editingId !== null && editingTarget === target;

    if (target === "interest") {
      if (isEditing) {
        await updateInterestRate(editingId, payload);
      } else {
        await createInterestRate(payload);
      }
      return;
    }

    if (isEditing) {
      await updatePenaltyRate(editingId, payload);
    } else {
      await createPenaltyRate(payload);
    }
  };

  const handleSubmit = async () => {
    const interestFilled = hasRateValue(formData.interest);
    const penaltyFilled = hasRateValue(formData.penalty);
    const isEditing = editingId !== null && editingTarget !== null;

    setIsSaving(true);
    try {
      if (isEditing && editingTarget) {
        await saveRate(editingTarget, formData[editingTarget]);
        await Alert.success("อัพเดตสำเร็จ", "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        if (interestFilled) {
          await saveRate("interest", formData.interest);
        }
        if (penaltyFilled) {
          await saveRate("penalty", formData.penalty);
        }
        await Alert.success("บันทึกสำเร็จ", "ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาด",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleBeforeSubmit = async () => {
    const interestFilled = hasRateValue(formData.interest);
    const penaltyFilled = hasRateValue(formData.penalty);

    if (editingId !== null && editingTarget) {
      if (!(await validateRateForm(editingTarget, formData[editingTarget]))) {
        return false;
      }
      return buildRatesConfirmPreview(formData, editingId, editingTarget);
    }

    if (!interestFilled && !penaltyFilled) {
      await Alert.error(
        "กรุณากรอกข้อมูล",
        "กรุณากรอกอัตราดอกเบี้ยหรืออัตราเบี้ยปรับอย่างน้อยหนึ่งรายการ",
      );
      return false;
    }

    if (interestFilled && !(await validateRateForm("interest", formData.interest))) {
      return false;
    }
    if (penaltyFilled && !(await validateRateForm("penalty", formData.penalty))) {
      return false;
    }

    return buildRatesConfirmPreview(formData, editingId, editingTarget);
  };

  const handleEdit = useCallback((item: CombinedRateRecord) => {
    setEditingId(item.id);
    setEditingTarget(item.rateType);
    setFormData({
      ...INITIAL_PAGE_FORM,
      [item.rateType]: recordToRateForm(item),
      ...resetOtherSection(item.rateType),
    });
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleDelete = async (item: CombinedRateRecord) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?");
    if (!result.isConfirmed) return;

    try {
      if (item.rateType === "interest") {
        await deleteInterestRate(item.id);
      } else {
        await deletePenaltyRate(item.id);
      }
      if (editingId === item.id && editingTarget === item.rateType) {
        resetForm();
      }
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาด",
      );
    }
  };

  const columns: ColumnDefinition<CombinedRateRecord>[] = useMemo(
    () => [
      {
        header: "ประเภท",
        key: "rateTypeLabel",
        width: "14%",
      },
      {
        header: "อัตรา",
        key: "rateValueLabel",
        width: "18%",
        render: (item) => (
          <div>
            <div className="text-xs text-gray-500">{item.rateValueLabel}</div>
            <div className="font-medium">{item.rate_value}</div>
          </div>
        ),
      },
      {
        header: DATE_START_LABEL,
        key: "effective_start_date",
        width: "16%",
        render: (item) =>
          item.effective_start_date
            ? item.effective_start_date.split("T")[0]
            : "-",
      },
      {
        header: DATE_END_LABEL,
        key: "effective_end_date",
        width: "16%",
        render: (item) =>
          item.effective_end_date ? item.effective_end_date.split("T")[0] : "-",
      },
      {
        header: STATUS_LABEL,
        align: "center",
        width: "14%",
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
              onDelete={() => handleDelete(item)}
            />
          </div>
        ),
      },
    ],
    [handleEdit],
  );

  const error = interestError || penaltyError;
  const loading = interestLoading || penaltyLoading || isSaving;

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าดอกเบี้ย"
        subtitle="จัดการข้อมูลอัตราดอกเบี้ยและอัตราเบี้ยปรับ"
        icon={PAGE_ICON}
      />

      <FormSection
        id="form-section"
        title={getEditingTitle(editingId, editingTarget)}
      >
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded mb-4">
            {error}
          </div>
        )}

        <FormSectionBlock title={RATE_TYPE_LABELS.interest}>
          <FormInput
            type="number"
            label={RATE_VALUE_LABELS.interest}
            placeholder="เช่น 1.5, 2.0"
            value={formData.interest.rate_value}
            onChange={(v) =>
              updateRateField(
                "interest",
                "rate_value",
                v === "" || v === null ? "" : Number(v),
              )
            }
          />
          <FormInput
            type="date"
            label={DATE_START_LABEL}
            value={formData.interest.effective_start_date}
            onChange={(v) =>
              updateRateField("interest", "effective_start_date", String(v))
            }
          />
          <FormInput
            type="date"
            label={DATE_END_LABEL}
            value={formData.interest.effective_end_date}
            onChange={(v) =>
              updateRateField("interest", "effective_end_date", String(v))
            }
          />
          <IsActive
            value={formData.interest.is_active}
            onChange={(v) => updateRateField("interest", "is_active", v)}
          />
        </FormSectionBlock>

        <FormSectionBlock title={RATE_TYPE_LABELS.penalty}>
          <FormInput
            type="number"
            label={RATE_VALUE_LABELS.penalty}
            placeholder="เช่น 1.5, 2.0"
            value={formData.penalty.rate_value}
            onChange={(v) =>
              updateRateField(
                "penalty",
                "rate_value",
                v === "" || v === null ? "" : Number(v),
              )
            }
          />
          <FormInput
            type="date"
            label={DATE_START_LABEL}
            value={formData.penalty.effective_start_date}
            onChange={(v) =>
              updateRateField("penalty", "effective_start_date", String(v))
            }
          />
          <FormInput
            type="date"
            label={DATE_END_LABEL}
            value={formData.penalty.effective_end_date}
            onChange={(v) =>
              updateRateField("penalty", "effective_end_date", String(v))
            }
          />
          <IsActive
            value={formData.penalty.is_active}
            onChange={(v) => updateRateField("penalty", "is_active", v)}
          />
        </FormSectionBlock>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          onBeforeSubmit={handleBeforeSubmit}
          formData={formData}
          disabled={isSaving}
        />
      </FormSection>

      <DashboardMainTable<CombinedRateRecord>
        title={TABLE_TITLE}
        subtitle={TABLE_SUBTITLE}
        icon={TABLE_ICON}
        columns={columns}
        data={pagination.pagedItems as CombinedRateRecord[]}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder={SEARCH_PLACEHOLDER}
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

export default InterestRatesPage;
