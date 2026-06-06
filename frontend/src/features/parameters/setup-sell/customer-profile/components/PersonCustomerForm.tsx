import { TbUserSquareRounded, TbChevronRight } from "react-icons/tb";
import type { CustomerProfileForm } from "../types";
import FormInput from "../../../shared/components/FormInput";
import SegmentedControl from "../../../../../components/forms/SegmentedControl";
import CustomerProfileLookupField from "./CustomerProfileLookupField";
import SectionHeader from "./SectionHeader";
import { COUNTRY_OPTIONS, NEIGHBOR_COUNTRIES } from "../constants";
import { Alert } from "@/utils/sweetalert";

interface PersonCustomerFormProps {
  form: CustomerProfileForm;
  customerLookupData: Record<string, unknown>[];
  customerPrefixOptions: Array<{ value: string; label: string }>;
  customerGroupOptions: Array<{ value: string; label: string }>;
  customerGradeOptions: Array<{ value: string; label: string }>;
  customerNationalityLookupData: Record<string, unknown>[];
  customerCardTypeOptions?: Array<{ value: string; label: string }>;
  errors?: Partial<Record<keyof CustomerProfileForm, string>>;
  onFieldChange: <K extends keyof CustomerProfileForm>(
    field: K,
    value: CustomerProfileForm[K],
  ) => void;
  onBirthdayChange: (birthday: string) => void;
  onNameChange: (field: "firstName" | "lastName", value: string) => void;
  onCustomerSelect: (item: Record<string, unknown>) => void;
  onNext?: () => void;
  canProceed?: boolean;
  disabled?: boolean;
}

