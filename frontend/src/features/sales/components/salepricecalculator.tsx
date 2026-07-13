import React, { useState, useCallback, useMemo } from 'react';
import { TbCalculator, TbPrinter, TbFileInvoice } from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { SectionTitle } from '@/components/data-display/Typography';
import Button from '@/components/forms/Button';
import { LookupField, LookupModal, SegmentedControl } from '@/components/forms';
import { SALES_TOOLS_CATALOG } from './salesToolsCatalog';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
type InterestMode = 'per_month' | 'per_year';
type PriceCalcMode = 'include_vat' | 'exclude_vat';
type RoundingMode = 'none' | 'round_1' | 'round_5' | 'round_10';

interface FormState {
  sale_price_incl_vat:   number;
  sale_price_excl_vat:   number;
  customer_balance_excl: number;
  installment_months:    number;
  installment_count:     number;
  interest_rate_monthly: number;
  interest_mode:         InterestMode;
  price_calc_mode:       PriceCalcMode;
  rounding_mode:         RoundingMode;
  vat_rate:              number;
  vehicle_code:          string;
  model_code:            string;
  model_name:            string;
  color:                 string;
  size:                  string;
}

interface CalcResult {
  down_incl_vat: number;
  down_excl_vat: number;
  customer_balance_incl: number;
  interest_rate_yearly: number;
  interest_rate_monthly: number;
  sale_price_installment_excl: number;
  installment_excl_vat:    number;
  installment_incl_vat:    number;
  installment_rounding:    number;
  principal_excl_vat:      number;
  tax:                     number;
  contract_total:          number;
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
const fmt = (n: number, dec = 2) =>
  n.toLocaleString('th-TH', { minimumFractionDigits: dec, maximumFractionDigits: dec });

function applyRounding(value: number, mode: RoundingMode): number {
  switch (mode) {
    case 'round_1': return Math.round(value);
    case 'round_5': return Math.round(value / 5) * 5;
    case 'round_10': return Math.round(value / 10) * 10;
    default: return value;
  }
}

function calculate(f: FormState): CalcResult {
  const vatRate = f.vat_rate / 100;

  const salePriceExcl = f.price_calc_mode === 'include_vat'
    ? f.sale_price_incl_vat / (1 + vatRate)
    : f.sale_price_excl_vat;

  const downExcl    = salePriceExcl - f.customer_balance_excl;
  const downInclVat = downExcl * (1 + vatRate);

  const customerBalanceIncl = f.customer_balance_excl * (1 + vatRate);

  const interestMonthly = f.interest_mode === 'per_year'
    ? f.interest_rate_monthly / 12
    : f.interest_rate_monthly;
  const interestYearly = interestMonthly * 12;

  const totalInterest = f.customer_balance_excl * (interestMonthly / 100) * f.installment_count;
  const salePriceInstallmentExcl = f.customer_balance_excl + totalInterest;

  const installmentExcl = salePriceInstallmentExcl / f.installment_count;
  const installmentIncl = installmentExcl * (1 + vatRate);
  const installmentRounding = applyRounding(installmentIncl, f.rounding_mode);

  const principalExcl = f.customer_balance_excl;
  const tax = f.customer_balance_excl * vatRate;
  const contractTotal = salePriceInstallmentExcl * (1 + vatRate);

  return {
    down_incl_vat: downInclVat,
    down_excl_vat: downExcl,
    customer_balance_incl: customerBalanceIncl,
    interest_rate_yearly: interestYearly,
    interest_rate_monthly: interestMonthly,
    sale_price_installment_excl: salePriceInstallmentExcl,
    installment_excl_vat: installmentExcl,
    installment_incl_vat: installmentIncl,
    installment_rounding: installmentRounding,
    principal_excl_vat: principalExcl,
    tax,
    contract_total: contractTotal,
  };
}

// ─────────────────────────────────────────────
// Components
// ─────────────────────────────────────────────
function NumInput({
  value, onChange, readOnly = false, placeholder = '0.00',
}: Readonly<{
  value: number; onChange?: (v: number) => void; readOnly?: boolean; placeholder?: string;
}>) {
  const [raw, setRaw]         = useState('');
  const [editing, setEditing] = useState(false);

  const cls = readOnly 
    ? 'w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2 text-sm font-semibold text-gray-500 text-right tabular-nums outline-none'
    : 'w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-800 text-right tabular-nums outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all';

  if (readOnly) return <input readOnly className={cls} value={value === 0 ? '' : fmt(value)} />;

  let displayValue = '';
  if (editing) {
    displayValue = raw;
  } else {
    displayValue = value === 0 ? '' : fmt(value);
  }

  return (
    <input
      className={cls}
      value={displayValue}
      placeholder={placeholder}
      onFocus={() => { setEditing(true); setRaw(value === 0 ? '' : String(value)); }}
      onChange={e => setRaw(e.target.value)}
      onBlur={() => {
        setEditing(false);
        onChange?.(Number.parseFloat(raw.replace(/,/g, '')) || 0);
      }}
    />
  );
}

function Field({ label, children, unit }: Readonly<{ label: string; children: React.ReactNode; unit?: string }>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-gray-500 uppercase px-0.5 tracking-wide">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0">
          {children}
        </div>
        {unit && <span className="text-xs font-semibold text-gray-400 shrink-0 w-8">{unit}</span>}
      </div>
    </div>
  );
}

