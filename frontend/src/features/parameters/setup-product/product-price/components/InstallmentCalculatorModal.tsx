/**
 * Component: Popup คำนวณค่างวดรถ
 *
 * หน้าที่:
 * - เลือกยี่ห้อ/รุ่น/แบบ → ดึงยอดจัดจาก priceRecords ที่ตรงกัน
 * - กรอก %ดาวน์หรือยอดดาวน์, เลือกงวดและดอกเบี้ย → คำนวณค่างวด (financeCalc)
 * - แก้ไขดาวน์ปัดเศษได้หลังคำนวณ
 * - ปุ่ม "นำเข้าฟอร์ม" ส่งข้อมูลรถ + ค่างวดกลับไปยังฟอร์มตั้งราคามาตรฐาน
 *
 * เชื่อมกับ:
 * - เปิดจาก: components/sections/FinancePriceSection.tsx (ปุ่ม "คำนวณค่างวดรถ")
 * - Callback: onApplyToForm → applyFinanceFromCalculator ใน useProductPricePage
 * - Options: รับ downPercentOptions / interestOptions / installmentOptions จาก FinancePriceSection
 * - สูตร: @/regionAPI/pd/pd_product_price/financeCalc (calcInstallmentPreview, recalcFromRoundedDown)
 */
import { useEffect, useMemo, useState } from "react";
import { TbCalculator } from "react-icons/tb";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import FormInput from "@/components/setup/FormInput";
import type { PdProductPriceRecord } from "@/regionAPI/pd/pd_product_price";
import {
  calcDownPaymentExact,
  calcInstallmentPreview,
  recalcFromRoundedDown,
  type InstallmentCalculatorApplyPayload,
  type InstallmentPreviewResult,
} from "@/regionAPI/pd/pd_product_price/financeCalc";
import type { FinanceSelectOption } from "@/regionAPI/pd/pd_product_price/financeFieldOptionsApi";
import { withCurrentOption } from "@/regionAPI/pd/pd_product_price/financeSelectOptions";
import { InlineCreateSelect } from "@/components/forms";
import {
  formatPriceWithDecimal,
  parsePriceField,
  type ProductIdentityFieldsProps,
} from "./sections/ProductIdentityFields";
import {
  FIELD_GROUP,
  FIELD_GROUP_TITLE,
  SECTION_GRID,
} from "./sections/sectionLayout";

export interface InstallmentCalculatorPrefill {
  product_type_id: number | null;
  brand_id: number | null;
  model_id: number | null;
  design_style_id: number | null;
}

interface InstallmentCalculatorModalProps
  extends Omit<
    ProductIdentityFieldsProps,
    | "brandId"
    | "modelId"
    | "designStyleId"
    | "productTypeId"
    | "onProductTypeChange"
    | "onBrandChange"
    | "onModelChange"
    | "onDesignChange"
  > {
  isOpen: boolean;
  onClose: () => void;
  priceRecords: PdProductPriceRecord[];
  downPercentOptions: FinanceSelectOption[];
  interestOptions: FinanceSelectOption[];
  installmentOptions: FinanceSelectOption[];
  optionsLoading?: boolean;
  prefill?: InstallmentCalculatorPrefill;
  onApplyToForm?: (payload: InstallmentCalculatorApplyPayload) => void;
}

