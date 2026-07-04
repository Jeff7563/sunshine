import { useEffect, useMemo, useState } from "react";
import { TbCalculator } from "react-icons/tb";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import FormInput from "@/components/setup/FormInput";
import type { PdProductPriceRecord } from "@/regionAPI/pd/pd_product_price";
import {
  calcDownPaymentExact,
  calcInstallmentPreview,
  type InstallmentPreviewResult,
} from "@/regionAPI/pd/pd_product_price/financeCalc";
import {
  FINANCE_DOWN_PERCENT_OPTIONS,
  FINANCE_INSTALLMENT_OPTIONS,
  FINANCE_INTEREST_RATE_OPTIONS,
} from "@/regionAPI/pd/pd_product_price/financeSelectOptions";
import {
  formatPriceWithDecimal,
  parsePriceField,
  type SelectOption,
} from "./sections/ProductIdentityFields";
import SectionFormSelect from "./sections/SectionFormSelect";
import {
  FIELD_GROUP,
  FIELD_GROUP_TITLE,
  SECTION_GRID,
} from "./sections/sectionLayout";

export interface InstallmentCalculatorPrefill {
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
}

// TODO: ลบ mock เมื่อมีข้อมูลจริง — ตั้งเป็น false เพื่อปิด
const USE_INSTALLMENT_CALC_MOCK = true;

const MOCK_BRAND_ID = 9001;
const MOCK_MODEL_ID = 9002;
const MOCK_DESIGN_ID = 9003;

const MOCK_BRAND_OPTIONS: SelectOption[] = [
  { value: MOCK_BRAND_ID, label: "Yamaha (mock)" },
  { value: 9004, label: "Honda (mock)" },
];

const MOCK_SUBMODEL_OPTIONS: SelectOption[] = [
  { value: MOCK_MODEL_ID, label: "แกรน (Grand Filano)" },
  { value: 9005, label: "NMAX" },
  { value: 9006, label: "PCX 160" },
];

const MOCK_DESIGN_OPTIONS: SelectOption[] = [
  { value: MOCK_DESIGN_ID, label: "มาตรฐาน" },
  { value: 9007, label: "ABS" },
];

const MOCK_PRICE_RECORDS: PdProductPriceRecord[] = [
  {
    price_id: 90001,
    brand_id: MOCK_BRAND_ID,
    model_id: MOCK_MODEL_ID,
    design_style_id: MOCK_DESIGN_ID,
    retail_price_inc_vat: 46000,
    remark: "mock yamaha grand",
    is_active: true,
    approval_status: "approved",
    finance: {
      brand_id: MOCK_BRAND_ID,
      model_id: MOCK_MODEL_ID,
      design_style_id: MOCK_DESIGN_ID,
      finance_amount: 46000,
      down_payment: null,
      down_percent: null,
      finance_after_down: null,
      interest_rate: null,
      installment_count: null,
      installment_amount: null,
      theft_insurance: null,
    },
  },
  {
    price_id: 90002,
    brand_id: MOCK_BRAND_ID,
    model_id: 9005,
    design_style_id: MOCK_DESIGN_ID,
    retail_price_inc_vat: 89900,
    remark: "mock yamaha nmax",
    is_active: true,
    approval_status: "approved",
    finance: {
      brand_id: MOCK_BRAND_ID,
      model_id: 9005,
      design_style_id: MOCK_DESIGN_ID,
      finance_amount: 89900,
      down_payment: null,
      down_percent: null,
      finance_after_down: null,
      interest_rate: null,
      installment_count: null,
      installment_amount: null,
      theft_insurance: null,
    },
  },
  {
    price_id: 90003,
    brand_id: 9004,
    model_id: 9006,
    design_style_id: 9007,
    retail_price_inc_vat: 99900,
    remark: "mock honda pcx",
    is_active: true,
    approval_status: "approved",
    finance: {
      brand_id: 9004,
      model_id: 9006,
      design_style_id: 9007,
      finance_amount: 99900,
      down_payment: null,
      down_percent: null,
      finance_after_down: null,
      interest_rate: null,
      installment_count: null,
      installment_amount: null,
      theft_insurance: null,
    },
  },
];

const MOCK_PREFILL: InstallmentCalculatorPrefill = {
  brand_id: MOCK_BRAND_ID,
  model_id: MOCK_MODEL_ID,
  design_style_id: MOCK_DESIGN_ID,
};