const PersonCustomerForm = ({
  form,
  customerLookupData,
  customerPrefixOptions,
  customerGroupOptions,
  customerGradeOptions,
  customerNationalityLookupData,
  customerCardTypeOptions,
  errors,
  onFieldChange,
  onBirthdayChange,
  onNameChange,
  onCustomerSelect,
  onNext,
  canProceed = true,
  disabled,
}: PersonCustomerFormProps) => {
  const currentCardType = form.cardType || customerCardTypeOptions?.[0]?.value || "THAICARD";
  const isThaiIdCard = currentCardType === "THAICARD";
  const isPassport = currentCardType === "PassportCARD";
  const isAlienCard = currentCardType === "AlienCARD";

  const countryOptionsForLookup = COUNTRY_OPTIONS.filter(
    (option) => !(isPassport && option.value === "Thailand"),
  ).sort((a, b) => {
    if (isAlienCard) {
      const aPriority = NEIGHBOR_COUNTRIES.includes(
        a.value as (typeof NEIGHBOR_COUNTRIES)[number],
      )
        ? 0
        : 1;
      const bPriority = NEIGHBOR_COUNTRIES.includes(
        b.value as (typeof NEIGHBOR_COUNTRIES)[number],
      )
        ? 0
        : 1;
      if (aPriority !== bPriority) return aPriority - bPriority;
    }
    return a.label.localeCompare(b.label);
  });

  const countryLookupData = countryOptionsForLookup.map((option) => ({
    country_code: option.value,
    country_name: option.label,
  }));

  const idFieldLabel = isThaiIdCard
    ? "เลขบัตรประชาชน"
    : isPassport
      ? "เลขพาสปอร์ต"
      : "เลขบัตรต่างด้าว";
  const idFieldPlaceholder = isThaiIdCard
    ? "ระบุเลขบัตรประชาชน 13 หลัก"
    : isPassport
      ? "ระบุเลขพาสปอร์ต (A-Z, 0-9)"
      : "ระบุเลขบัตรต่างด้าว";

  const prefixedOptions = customerPrefixOptions.some(
    (option) => option.value === form.namePrefix,
  )
    ? customerPrefixOptions
    : form.namePrefix
      ? [
          { value: form.namePrefix, label: form.namePrefix },
          ...customerPrefixOptions,
        ]
      : customerPrefixOptions;
  const prefixSelectOptions = [
    { value: "", label: "เลือกคำนำหน้า" },
    ...prefixedOptions,
  ];
  const groupSelectOptions = [
    { value: "", label: "เลือกกลุ่มลูกค้า" },
    ...customerGroupOptions,
  ];
  const gradeSelectOptions = [
    { value: "", label: "เลือกเกรดลูกค้า" },
    ...customerGradeOptions,
  ];

  /**
   * Validates and handles ID card expiration date changes
   * Prevents saving expired cards by checking if the date is strictly in the past
   * Card is still valid on its exact expiration date
   */
  const handleCardExpiryDateChange = (value: string | number) => {
    const valueStr = String(value);

    // Allow clearing the field
    if (!valueStr) {
      onFieldChange("cardExpiryDate", valueStr);
      return;
    }

    const enteredDate = new Date(valueStr);
    const today = new Date();

    // Reset time components for accurate date comparison
    today.setHours(0, 0, 0, 0);
    enteredDate.setHours(0, 0, 0, 0);

    // Check if the card is expired (date is strictly in the past, before today)
    if (enteredDate < today) {
      // Show error alert and do not update the form state
      Alert.error(
        "บัตรประชาชนหมดอายุ ไม่สามารถเพิ่มข้อมูลได้",
        "กรุณาตรวจสอบวันหมดอายุบัตรประชาชน"
      );
      return;
    }

    // Date is valid (today or future), update the form state
    onFieldChange("cardExpiryDate", valueStr);
  };

  return (
    <section
      className={`rounded-2xl border border-gray-200 shadow-sm overflow-hidden ${disabled ? "pointer-events-none opacity-80" : ""}`}
    >
      <SectionHeader
        title="ข้อมูลลูกค้า — บุคคล"
        sub="กรอกข้อมูลลูกค้าประเภทบุคคลธรรมดา"
        icon={TbUserSquareRounded}
      />
      <div className="bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="md:col-span-2 lg:col-span-3  w-[800px]">
          <div className="mb-2">
            <p className="text-sm font-semibold text-gray-700">ประเภทบัตร</p>
          </div>
          <SegmentedControl
            value={currentCardType}
            onChange={(value) => onFieldChange("cardType", String(value))}
            options={customerCardTypeOptions || []}
            disabled={disabled}
            className="bg-white w-[800px] h-10"
          />
          {errors?.cardType ? (
            <p className="mt-1 text-xs text-red-600">{errors.cardType}</p>
          ) : null}
        </div>

        {/* รหัสลูกค้า */}
        <CustomerProfileLookupField
          label="รหัสลูกค้า"
          placeholder="เลือกรหัสลูกค้า"
          value={form.customerCode}
          valueKey="customer_code"
          labelKey="full_name"
          onChange={(value) => {
            const code = String(value ?? "");
            onFieldChange("customerCode", code);
          }}
          onSelect={onCustomerSelect}
          columns={[
            { key: "customer_code", label: "รหัสลูกค้า", width: "150px" },
            { key: "full_name", label: "ชื่อ-สกุล" },
          ]}
          data={customerLookupData}
          title="ค้นหารหัสลูกค้า"
          error={errors?.customerCode}
        />

        {isThaiIdCard ? (
          <FormInput label="ประเทศ" value="ไทย" onChange={() => {}} disabled />
        ) : (
          <CustomerProfileLookupField
            label="ประเทศ"
            placeholder="ค้นหาและเลือกประเทศ"
            value={form.country}
            valueKey="country_code"
            labelKey="country_name"
            columns={[
              { key: "country_code", label: "Country Code", width: "180px" },
              { key: "country_name", label: "Country Name" },
            ]}
            data={countryLookupData}
            title="เลือกประเทศ"
            onChange={(value) => onFieldChange("country", String(value))}
            onSelect={(item) =>
              onFieldChange("country", String(item.country_code ?? ""))
            }
            error={errors?.country}
            selectOnRowClick
          />
        )}

        {isThaiIdCard ? (
          <FormInput label="สัญชาติ" value="ไทย" onChange={() => {}} disabled />
        ) : (
          <CustomerProfileLookupField
            label="สัญชาติ"
            placeholder="ค้นหาและเลือกสัญชาติ"
            value={form.nationality}
            valueKey="nationality_name"
            labelKey="nationality_name"
            columns={[
              { key: "nationality_code", label: "รหัส", width: "120px" },
              { key: "nationality_name", label: "ชื่อสัญชาติ" },
            ]}
            data={customerNationalityLookupData}
            title="เลือกสัญชาติ"
            onChange={(value) => onFieldChange("nationality", String(value))}
            onSelect={(item) =>
              onFieldChange("nationality", String(item.nationality_name ?? ""))
            }
            error={errors?.nationality}
            selectOnRowClick
          />
        )}

        <FormInput
          label={idFieldLabel}
          value={form.cardNumber}
          onChange={(value) => {
            const text = String(value);
            if (isThaiIdCard) {
              const digits = text.replace(/\D/g, "");
              onFieldChange("cardNumber", digits);
              onFieldChange("customerCode", digits);
              return;
            }

            const cleaned = text.replace(/[^A-Za-z0-9]/g, "");
            onFieldChange("cardNumber", cleaned);
          }}
          placeholder={idFieldPlaceholder}
          allowDigitsOnly={isThaiIdCard}
          maxLength={isThaiIdCard ? 13 : isAlienCard ? 20 : undefined}
          error={errors?.cardNumber}
        />

        {/* คำนำหน้า */}
        <FormInput
          label="คำนำหน้า"
          value={form.namePrefix}
          onChange={(value) => onFieldChange("namePrefix", String(value))}
          type="select"
          options={prefixSelectOptions}
          error={errors?.namePrefix}
        />

        {/* ชื่อ */}
        <FormInput
          label="ชื่อ"
          value={form.firstName}
          onChange={(value) => onNameChange("firstName", String(value))}
          placeholder="ระบุชื่อ"
          error={errors?.firstName}
        />

        {/* นามสกุล */}
        <FormInput
          label="นามสกุล"
          value={form.lastName}
          onChange={(value) => onNameChange("lastName", String(value))}
          placeholder="ระบุนามสกุล"
          error={errors?.lastName}
        />

        {/* กลุ่มลูกค้า */}
        <FormInput
          label="กลุ่มลูกค้า"
          value={form.customerGroup}
          onChange={(value) => onFieldChange("customerGroup", String(value))}
          type="select"
          options={groupSelectOptions}
          error={errors?.customerGroup}
        />

        {/* เกรดลูกค้า */}
        <FormInput
          label="เกรดลูกค้า"
          value={form.customerGrade}
          onChange={(value) => onFieldChange("customerGrade", String(value))}
          type="select"
          options={gradeSelectOptions}
          error={errors?.customerGrade}
        />

        <FormInput
          label="วันเดือนปีเกิด"
          type="date"
          value={form.birthday}
          onChange={(value) => onBirthdayChange(String(value))}
          placeholder=""
          dateYearMode="ce"
          error={errors?.birthday}
        />

        <FormInput
          label="อายุ"
          value={form.age}
          onChange={() => {}}
          readOnly
          placeholder="คำนวณจากวันเกิด"
          error={errors?.age}
        />

        <FormInput
          label="วันที่ออกบัตร"
          type="date"
          value={form.cardIssuedDate}
          onChange={(value) => onFieldChange("cardIssuedDate", String(value))}
          placeholder=""
          dateYearMode="ce"
          error={errors?.cardIssuedDate}
        />

        <FormInput
          label="วันหมดอายุบัตร"
          type="date"
          value={form.cardExpiryDate}
          onChange={handleCardExpiryDateChange}
          placeholder=""
          dateYearMode="ce"
          error={errors?.cardExpiryDate}
        />

        {/* ที่อยู่ตามบัตร */}
        <div className="md:col-span-2 lg:col-span-3">
          <FormInput
            label="ที่อยู่ตามบัตร"
            type="textarea"
            rows={2}
            value={form.idCardAddress}
            onChange={(value) => onFieldChange("idCardAddress", String(value))}
            placeholder="ระบุที่อยู่ตามบัตรประชาชน"
            error={errors?.idCardAddress}
          />
        </div>

        {/* Next button */}
        <div className="md:col-span-2 lg:col-span-3 flex justify-center pt-2">
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              disabled={disabled || !canProceed}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-orange-200 active:scale-95"
              title="ไปยังหน้าที่อยู่ลูกค้า"
            >
              <span>ถัดไป</span>
              <TbChevronRight size={18} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default PersonCustomerForm;
