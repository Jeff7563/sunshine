import { FaPencil, FaEye } from "react-icons/fa6";
import { TbShieldCheck } from "react-icons/tb";
import { useCallback, useMemo, useState } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { DashboardMainTable } from "@/components";
import InlineCreateSelect from "@/components/forms/InlineCreateSelect";
import NotifySave from "@/components/notifysave/NotifySave";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { Alert } from "@/utils/sweetalert";
import { usePagination } from "@/shared";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";
import { formatDateDMY } from "@/utils/format";
import { validateForm, insuranceCompanySchema } from "@/utils/validation";
import { filterItems } from "@/features/parameters/shared/utils/filterUtils";
import {
  useOgPrefixesCompany,
  usePdProductBrand,
  usePdProductModel,
  usePdProductSubmodel,
  useInsInsuranceTypes,
  useInsurverseCompany,
  type OgSetInsurverseCompanyRecord,
  type OgSetInsurverseCompanyFormData,
  type InsInsuranceTypeUpsertPayload,
  type PdProductBrandUpsertPayload,
  type PdProductSubmodelUpsertPayload,
} from "@/regionAPI";
import { pdProductSubmodelAPI } from "@/regionAPI/pd/pd_product_submodel/api";
import {
  DEFAULT_BRAND_FORM,
  DEFAULT_INSURANCE_TYPE_FORM,
  DEFAULT_SUBMODEL_FORM,
  FORM_GRID,
  INITIAL_FORM,
  ORG_TYPE_OPTIONS,
  SEARCH_FIELDS,
} from "../constants";
import FormSectionBlock from "../components/FormSectionBlock";
import InsuranceDetailModal from "../components/InsuranceDetailModal";
import {
  BrandCreateModal,
  InsuranceTypeCreateModal,
  SubmodelCreateModal,
} from "../components/CreateModals";
import {
  applyActivationDateChange,
  applyExpiryDateChange,
  formatInsuranceDuration,
  getFormDurationDisplay,
} from "../utils/insuranceDuration";
import {
  checkDuplicateCompanyCode,
  enrichCompanyRows,
  prepareCompanyPayload,
  recordToFormData,
  toCompanyValidation,
} from "../utils/insuranceFormUtils";