function ResultCard({ label, value }: Readonly<{ label: string; value: number }>) {
  return (
    <div className="group p-4 flex flex-col justify-between rounded-xl border border-gray-100 bg-white transition-all duration-300 hover:bg-primary-500 hover:border-primary-500 hover:shadow-md cursor-default">
      <span className="text-xs font-bold uppercase tracking-wide mb-2 transition-colors text-gray-500 group-hover:text-primary-100">{label}</span>
      <div className="text-2xl font-black tabular-nums tracking-tight transition-colors text-gray-800 group-hover:text-white">
        {fmt(value)} <span className="text-sm font-medium transition-colors text-gray-400 group-hover:text-primary-200">บาท</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
const SalePriceCalculator = () => {
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const { data: brands = [] } = usePdProductBrand();
  const brandLookupData = useMemo(
    () => brands.map(b => ({ id: b.id, name: b.name })),
    [brands],
  );
  const [form, setForm] = useState<FormState>({
    sale_price_incl_vat:   0, sale_price_excl_vat:   0, customer_balance_excl: 0,
    installment_months:    1, installment_count:     1, interest_rate_monthly: 0,
    interest_mode:         'per_year', price_calc_mode: 'include_vat', rounding_mode: 'none',
    vat_rate:              7,
    vehicle_code: '', model_code: '', model_name: '', color: '', size: '',
  });

  const [result, setResult] = useState<CalcResult | null>(null);

  const setF = useCallback(<K extends keyof FormState>(k: K) => (v: FormState[K]) =>
    setForm(prev => ({ ...prev, [k]: v })), []);

  const handleCalc = () => setResult(calculate(form));
  const handleClear = () => {
    setForm(prev => ({
      ...prev,
      sale_price_incl_vat: 0, sale_price_excl_vat: 0, customer_balance_excl: 0,
      installment_months: 1, installment_count: 1, interest_rate_monthly: 0,
    }));
    setResult(null);
  };

  const r = result;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50/50">
      
      <StickyFormHeader
        title="คำนวณค่างวดและราคาขาย"
        icon={TbCalculator}
        onBack={() => globalThis.history.back()}
        toolsScope="sales-price-calculator"
        toolsFullCatalog={SALES_TOOLS_CATALOG}
        toolsCatalog={[
          {
            id: 'print-form',
            label: 'พิมพ์ Form',
            icon: TbPrinter,
            onClick: () => globalThis.print(),
          },
          {
            id: 'print-estimate',
            label: 'พิมพ์ใบประเมินราคา',
            icon: TbFileInvoice,
            onClick: () => globalThis.print(),
          },
        ]}
        extraActions={
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="md" onClick={handleClear}>
              ยกเลิก
            </Button>
            <Button type="button" variant="dark" size="md" onClick={handleCalc}>
              คำนวณ
            </Button>
          </div>
        }
      />

      <div className="flex-1 p-6 space-y-6">

        {/* ── 1. ข้อมูลรถ ── */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm shadow-primary-100/50">
          <SectionTitle className="mb-4 text-gray-800 border-b border-gray-100 pb-2">
            ข้อมูลรถ
          </SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="flex flex-col gap-1.5">
              <LookupField
                label="รหัสยี่ห้อ"
                value={form.vehicle_code}
                onClick={() => setIsVehicleModalOpen(true)}
                placeholder="รหัสยี่ห้อ"
              />
              <LookupModal
                open={isVehicleModalOpen}
                title="ค้นหารหัสยี่ห้อ"
                columns={[
                  { key: 'id', label: 'รหัสยี่ห้อ', width: '30%' },
                  { key: 'name', label: 'ชื่อยี่ห้อ', width: '70%' }
                ]}
                data={brandLookupData}
                onSelect={(row) => {
                  setF('vehicle_code')(row.id);
                  setIsVehicleModalOpen(false);
                }}
                onClose={() => setIsVehicleModalOpen(false)}
              />
            </div>
            <Field label="รหัสรุ่น">
              <input className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-normal text-gray-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-left"
                value={form.model_code} onChange={e => setF('model_code')(e.target.value)} />
            </Field>
            <Field label="แบบ">
              <input className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-normal text-gray-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-left"
                value={form.model_name} onChange={e => setF('model_name')(e.target.value)} />
            </Field>
            <Field label="สี">
              <input className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-normal text-gray-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-left"
                value={form.color} onChange={e => setF('color')(e.target.value)} />
            </Field>
            <Field label="ขนาด">
              <input className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-normal text-gray-800 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-left"
                value={form.size} onChange={e => setF('size')(e.target.value)} />
            </Field>
          </div>
        </div>

        {/* ── 2. ข้อมูลการคำนวณ ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* ข้อมูลราคา */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm shadow-primary-100/50">
            <SectionTitle className="mb-4 text-gray-800 border-b border-gray-100 pb-2">
              กำหนดราคา
            </SectionTitle>
            <div className="space-y-4 pr-6">
              <Field label="ราคาขายสดรวม VAT" unit="บาท">
                <NumInput value={form.sale_price_incl_vat} onChange={v => setF('sale_price_incl_vat')(v)} />
              </Field>
              <Field label="ราคาขายสดก่อน VAT" unit="บาท">
                <NumInput value={form.sale_price_excl_vat} onChange={v => setF('sale_price_excl_vat')(v)} />
              </Field>
              <Field label="ยอดตั้งลูกหนี้ก่อน VAT" unit="บาท">
                <NumInput value={form.customer_balance_excl} onChange={v => setF('customer_balance_excl')(v)} />
              </Field>
              <div className="pt-2 border-t border-gray-100">
                <Field label="อัตรา Vat" unit="%">
                  <NumInput value={form.vat_rate} onChange={v => setF('vat_rate')(v)} />
                </Field>
              </div>
            </div>
          </div>

          {/* ข้อมูลการผ่อน */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm shadow-primary-100/50">
            <SectionTitle className="mb-4 text-gray-800 border-b border-gray-100 pb-2">
              การผ่อนชำระ
            </SectionTitle>
            <div className="space-y-4 pr-6">
              <div className="grid grid-cols-2 gap-4">
                <Field label="ผ่อนจำนวน" unit="เดือน">
                  <NumInput value={form.installment_months} onChange={v => setF('installment_months')(Math.max(1, v))} />
                </Field>
                <Field label="ผ่อนจำนวน" unit="งวด">
                  <NumInput value={form.installment_count} onChange={v => setF('installment_count')(Math.max(1, v))} />
                </Field>
              </div>
              <Field label="อัตราดอกเบี้ยร้อยละ">
                <NumInput value={form.interest_rate_monthly} onChange={v => setF('interest_rate_monthly')(v)} placeholder="0" />
              </Field>
              
              <div className="mt-2">
                <SegmentedControl<InterestMode>
                  options={[
                    { label: 'ต่อเดือน', value: 'per_month' },
                    { label: 'ต่อปี', value: 'per_year' }
                  ]}
                  value={form.interest_mode}
                  onChange={setF('interest_mode')}
                />
              </div>

              <div className="pt-2">
                <Field label="อัตราดอกเบี้ยร้อยละ ต่อปี" unit="%">
                  <NumInput value={r?.interest_rate_yearly ?? 0} readOnly />
                </Field>
              </div>
            </div>
          </div>

          {/* ตัวเลือก */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm shadow-primary-100/50">
            <SectionTitle className="mb-4 text-gray-800 border-b border-gray-100 pb-2">
              รูปแบบการคำนวณ
            </SectionTitle>
            
            <div className="space-y-6 mt-2">
              <SegmentedControl<PriceCalcMode>
                label="คำนวณราคา"
                options={[
                  { label: 'รวม Vat', value: 'include_vat' },
                  { label: 'แยก Vat', value: 'exclude_vat' }
                ]}
                value={form.price_calc_mode}
                onChange={setF('price_calc_mode')}
              />

              <SegmentedControl<RoundingMode>
                label="ปัดทศนิยมค่างวด"
                options={[
                  { label: 'ไม่ปัด', value: 'none' },
                  { label: 'ปัด 1 บาท', value: 'round_1' },
                  { label: 'ปัด 5 บาท', value: 'round_5' },
                  { label: 'ปัด 10 บาท', value: 'round_10' }
                ]}
                value={form.rounding_mode}
                onChange={setF('rounding_mode')}
              />
            </div>

          </div>

        </div>

        {/* ── 3. ผลลัพธ์ ── */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm shadow-primary-100/50 overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-primary-500 to-primary-600 text-white flex justify-between items-center">
            <SectionTitle className="text-white">
              ผลการคำนวณ
            </SectionTitle>
            <div className="text-3xl font-black tabular-nums tracking-tight">
              <span className="text-primary-200 text-sm font-medium mr-2 uppercase">รวมทั้งสัญญา</span>
              {fmt(r?.contract_total ?? 0)} <span className="text-lg font-medium">บาท</span>
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 bg-white">
            
            <div className="space-y-4">
              <ResultCard label="เงินดาวน์รวม VAT" value={r?.down_incl_vat ?? 0} />
              <ResultCard label="เงินดาวน์ก่อน VAT" value={r?.down_excl_vat ?? 0} />
            </div>

            <div className="flex flex-col gap-4">
              <ResultCard label="ผ่อนงวดละรวม Vat (ปัดแล้ว)" value={r?.installment_rounding ?? 0} />
              <ResultCard label="ผ่อนงวดละรวม Vat (ก่อนปัด)" value={r?.installment_incl_vat ?? 0} />
            </div>

            <div className="space-y-4">
              <ResultCard label="ราคาขายผ่อนก่อน Vat" value={r?.sale_price_installment_excl ?? 0} />
              <ResultCard label="ผ่อนงวดละก่อน Vat" value={r?.installment_excl_vat ?? 0} />
            </div>

            <div className="space-y-4">
              <ResultCard label="ดอกผลก่อน Vat" value={r ? r.sale_price_installment_excl - form.customer_balance_excl : 0} />
              <ResultCard label="ยอดตั้งลูกหนี้รวม VAT" value={r?.customer_balance_incl ?? 0} />
            </div>

          </div>
          
          {/* Summary Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
             <div className="flex gap-8">
               <div className="flex flex-col">
                 <span className="text-xs font-bold text-gray-500 uppercase">เงินต้นก่อน Vat</span>
                 <span className="text-lg font-black text-gray-800 tabular-nums">{fmt(r?.principal_excl_vat ?? 0)}</span>
               </div>
               <div className="flex flex-col">
                 <span className="text-xs font-bold text-gray-500 uppercase">ภาษี</span>
                 <span className="text-lg font-black text-gray-800 tabular-nums">{fmt(r?.tax ?? 0)}</span>
               </div>
             </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default SalePriceCalculator;