const InstallmentCalculatorModal = ({
  isOpen,
  onClose,
  priceRecords,
  productTypeOptions,
  brandOptions,
  submodelOptions,
  designOptions,
  downPercentOptions: downPercentBase,
  interestOptions: interestBase,
  installmentOptions: installmentBase,
  optionsLoading = false,
  onTriggerCreateBrand,
  onTriggerCreateModel,
  onTriggerCreateDesign,
  onModelWithoutBrand,
  prefill,
  onApplyToForm,
}: InstallmentCalculatorModalProps) => {
  const [productTypeId, setProductTypeId] = useState<number | null>(null);
  const [brandId, setBrandId] = useState<number | null>(null);
  const [modelId, setModelId] = useState<number | null>(null);
  const [designStyleId, setDesignStyleId] = useState<number | null>(null);
  const [downPercent, setDownPercent] = useState<number | null>(null);
  const [downPayment, setDownPayment] = useState<number | null>(null);
  const [installmentCount, setInstallmentCount] = useState<number | null>(null);
  const [interestRate, setInterestRate] = useState<number | null>(null);
  const [result, setResult] = useState<InstallmentPreviewResult | null>(null);
  const [roundedDownInput, setRoundedDownInput] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setProductTypeId(prefill?.product_type_id ?? null);
    setBrandId(prefill?.brand_id ?? null);
    setModelId(prefill?.model_id ?? null);
    setDesignStyleId(prefill?.design_style_id ?? null);
    setDownPercent(null);
    setDownPayment(null);
    setInstallmentCount(null);
    setInterestRate(null);
    setResult(null);
    setRoundedDownInput("");
  }, [
    isOpen,
    prefill?.product_type_id,
    prefill?.brand_id,
    prefill?.model_id,
    prefill?.design_style_id,
  ]);

  const vehiclePrice = useMemo(() => {
    if (
      productTypeId == null ||
      brandId == null ||
      modelId == null ||
      designStyleId == null
    )
      return null;
    const match = priceRecords.find(
      (r) =>
        r.product_type_id === productTypeId &&
        r.brand_id === brandId &&
        r.model_id === modelId &&
        r.design_style_id === designStyleId &&
        r.finance?.finance_amount != null &&
        r.is_active !== false,
    );
    return match?.finance?.finance_amount ?? null;
  }, [priceRecords, productTypeId, brandId, modelId, designStyleId]);

  const matchedPriceRecord = useMemo(() => {
    if (
      productTypeId == null ||
      brandId == null ||
      modelId == null ||
      designStyleId == null
    )
      return null;
    return (
      priceRecords.find(
        (r) =>
          r.product_type_id === productTypeId &&
          r.brand_id === brandId &&
          r.model_id === modelId &&
          r.design_style_id === designStyleId &&
          r.is_active !== false,
      ) ?? null
    );
  }, [priceRecords, productTypeId, brandId, modelId, designStyleId]);

  const clearResult = () => {
    setResult(null);
    setRoundedDownInput("");
  };

  const applyRoundedDown = (rounded: number) => {
    if (
      !result ||
      vehiclePrice == null ||
      installmentCount == null ||
      interestRate == null ||
      result.downPaymentExact == null
    ) {
      return;
    }
    setResult(
      recalcFromRoundedDown({
        vehiclePrice,
        downPaymentExact: result.downPaymentExact,
        downPaymentRounded: rounded,
        interestRate,
        installmentCount,
      }),
    );
  };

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
    setRoundedDownInput(
      preview.downPaymentRounded != null
        ? String(preview.downPaymentRounded)
        : "",
    );
  };

  const handleRoundedDownChange = (raw: string) => {
    setRoundedDownInput(raw);
    if (raw === "") return;
    const rounded = parsePriceField(raw);
    if (rounded == null) return;
    applyRoundedDown(rounded);
  };

  const handleRoundedDownBlur = () => {
    if (roundedDownInput === "") {
      if (result?.downPaymentRounded != null) {
        setRoundedDownInput(String(result.downPaymentRounded));
      }
      return;
    }
    const rounded = parsePriceField(roundedDownInput);
    if (rounded != null) {
      applyRoundedDown(rounded);
      setRoundedDownInput(String(rounded));
    } else if (result?.downPaymentRounded != null) {
      setRoundedDownInput(String(result.downPaymentRounded));
    }
  };

  const canCalculate =
    vehiclePrice != null &&
    installmentCount != null &&
    interestRate != null &&
    (downPercent != null || downPayment != null);

  const canApplyToForm =
    result != null &&
    onApplyToForm != null &&
    brandId != null &&
    modelId != null &&
    designStyleId != null &&
    vehiclePrice != null &&
    interestRate != null &&
    installmentCount != null &&
    result.downPaymentRounded != null &&
    result.financeAfterDown != null &&
    result.installmentAmount != null;

  const handleApplyToForm = () => {
    if (!canApplyToForm || !result) return;

    const inferredDownPercent =
      downPercent ??
      (result.downPaymentExact != null && vehiclePrice! > 0
        ? Math.round((result.downPaymentExact / vehiclePrice!) * 10000) / 100
        : null);

    const productTypeOption = productTypeOptions.find(
      (o) => o.value === productTypeId,
    );
    const brandOption = brandOptions.find((o) => o.value === brandId);
    const modelOption = submodelOptions.find((o) => o.value === modelId);
    const designOption = designOptions.find((o) => o.value === designStyleId);

    if (!productTypeOption || !brandOption || !modelOption || !designOption)
      return;

    const cashPrice =
      matchedPriceRecord?.cash?.cash_price ??
      matchedPriceRecord?.retail_price_inc_vat ??
      null;
    const remark =
      matchedPriceRecord?.cash?.remark ?? matchedPriceRecord?.remark ?? "";

    onApplyToForm!({
      product_type_id: productTypeId!,
      brand_id: brandId!,
      model_id: modelId!,
      design_style_id: designStyleId!,
      finance_amount: vehiclePrice!,
      down_percent: inferredDownPercent,
      down_payment: result.downPaymentRounded!,
      finance_after_down: result.financeAfterDown!,
      interest_rate: interestRate!,
      installment_count: installmentCount!,
      installment_amount: result.installmentAmount!,
      cash_price: cashPrice,
      remark,
    });
    onClose();
  };

  const downPercentOptions = useMemo(
    () => withCurrentOption(downPercentBase, downPercent, (v) => `${v}%`),
    [downPercentBase, downPercent],
  );

  const interestOptions = useMemo(
    () => withCurrentOption(interestBase, interestRate, (v) => `${v}%`),
    [interestBase, interestRate],
  );

  const installmentOptions = useMemo(
    () =>
      withCurrentOption(
        installmentBase.map((opt) =>
          opt.label.includes("เดือน")
            ? opt
            : { ...opt, label: `${opt.value} เดือน` },
        ),
        installmentCount,
        (v) => `${v} เดือน`,
      ),
    [installmentBase, installmentCount],
  );

  const identityReady =
    productTypeId != null &&
    brandId != null &&
    modelId != null &&
    designStyleId != null;

  if (!isOpen) return null;

  return (
    <ModalFrame
      title="คำนวณค่างวดรถ"
      subtitle="เลือกยี่ห้อ รุ่น และแบบ เพื่อคำนวณเงินดาวน์และค่างวด"
      maxWidth="4xl"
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
          {result && onApplyToForm && (
            <button
              type="button"
              onClick={handleApplyToForm}
              disabled={!canApplyToForm}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-700 bg-primary-50 border border-primary-200 rounded-lg hover:bg-primary-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              นำเข้าฟอร์ม
            </button>
          )}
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
            <InlineCreateSelect
              label="ประเภทรถ"
              placeholder="ค้นหาหรือเลือกประเภทรถ..."
              options={productTypeOptions}
              value={productTypeId}
              onChange={(val) => {
                setProductTypeId(val as number);
                clearResult();
              }}
              required
              noCreate
            />
            <InlineCreateSelect
              label="ยี่ห้อ"
              placeholder="ค้นหาหรือเลือกยี่ห้อ..."
              options={brandOptions}
              value={brandId}
              onChange={(val) => handleBrandChange(val as number)}
              onTriggerCreate={onTriggerCreateBrand}
              required
            />
            <InlineCreateSelect
              label="รุ่น"
              placeholder="ค้นหาหรือเลือกรุ่น..."
              options={submodelOptions}
              value={modelId}
              onChange={(val) => handleModelChange(val as number)}
              onTriggerCreate={(name) => {
                if (!brandId) {
                  onModelWithoutBrand?.();
                  return;
                }
                onTriggerCreateModel(name);
              }}
              required
            />
            <InlineCreateSelect
              label="แบบ"
              placeholder="ค้นหาหรือเลือกแบบ..."
              options={designOptions}
              value={designStyleId}
              onChange={(val) => handleDesignChange(val as number)}
              onTriggerCreate={onTriggerCreateDesign}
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
            <InlineCreateSelect
              label="เงินดาวน์ (%)"
              placeholder={
                optionsLoading ? "กำลังโหลด..." : "ค้นหาหรือเลือก %ดาวน์..."
              }
              options={downPercentOptions}
              value={downPercent}
              onChange={(val) => handleDownPercentChange(val as number)}
              disabled={optionsLoading}
              noCreate
            />
            <FormInput
              label="เงินดาวน์ (บาท)"
              type="number"
              placeholder="0.00"
              value={downPayment ?? ""}
              onChange={handleDownPaymentChange}
            />
            <InlineCreateSelect
              label="งวดผ่อนชำระ (เดือน)"
              placeholder={
                optionsLoading ? "กำลังโหลด..." : "เลือกจำนวนงวด..."
              }
              options={installmentOptions}
              value={installmentCount}
              onChange={(val) => {
                setInstallmentCount(val as number);
                clearResult();
              }}
              disabled={optionsLoading}
              noCreate
              required
            />
            <InlineCreateSelect
              label="ดอกเบี้ย"
              placeholder={
                optionsLoading ? "กำลังโหลด..." : "ค้นหาหรือเลือกดอกเบี้ย..."
              }
              options={interestOptions}
              value={interestRate}
              onChange={(val) => {
                setInterestRate(val as number);
                clearResult();
              }}
              disabled={optionsLoading}
              noCreate
              required
            />
          </div>
        </div>

        {result && (
          <div className={FIELD_GROUP}>
            <p className={FIELD_GROUP_TITLE}>ผลการคำนวณ</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
              <ResultCard
                label="ดาวน์ (ไม่ปัดเศษ)"
                value={result.downPaymentExact}
              />
              <div className="rounded-lg border border-gray-100 bg-white p-3 space-y-1.5">
                <label className="block text-xs font-medium text-gray-500">
                  ดาวน์ (ปัดเศษ)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={roundedDownInput}
                  onChange={(e) => handleRoundedDownChange(e.target.value)}
                  onBlur={handleRoundedDownBlur}
                  className="w-full h-[42px] rounded-lg border border-gray-200 px-3 text-sm font-semibold tabular-nums text-gray-800 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white"
                />
              </div>
              <ResultCard
                label="ยอดจัดหลังดาวน์"
                value={result.financeAfterDown}
              />
              <ResultCard
                label="ดอกเบี้ยทำสัญญา"
                value={result.contractInterest}
              />
            </div>
            <div className="rounded-lg border border-primary-200 bg-primary-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-primary-700">
                  ค่างวดต่อเดือน
                </p>
                <p className="text-xs text-primary-600/80 mt-0.5">
                  (ยอดจัดหลังดาวน์ + ดอกเบี้ยทำสัญญา) ÷ จำนวนงวด (ไม่ปัดเศษ)
                </p>
              </div>
              <p className="text-2xl font-bold tabular-nums text-primary-800">
                {formatAmountRaw(result.installmentAmount)}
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

function ResultCard({
  label,
  value,
}: {
  label: string;
  value: number | null;
}) {
  return (
    <div className="rounded-lg border border-gray-100 bg-white p-3">
      <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
      <p className="text-lg font-semibold tabular-nums text-gray-800">
        {formatAmountRaw(value)}
      </p>
    </div>
  );
}

function formatAmountRaw(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "-";
  return value.toLocaleString("th-TH", {
    maximumFractionDigits: 10,
  });
}

export default InstallmentCalculatorModal;