interface InstallmentCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  priceRecords: PdProductPriceRecord[];
  brandOptions: SelectOption[];
  submodelOptions: SelectOption[];
  designOptions: SelectOption[];
  prefill?: InstallmentCalculatorPrefill;
}

const InstallmentCalculatorModal = ({
  isOpen,
  onClose,
  priceRecords,
  brandOptions,
  submodelOptions,
  designOptions,
  prefill,
}: InstallmentCalculatorModalProps) => {
  const resolvedBrandOptions = USE_INSTALLMENT_CALC_MOCK
    ? [...MOCK_BRAND_OPTIONS, ...brandOptions]
    : brandOptions;
  const resolvedSubmodelOptions = USE_INSTALLMENT_CALC_MOCK
    ? [...MOCK_SUBMODEL_OPTIONS, ...submodelOptions]
    : submodelOptions;
  const resolvedDesignOptions = USE_INSTALLMENT_CALC_MOCK
    ? [...MOCK_DESIGN_OPTIONS, ...designOptions]
    : designOptions;
  const resolvedPriceRecords = USE_INSTALLMENT_CALC_MOCK
    ? [...MOCK_PRICE_RECORDS, ...priceRecords]
    : priceRecords;
  const resolvedPrefill =
    USE_INSTALLMENT_CALC_MOCK &&
    (prefill?.brand_id == null ||
      prefill?.model_id == null ||
      prefill?.design_style_id == null)
      ? MOCK_PREFILL
      : prefill;

  const [brandId, setBrandId] = useState<number | null>(null);
  const [modelId, setModelId] = useState<number | null>(null);
  const [designStyleId, setDesignStyleId] = useState<number | null>(null);
  const [downPercent, setDownPercent] = useState<number | null>(null);
  const [downPayment, setDownPayment] = useState<number | null>(null);
  const [installmentCount, setInstallmentCount] = useState<number | null>(null);
  const [interestRate, setInterestRate] = useState<number | null>(null);
  const [result, setResult] = useState<InstallmentPreviewResult | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setBrandId(resolvedPrefill?.brand_id ?? null);
    setModelId(resolvedPrefill?.model_id ?? null);
    setDesignStyleId(resolvedPrefill?.design_style_id ?? null);
    setDownPercent(null);
    setDownPayment(null);
    setInstallmentCount(null);
    setInterestRate(null);
    setResult(null);
  }, [
    isOpen,
    resolvedPrefill?.brand_id,
    resolvedPrefill?.model_id,
    resolvedPrefill?.design_style_id,
  ]);

  const vehiclePrice = useMemo(() => {
    if (brandId == null || modelId == null || designStyleId == null) return null;
    const match = resolvedPriceRecords.find(
      (r) =>
        r.brand_id === brandId &&
        r.model_id === modelId &&
        r.design_style_id === designStyleId &&
        r.finance?.finance_amount != null &&
        r.is_active !== false,
    );
    return match?.finance?.finance_amount ?? null;
  }, [resolvedPriceRecords, brandId, modelId, designStyleId]);

  const clearResult = () => setResult(null);

  const handleBrandChange = (val: number | null) => {
    setBrandId(val);
    setModelId(null);
    setDesignStyleId(null);
    setDownPercent(null);
    setDownPayment(null);
    clearResult();
  };

  const handleModelChange = (val: number | null) => {
    setModelId(val);
    setDesignStyleId(null);
    setDownPercent(null);
    setDownPayment(null);
    clearResult();
  };

  const handleDesignChange = (val: number | null) => {
    setDesignStyleId(val);
    setDownPercent(null);
    setDownPayment(null);
    clearResult();
  };

  const handleDownPercentChange = (val: number | null) => {
    setDownPercent(val);
    if (val != null && vehiclePrice != null) {
      // ยอดจัด - %ดาวน์ = ดาวน์
      setDownPayment(calcDownPaymentExact(vehiclePrice, val));
    } else if (val == null) {
      setDownPayment(null);
    }
    clearResult();
  };

  const handleDownPaymentChange = (raw: string | number | "") => {
    setDownPayment(parsePriceField(raw));
    setDownPercent(null);
    clearResult();
  };

  const handleCalculate = () => {
    const preview = calcInstallmentPreview({
      vehiclePrice,
      downPercent,
      downPayment,
      interestRate,
      installmentCount,
    });
    if (downPercent != null && preview.downPaymentExact != null) {
      setDownPayment(preview.downPaymentExact);
    }
    setResult(preview);
  };

  const canCalculate =
    vehiclePrice != null &&
    installmentCount != null &&
    interestRate != null &&
    (downPercent != null || downPayment != null);

  const installmentOptions = FINANCE_INSTALLMENT_OPTIONS.map((n) => ({
    value: n,
    label: `${n} เดือน`,
  }));

  const interestOptions = FINANCE_INTEREST_RATE_OPTIONS.map((o) => ({
    value: o.value,
    label: o.label,
  }));

  const downPercentOptions = FINANCE_DOWN_PERCENT_OPTIONS.map((o) => ({
    value: o.value,
    label: o.label,
  }));

  const identityReady =
    brandId != null && modelId != null && designStyleId != null;

  if (!isOpen) return null;

  return (
    <ModalFrame
      title="คำนวณค่างวดรถ"
      subtitle="เลือกยี่ห้อ รุ่น และแบบ เพื่อคำนวณเงินดาวน์และค่างวด"
      maxWidth="2xl"
      onClose={onClose}
      footerContent={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            ปิด
          </button>
          <button
            type="button"
            onClick={handleCalculate}
            disabled={!canCalculate}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <TbCalculator className="h-4 w-4" />
            คำนวณ
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className={FIELD_GROUP}>
          <p className={FIELD_GROUP_TITLE}>ข้อมูลรถ</p>
          <div className={SECTION_GRID}>
            <SectionFormSelect
              label="ยี่ห้อ"
              placeholder="เลือกยี่ห้อ..."
              value={brandId}
              options={resolvedBrandOptions}
              onChange={handleBrandChange}
              required
            />
            <SectionFormSelect
              label="รุ่น"
              placeholder="เลือกรุ่น..."
              value={modelId}
              options={resolvedSubmodelOptions}
              onChange={handleModelChange}
              required
            />
            <SectionFormSelect
              label="แบบ"
              placeholder="เลือกแบบ..."
              value={designStyleId}
              options={resolvedDesignOptions}
              onChange={handleDesignChange}
              required
            />
            <FormInput
              label="ราคารถ (ยอดจัด)"
              type="text"
              placeholder={identityReady ? "ไม่พบยอดจัด" : "เลือกยี่ห้อ รุ่น แบบ"}
              value={formatPriceWithDecimal(vehiclePrice)}
              onChange={() => {}}
              readOnly
            />
          </div>
          {identityReady && vehiclePrice == null && (
            <p className="text-sm text-amber-600 mt-1">
              ไม่พบยอดจัดสำหรับยี่ห้อ รุ่น และแบบที่เลือก
            </p>
          )}
        </div>

        <div className={FIELD_GROUP}>
          <p className={FIELD_GROUP_TITLE}>การคำนวณ</p>
          <div className={SECTION_GRID}>
            <SectionFormSelect
              label="เงินดาวน์ (%)"
              placeholder="เลือก %ดาวน์..."
              value={downPercent}
              options={downPercentOptions}
              onChange={handleDownPercentChange}
            />
            <FormInput
              label="เงินดาวน์ (บาท)"
              type="number"
              placeholder="0.00"
              value={downPayment ?? ""}
              onChange={handleDownPaymentChange}
            />
            <SectionFormSelect
              label="งวดผ่อนชำระ (เดือน)"
              placeholder="เลือกจำนวนงวด..."
              value={installmentCount}
              options={installmentOptions}
              onChange={(val) => {
                setInstallmentCount(val);
                clearResult();
              }}
              required
            />
            <SectionFormSelect
              label="ดอกเบี้ย"
              placeholder="เลือกดอกเบี้ย..."
              value={interestRate}
              options={interestOptions}
              onChange={(val) => {
                setInterestRate(val);
                clearResult();
              }}
              required
            />
          </div>
        </div>

        {result && (
          <div className={FIELD_GROUP}>
            <p className={FIELD_GROUP_TITLE}>ผลการคำนวณค่างวดต่อเดือน</p>
            <div className="rounded-lg border border-primary-200 bg-primary-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-primary-700">
                  ค่างวดต่อเดือน
                </p>
                <p className="text-xs text-primary-600/80 mt-0.5">
                  จำนวนเงินที่ต้องผ่อนชำระในแต่ละเดือน
                </p>
              </div>
              <p className="text-2xl font-bold tabular-nums text-primary-800">
                {formatPriceWithDecimal(result.installmentAmount) || "-"}
                <span className="text-sm font-medium text-primary-600 ml-1">
                  บาท
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </ModalFrame>
  );
};

export default InstallmentCalculatorModal;