const InsuranceTypesPage = () => {
  const { data: prefixes } = useOgPrefixesCompany();
  const { data: brandData = [], createBrand } = usePdProductBrand();
  const { data: allSubmodels = [], refetch: refetchSubmodels } =
    usePdProductSubmodel();
  const { data: insuranceTypeList = [], createItem: createInsuranceType } =
    useInsInsuranceTypes();
  const {
    data: items = [],
    loading,
    createInsurverseCompany,
    updateInsurverseCompany,
  } = useInsurverseCompany();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] =
    useState<OgSetInsurverseCompanyFormData>(INITIAL_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [detailItem, setDetailItem] =
    useState<OgSetInsurverseCompanyRecord | null>(null);
  const [isInsuranceTypeModalOpen, setIsInsuranceTypeModalOpen] =
    useState(false);
  const [insuranceTypeForm, setInsuranceTypeForm] =
    useState<InsInsuranceTypeUpsertPayload>(DEFAULT_INSURANCE_TYPE_FORM);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isSubmodelModalOpen, setIsSubmodelModalOpen] = useState(false);
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);
  const [brandForm, setBrandForm] =
    useState<PdProductBrandUpsertPayload>(DEFAULT_BRAND_FORM);
  const [submodelForm, setSubmodelForm] =
    useState<PdProductSubmodelUpsertPayload>(DEFAULT_SUBMODEL_FORM);

  const { data: brandModels = [] } = usePdProductModel(
    formData.brand_id || undefined,
  );

  const prefixOptions = useMemo(
    () =>
      (prefixes || [])
        .filter((p) => p.id != null)
        .map((p) => ({
          value: p.id as number,
          label: `${p.code_prefix} - ${p.prefix_name}`,
        })),
    [prefixes],
  );

  const insuranceTypeOptions = useMemo(
    () =>
      insuranceTypeList
        .filter((t) => t.insurance_is_active !== false)
        .map((t) => ({
          value: t.id,
          label: `${t.insurance_type_code} - ${t.insurance_type_name}`,
        })),
    [insuranceTypeList],
  );

  const brandOptions = useMemo(
    () =>
      brandData
        .filter((b) => b.is_active !== false)
        .map((b) => ({ value: b.id, label: b.name })),
    [brandData],
  );

  const submodelOptions = useMemo(() => {
    if (!formData.brand_id) return [];
    const modelIds = new Set(brandModels.map((m) => m.id));
    return allSubmodels
      .filter((s) => s.is_active !== false && modelIds.has(s.model_id))
      .map((s) => ({
        value: s.id,
        label: s.model_name ? `${s.name} (${s.model_name})` : s.name,
      }));
  }, [allSubmodels, brandModels, formData.brand_id]);

  const modelOptionsForSubmodelModal = useMemo(
    () => brandModels.map((m) => ({ value: m.id, label: m.name })),
    [brandModels],
  );

  const enrichedItems = useMemo(
    () => enrichCompanyRows(items, insuranceTypeList, brandData, allSubmodels),
    [items, insuranceTypeList, brandData, allSubmodels],
  );

  const filteredItems = useMemo(
    () =>
      filterItems({
        items: enrichedItems,
        searchTerm,
        searchFields: SEARCH_FIELDS,
      }),
    [enrichedItems, searchTerm],
  );

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const resetForm = useCallback(() => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
  }, []);

  const updateField = useCallback(
    <K extends keyof OgSetInsurverseCompanyFormData>(
      key: K,
      value: OgSetInsurverseCompanyFormData[K],
    ) => {
      setFormData((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handleEdit = useCallback(
    (item: OgSetInsurverseCompanyRecord) => {
      setEditingId(item.id);
      setFormData(recordToFormData(item, insuranceTypeList));
      document
        .getElementById("form-section")
        ?.scrollIntoView({ behavior: "smooth" });
    },
    [insuranceTypeList],
  );

  const handleSubmit = async () => {
    if (!formData.insurance_type_id) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกประเภทประกัน");
      return;
    }

    const payload = prepareCompanyPayload(formData);
    const errors = validateForm(
      insuranceCompanySchema,
      toCompanyValidation(payload),
    );
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find(
        (err) => typeof err === "string",
      );
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        (firstError as string) || "กรุณาตรวจสอบข้อมูลบริษัทประกัน",
      );
      return;
    }

    if (
      payload.insurance_activation_date &&
      payload.insurance_expiry_date &&
      payload.insurance_activation_date > payload.insurance_expiry_date
    ) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "วันเปิดใช้ต้องไม่เกินวันหมดอายุ");
      return;
    }

    if (
      checkDuplicateCompanyCode(
        items,
        payload.insurverse_company_code,
        editingId,
      )
    ) {
      await Alert.warning(
        "ข้อมูลซ้ำ",
        `รหัสบริษัท "${payload.insurverse_company_code}" มีอยู่ในระบบแล้ว`,
      );
      return;
    }

    setIsSaving(true);
    try {
      if (editingId !== null) {
        await updateInsurverseCompany(editingId, payload);
        Alert.success("อัพเดตสำเร็จ", "ข้อมูลประกันภัยถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createInsurverseCompany(payload);
        Alert.success("บันทึกสำเร็จ", "ข้อมูลประกันภัยถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch {
      Alert.error(
        "เกิดข้อผิดพลาด",
        editingId !== null
          ? "ไม่สามารถอัพเดตข้อมูลประกันภัยได้"
          : "ไม่สามารถบันทึกข้อมูลประกันภัยได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleInsuranceTypeSubmit = async () => {
    const code = insuranceTypeForm.insurance_type_code.trim();
    const name = insuranceTypeForm.insurance_type_name.trim();

    if (!code) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสประเภทประกัน");
      return;
    }
    if (!name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อประเภทประกัน");
      return;
    }
    if (insuranceTypeList.some((t) => t.insurance_type_code === code)) {
      Alert.warning("ข้อมูลซ้ำ", "รหัสประเภทประกันนี้มีอยู่แล้ว");
      return;
    }

    setIsSubmittingModal(true);
    try {
      const created = await createInsuranceType({
        insurance_type_code: code,
        insurance_type_name: name,
        insurance_is_active: insuranceTypeForm.insurance_is_active ?? true,
      });
      setFormData((prev) => ({
        ...prev,
        insurance_type_id: created.id,
        insurance_type_code: created.insurance_type_code,
        insurance_type_name: created.insurance_type_name,
      }));
      setIsInsuranceTypeModalOpen(false);
      setInsuranceTypeForm(DEFAULT_INSURANCE_TYPE_FORM);
      Alert.success("สำเร็จ", `เพิ่มประเภทประกัน "${name}" เรียบร้อยแล้ว`);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกประเภทประกันได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleBrandSubmit = async () => {
    if (!brandForm.name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อยี่ห้อ");
      return;
    }

    setIsSubmittingModal(true);
    try {
      const res = await createBrand({
        name: brandForm.name,
        remark: brandForm.remark || undefined,
        is_active: brandForm.is_active,
      });
      Alert.success("สำเร็จ", `เพิ่มยี่ห้อ "${brandForm.name}" เรียบร้อยแล้ว`);
      setFormData((prev) => ({
        ...prev,
        brand_id: res.id,
        submodel_id: undefined,
      }));
      setIsBrandModalOpen(false);
      setBrandForm(DEFAULT_BRAND_FORM);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกยี่ห้อได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleSubmodelSubmit = async () => {
    if (!submodelForm.submodel_name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อรุ่น");
      return;
    }
    if (!submodelForm.model_id) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกรุ่นหลัก");
      return;
    }

    setIsSubmittingModal(true);
    try {
      const created = await pdProductSubmodelAPI.createSubmodel({
        model_id: submodelForm.model_id,
        submodel_name: submodelForm.submodel_name,
        remark: submodelForm.remark || undefined,
        is_active: submodelForm.is_active,
      });
      await refetchSubmodels();
      Alert.success(
        "สำเร็จ",
        `เพิ่มรุ่น "${submodelForm.submodel_name}" เรียบร้อยแล้ว`,
      );
      updateField("submodel_id", created.id);
      setIsSubmodelModalOpen(false);
      setSubmodelForm(DEFAULT_SUBMODEL_FORM);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกรุ่นได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleInsuranceTypeSelect = (val: string | number) => {
    const typeId = Number(val) || undefined;
    const selected = insuranceTypeList.find((t) => t.id === typeId);
    setFormData((prev) => ({
      ...prev,
      insurance_type_id: typeId,
      insurance_type_code: selected?.insurance_type_code ?? "",
      insurance_type_name: selected?.insurance_type_name ?? "",
    }));
  };

  const handleSubmodelCreate = (name: string) => {
    if (!formData.brand_id) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกยี่ห้อก่อนเพิ่มรุ่น");
      return;
    }
    if (brandModels.length === 0) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "ยังไม่มีรุ่นหลักสำหรับยี่ห้อนี้ กรุณาเพิ่มรุ่นหลักใน Setup สินค้าก่อน",
      );
      return;
    }
    setSubmodelForm({
      submodel_name: name,
      model_id: brandModels.length === 1 ? (brandModels[0]?.id ?? 0) : 0,
      remark: "",
      is_active: true,
    });
    setIsSubmodelModalOpen(true);
  };

  const columns: ColumnDefinition<OgSetInsurverseCompanyRecord>[] = useMemo(
    () => [
      { header: "รหัสประเภท", key: "insurance_type_code", width: "9%" },
      { header: "ชื่อประเภท", key: "insurance_type_name", width: "12%" },
      {
        header: "บริษัทประกัน",
        width: "14%",
        render: (item) => (
          <div>
            <div className="font-medium">{item.insurverse_company_name}</div>
            <div className="text-xs text-slate-500">
              {item.insurverse_company_code}
            </div>
          </div>
        ),
      },
      {
        header: "ยี่ห้อ / รุ่น",
        width: "12%",
        render: (item) => {
          const brand = item.brand_name || "-";
          const submodel = item.submodel_name;
          return submodel ? `${brand} / ${submodel}` : brand;
        },
      },
      {
        header: "ระยะเวลา",
        width: "14%",
        render: (item) => formatInsuranceDuration(item),
      },
      {
        header: "วันเปิดใช้",
        align: "center",
        width: "9%",
        render: (item) => formatDateDMY(item.insurance_activation_date),
      },
      {
        header: "วันหมดอายุ",
        align: "center",
        width: "9%",
        render: (item) => formatDateDMY(item.insurance_expiry_date),
      },
      {
        header: "สถานะ",
        align: "center",
        width: "7%",
        render: (item) => (
          <span
            className={
              item.insurverse_is_active !== false
                ? "text-green-600"
                : "text-red-600"
            }
          >
            {item.insurverse_is_active !== false ? "เปิด" : "ปิด"}
          </span>
        ),
      },
      {
        header: "จัดการ",
        align: "center",
        width: "100px",
        render: (item) => (
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setDetailItem(item)}
              className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
              title="ดูรายละเอียด"
            >
              <FaEye />
            </button>
            <ActionButtons onEdit={() => handleEdit(item)} />
          </div>
        ),
      },
    ],
    [handleEdit],
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประกันภัย"
        subtitle="จัดการข้อมูลประกันอุบัติเหตุ บริษัทประกัน ยี่ห้อ รุ่น และเงื่อนไขประกัน"
        icon={TbShieldCheck}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null
            ? "แก้ไขข้อมูลประกันภัย"
            : "เพิ่มข้อมูลประกันภัยใหม่"
        }
      >
        <FormSectionBlock title="ประเภทประกัน">
          <InlineCreateSelect
            label="ประเภทประกัน"
            placeholder="ค้นหาหรือเพิ่มประเภทประกัน..."
            options={insuranceTypeOptions}
            value={formData.insurance_type_id || null}
            onChange={handleInsuranceTypeSelect}
            onTriggerCreate={(name) => {
              setInsuranceTypeForm({
                ...DEFAULT_INSURANCE_TYPE_FORM,
                insurance_type_name: name,
              });
              setIsInsuranceTypeModalOpen(true);
            }}
            required
          />
        </FormSectionBlock>

        <FormSectionBlock title="ข้อมูลพื้นฐานบริษัทประกัน">
          <FormInput
            label="รหัสบริษัท"
            placeholder="ระบุรหัสบริษัท"
            value={formData.insurverse_company_code}
            onChange={(v) => updateField("insurverse_company_code", String(v))}
            required
          />
          <FormInput
            type="select"
            label="รหัสคำนำหน้าบริษัท"
            options={[
              { value: "", label: "-- เลือกคำนำหน้า --" },
              ...prefixOptions,
            ]}
            value={formData.prefix_id?.toString() || ""}
            onChange={(v) =>
              updateField("prefix_id", v ? Number(v) : undefined)
            }
          />
          <FormInput
            label="ชื่อบริษัท"
            placeholder="ระบุชื่อบริษัท"
            value={formData.insurverse_company_name}
            onChange={(v) => updateField("insurverse_company_name", String(v))}
            required
          />
          <FormInput
            label="เลขประจำตัวภาษี"
            placeholder="เลขประจำตัวภาษี"
            value={formData.insurverse_tax_id ?? ""}
            onChange={(v) => updateField("insurverse_tax_id", String(v))}
            allowDigitsOnly
            maxLength={13}
          />
          <FormInput
            type="select"
            label="ประเภทองค์กร"
            options={ORG_TYPE_OPTIONS}
            value={formData.insurverse_organization_type}
            onChange={(v) =>
              updateField("insurverse_organization_type", String(v))
            }
          />
          {formData.insurverse_organization_type === "BRANCH" && (
            <FormInput
              label="เลขที่สาขา"
              placeholder="ระบุเลขที่สาขา"
              value={formData.insurverse_branch_no ?? ""}
              onChange={(v) => updateField("insurverse_branch_no", String(v))}
            />
          )}
        </FormSectionBlock>

        <FormSectionBlock title="ข้อมูลที่อยู่และการติดต่อ">
          <FormInput
            label="ที่อยู่ 1"
            value={formData.insurverse_address_line1 ?? ""}
            onChange={(v) => updateField("insurverse_address_line1", String(v))}
          />
          <FormInput
            label="ที่อยู่ 2"
            value={formData.insurverse_address_line2 ?? ""}
            onChange={(v) => updateField("insurverse_address_line2", String(v))}
          />
          <FormInput
            label="เบอร์โทรศัพท์"
            value={formData.insurverse_phone_number1 ?? ""}
            onChange={(v) => updateField("insurverse_phone_number1", String(v))}
            allowDigitsOnly
            maxLength={10}
          />
          <FormInput
            label="เบอร์โทรศัพท์สำรอง"
            value={formData.insurverse_phone_number2 ?? ""}
            onChange={(v) => updateField("insurverse_phone_number2", String(v))}
            allowDigitsOnly
            maxLength={10}
          />
        </FormSectionBlock>

        <FormSectionBlock title="ข้อมูลคอมมิชชัน">
          <FormInput
            label="คอมมิชชันประกันภัย %"
            type="number"
            value={formData.insurverse_commission_insurance_pct ?? ""}
            onChange={(v) =>
              updateField("insurverse_commission_insurance_pct", v)
            }
          />
          <FormInput
            label="คอมมิชชันประกันภัย พ.ร.บ. %"
            type="number"
            value={formData.insurverse_commission_compulsory_pct ?? ""}
            onChange={(v) =>
              updateField("insurverse_commission_compulsory_pct", v)
            }
          />
          <FormInput
            label="คอมมิชชันพนักงานขาย %"
            type="number"
            value={formData.insurverse_commission_insurance_sales_pct ?? ""}
            onChange={(v) =>
              updateField("insurverse_commission_insurance_sales_pct", v)
            }
          />
          <FormInput
            label="คอมมิชชัน พ.ร.บ. พนักงานขาย %"
            type="number"
            value={formData.insurverse_commission_compulsory_sales_pct ?? ""}
            onChange={(v) =>
              updateField("insurverse_commission_compulsory_sales_pct", v)
            }
          />
        </FormSectionBlock>

        <FormSectionBlock title="ยี่ห้อและรุ่น">
          <InlineCreateSelect
            label="ยี่ห้อ"
            placeholder="ค้นหาหรือเพิ่มยี่ห้อ..."
            options={brandOptions}
            value={formData.brand_id || null}
            onChange={(val) => {
              const brandId = Number(val) || undefined;
              setFormData((prev) => ({
                ...prev,
                brand_id: brandId,
                submodel_id: undefined,
              }));
            }}
            onTriggerCreate={(name) => {
              setBrandForm({ ...DEFAULT_BRAND_FORM, name });
              setIsBrandModalOpen(true);
            }}
          />
          <InlineCreateSelect
            label="รุ่น"
            placeholder={
              formData.brand_id
                ? "ค้นหาหรือเพิ่มรุ่น..."
                : "กรุณาเลือกยี่ห้อก่อน"
            }
            options={submodelOptions}
            value={formData.submodel_id || null}
            onChange={(val) =>
              updateField("submodel_id", Number(val) || undefined)
            }
            onTriggerCreate={handleSubmodelCreate}
            disabled={!formData.brand_id}
          />
        </FormSectionBlock>

        <FormSectionBlock
          title="ระยะเวลาและสถานะ"
          className={`${FORM_GRID} items-end`}
        >
          <FormInput
            type="date"
            label="วันเปิดใช้"
            value={formData.insurance_activation_date || ""}
            onChange={(v) =>
              setFormData((prev) =>
                applyActivationDateChange(prev, String(v)),
              )
            }
          />
          <FormInput
            type="date"
            label="วันหมดอายุ"
            value={formData.insurance_expiry_date || ""}
            onChange={(v) =>
              setFormData((prev) => applyExpiryDateChange(prev, String(v)))
            }
          />
          <FormInput
            label="ระยะเวลาประกัน (วัน)"
            placeholder="คำนวณอัตโนมัติจากวันเปิดใช้และวันหมดอายุ"
            value={getFormDurationDisplay(formData)}
            onChange={() => {}}
            readOnly
            disabled
          />
          <IsActive
            value={formData.insurance_is_active ?? true}
            onChange={(v) => updateField("insurance_is_active", v)}
          />
        </FormSectionBlock>

        <div className={`${FORM_GRID} mb-6`}>
          <div className="col-span-1 sm:col-span-2 lg:col-span-4 w-full">
            <FormInput
              label="หมายเหตุ"
              type="textarea"
              rows={3}
              value={formData.insurverse_remark ?? ""}
              onChange={(v) => updateField("insurverse_remark", String(v))}
            />
          </div>
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<OgSetInsurverseCompanyRecord>
        title="รายการประกันภัย"
        subtitle="ข้อมูลประกันอุบัติเหตุทั้งหมด"
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems as OgSetInsurverseCompanyRecord[]}
        loading={loading || isSaving}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหารหัส, ชื่อประเภท, บริษัท, ยี่ห้อ, รุ่น..."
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

      {detailItem && (
        <InsuranceDetailModal
          item={detailItem}
          onClose={() => setDetailItem(null)}
        />
      )}

      {isInsuranceTypeModalOpen && (
        <InsuranceTypeCreateModal
          form={insuranceTypeForm}
          onChange={setInsuranceTypeForm}
          isSubmitting={isSubmittingModal}
          onClose={() => setIsInsuranceTypeModalOpen(false)}
          onSubmit={handleInsuranceTypeSubmit}
        />
      )}

      {isBrandModalOpen && (
        <BrandCreateModal
          form={brandForm}
          onChange={setBrandForm}
          isSubmitting={isSubmittingModal}
          onClose={() => setIsBrandModalOpen(false)}
          onSubmit={handleBrandSubmit}
        />
      )}

      {isSubmodelModalOpen && (
        <SubmodelCreateModal
          form={submodelForm}
          modelOptions={modelOptionsForSubmodelModal}
          onChange={setSubmodelForm}
          isSubmitting={isSubmittingModal}
          onClose={() => setIsSubmodelModalOpen(false)}
          onSubmit={handleSubmodelSubmit}
        />
      )}
    </div>
  );
};

export default InsuranceTypesPage;
