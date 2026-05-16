import { useState, useCallback } from 'react';
import { TbCalculator, TbPrinter, TbX, TbFileInvoice, TbFolder } from 'react-icons/tb';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
type InterestMode    = 'per_month' | 'per_year';
type PriceCalcMode   = 'include_vat' | 'exclude_vat';
type RoundingMode    = 'none' | 'round_1' | 'round_5' | 'round_10';

interface FormState {
  // ราคาขาย
  sale_price_incl_vat:   number;
  sale_price_excl_vat:   number;
  customer_balance_excl: number;
  installment_months:    number;  // ผ่อนจำนวน (เดือน)
  installment_count:     number;  // ผ่อนจำนวน (งวด)
  interest_rate_monthly: number;
  interest_mode:         InterestMode;
  price_calc_mode:       PriceCalcMode;
  rounding_mode:         RoundingMode;
  vat_rate:              number;

  // รหัสรถ
  vehicle_code:   string;
  model_code:     string;
  model_name:     string;
  color:          string;
  size:           string;
}

interface CalcResult {
  down_incl_vat:           number;
  down_excl_vat:           number;
  customer_balance_incl:   number;
  interest_rate_yearly:    number;
  interest_rate_monthly:   number;
  sale_price_installment_excl: number;
  installment_excl_vat:    number;
  installment_incl_vat:    number;
  installment_rounding:    number;
  // summary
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
    case 'round_1':  return Math.round(value);
    case 'round_5':  return Math.round(value / 5) * 5;
    case 'round_10': return Math.round(value / 10) * 10;
    default:         return value;
  }
}

function calculate(f: FormState): CalcResult {
  const vatRate = f.vat_rate / 100;

  // ราคาขายก่อน VAT
  const salePriceExcl = f.price_calc_mode === 'include_vat'
    ? f.sale_price_incl_vat / (1 + vatRate)
    : f.sale_price_excl_vat;

  // เงินดาวน์
  const downExcl    = salePriceExcl - f.customer_balance_excl;
  const downInclVat = downExcl * (1 + vatRate);

  // ยอดลูกหนี้รวม VAT
  const customerBalanceIncl = f.customer_balance_excl * (1 + vatRate);

  // อัตราดอกเบี้ย
  const interestMonthly = f.interest_mode === 'per_year'
    ? f.interest_rate_monthly / 12
    : f.interest_rate_monthly;
  const interestYearly = interestMonthly * 12;

  // ราคาขายผ่อนก่อน Vat (flat interest)
  const totalInterest = f.customer_balance_excl * (interestMonthly / 100) * f.installment_count;
  const salePriceInstallmentExcl = f.customer_balance_excl + totalInterest;

  // ผ่อนงวดละก่อน/รวม VAT
  const installmentExcl = salePriceInstallmentExcl / f.installment_count;
  const installmentIncl = installmentExcl * (1 + vatRate);
  const installmentRounding = applyRounding(installmentIncl, f.rounding_mode);

  // สรุป
  const principalExcl = f.customer_balance_excl;
  const tax           = f.customer_balance_excl * vatRate;
  const contractTotal = salePriceInstallmentExcl * (1 + vatRate);

  return {
    down_incl_vat:               downInclVat,
    down_excl_vat:               downExcl,
    customer_balance_incl:       customerBalanceIncl,
    interest_rate_yearly:        interestYearly,
    interest_rate_monthly:       interestMonthly,
    sale_price_installment_excl: salePriceInstallmentExcl,
    installment_excl_vat:        installmentExcl,
    installment_incl_vat:        installmentIncl,
    installment_rounding:        installmentRounding,
    principal_excl_vat:          principalExcl,
    tax,
    contract_total:              contractTotal,
  };
}

// ─────────────────────────────────────────────
// Style tokens (คงรูปแบบเดิมของโปรเจกต์)
// ─────────────────────────────────────────────
const inputCls =
  'w-full px-3 py-2 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[14px] font-medium text-right tabular-nums';
const readOnlyCls =
  'w-full px-3 py-2 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[14px] font-medium text-right tabular-nums cursor-default select-none';
const labelCls = 'text-[13px] font-semibold text-gray-600 whitespace-nowrap';

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────
function NumInput({
  value, onChange, readOnly = false, placeholder = '0.00',
}: {
  value: number; onChange?: (v: number) => void; readOnly?: boolean; placeholder?: string;
}) {
  const [raw, setRaw]         = useState('');
  const [editing, setEditing] = useState(false);

  if (readOnly) return <input readOnly className={readOnlyCls} value={value === 0 ? '' : fmt(value)} />;

  return (
    <input
      className={inputCls}
      value={editing ? raw : (value === 0 ? '' : fmt(value))}
      placeholder={placeholder}
      onFocus={() => { setEditing(true); setRaw(value === 0 ? '' : String(value)); }}
      onChange={e => setRaw(e.target.value)}
      onBlur={() => {
        setEditing(false);
        onChange?.(parseFloat(raw.replace(/,/g, '')) || 0);
      }}
    />
  );
}

function Row({ label, unit, children }: { label: string; unit?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`${labelCls} w-48 shrink-0`}>{label}</span>
      <div className="flex-1">{children}</div>
      {unit && <span className="text-[12px] text-gray-400 shrink-0 w-6">{unit}</span>}
    </div>
  );
}

function ResultRow({ label, value, unit = 'บาท', highlight = false }: {
  label: string; value: number; unit?: string; highlight?: boolean;
}) {
  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${highlight ? 'bg-accent-50 border border-accent-100' : 'bg-gray-50'}`}>
      <span className={`text-[13px] ${highlight ? 'font-bold text-accent-700' : 'font-medium text-gray-600'} flex-1`}>{label}</span>
      <span className={`text-[14px] tabular-nums font-bold ${highlight ? 'text-accent-600' : 'text-gray-800'}`}>{fmt(value)}</span>
      <span className="text-[12px] text-gray-400 w-6">{unit}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
const SalePriceCalculator = () => {
  const [form, setForm] = useState<FormState>({
    sale_price_incl_vat:   0,
    sale_price_excl_vat:   0,
    customer_balance_excl: 0,
    installment_months:    1,
    installment_count:     1,
    interest_rate_monthly: 0,
    interest_mode:         'per_year',
    price_calc_mode:       'include_vat',
    rounding_mode:         'none',
    vat_rate:              7,
    vehicle_code:          '',
    model_code:            '',
    model_name:            '',
    color:                 '',
    size:                  '',
  });

  const [result, setResult] = useState<CalcResult | null>(null);

  const setF = useCallback(<K extends keyof FormState>(k: K) => (v: FormState[K]) =>
    setForm(prev => ({ ...prev, [k]: v })), []);

  const handleCalc = () => setResult(calculate(form));
  const handleClear = () => {
    setForm(prev => ({
      ...prev,
      sale_price_incl_vat: 0, sale_price_excl_vat: 0,
      customer_balance_excl: 0, installment_months: 1,
      installment_count: 1, interest_rate_monthly: 0,
    }));
    setResult(null);
  };

  const r = result;

  return (
    <div className="space-y-5">

      {/* ── Header ── */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
            <TbCalculator size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-800">คำนวณราคาขาย</h2>
            <p className="mt-0.5 text-sm font-medium text-gray-500">กรอกข้อมูล แล้วกด <strong>คำนวณ</strong> เพื่อดูผลลัพธ์</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* ── ซ้าย: ราคาขาย / ผ่อน ── */}
        <div className="space-y-5">

          {/* ราคาขาย */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4">ราคาขาย</p>

            <Row label="ราคาขายสดรวม VAT" unit="บาท">
              <NumInput value={form.sale_price_incl_vat} onChange={v => setF('sale_price_incl_vat')(v)} />
            </Row>
            <Row label="ราคาขายสดก่อน VAT" unit="บาท">
              <NumInput value={form.sale_price_excl_vat} onChange={v => setF('sale_price_excl_vat')(v)} />
            </Row>
            <Row label="ยอดตั้งลูกหนี้ก่อน VAT" unit="บาท">
              <NumInput value={form.customer_balance_excl} onChange={v => setF('customer_balance_excl')(v)} />
            </Row>
          </section>

          {/* เงินดาวน์ (ผลลัพธ์) */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-2">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4">เงินดาวน์</p>
            <ResultRow label="เงินดาวน์รวม VAT"  value={r?.down_incl_vat ?? 0} />
            <ResultRow label="เงินดาวน์ก่อน VAT" value={r?.down_excl_vat ?? 0} />
            <ResultRow label="ยอดตั้งลูกหนี้รวม VAT" value={r?.customer_balance_incl ?? 0} />
          </section>

          {/* ผ่อน */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4">การผ่อนชำระ</p>

            <Row label="ผ่อนจำนวน" unit="เดือน">
              <NumInput value={form.installment_months} onChange={v => setF('installment_months')(Math.max(1, v))} />
            </Row>
            <Row label="ผ่อนจำนวน" unit="งวด">
              <NumInput value={form.installment_count} onChange={v => setF('installment_count')(Math.max(1, v))} />
            </Row>

            <div className="border-t border-gray-100 pt-3">
              <Row label="อัตราดอกเบี้ยร้อยละ">
                <NumInput value={form.interest_rate_monthly} onChange={v => setF('interest_rate_monthly')(v)} placeholder="0" />
              </Row>
              {/* Toggle: ต่อเดือน / ต่อปี */}
              <div className="mt-2 flex items-center gap-6 pl-[12.5rem]">
                {(['per_month','per_year'] as InterestMode[]).map(mode => (
                  <label key={mode} className="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="interest_mode" checked={form.interest_mode === mode}
                      onChange={() => setF('interest_mode')(mode)}
                      className="accent-accent-500 w-3.5 h-3.5"
                    />
                    <span className="text-[13px] text-gray-600">{mode === 'per_month' ? 'ต่อเดือน' : 'ต่อปี'}</span>
                  </label>
                ))}
              </div>
            </div>

            <Row label="อัตราดอกเบี้ยร้อยละ" unit="ต่อปี">
              <NumInput value={r?.interest_rate_yearly ?? 0} readOnly />
            </Row>
            <Row label="ดอกเบี้ยรวม" unit="บาท">
              <NumInput
                value={r ? r.sale_price_installment_excl - form.customer_balance_excl : 0}
                readOnly
              />
            </Row>
          </section>
        </div>

        {/* ── ขวา: ผ่อนงวดละ / อัตรา VAT / ตัวเลือก / ข้อมูลรถ ── */}
        <div className="space-y-5">

          {/* ผ่อนงวดละ */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4">ผ่อนงวดละ</p>

            <Row label="ราคาขายผ่อนก่อน Vat" unit="บาท">
              <NumInput value={r?.sale_price_installment_excl ?? 0} readOnly />
            </Row>
            <Row label="ผ่อนงวดละก่อน Vat" unit="บาท">
              <NumInput value={r?.installment_excl_vat ?? 0} readOnly />
            </Row>
            <Row label="ผ่อนงวดละรวม Vat" unit="บาท">
              <NumInput value={r?.installment_incl_vat ?? 0} readOnly />
            </Row>
            <Row label="ผ่อนงวดละรวม Vat" unit="บาท">
              <NumInput value={r?.installment_rounding ?? 0} readOnly />
            </Row>

            <div className="border-t border-gray-100 pt-3">
              <Row label="อัตรา Vat" unit="%">
                <NumInput value={form.vat_rate} onChange={v => setF('vat_rate')(v)} />
              </Row>
            </div>
          </section>

          {/* สรุปก่อนบันทึก */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-2">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4">สรุป</p>
            <ResultRow label="เงินต้นก่อน Vat"  value={r?.principal_excl_vat ?? 0} />
            <ResultRow label="ภาษี"              value={r?.tax ?? 0} />
            <ResultRow label="ตอกผลก่อน Vat"    value={r ? r.sale_price_installment_excl - form.customer_balance_excl : 0} />
            <ResultRow label="รวมทั้งสัญญา"      value={r?.contract_total ?? 0} highlight />
          </section>

          {/* ตัวเลือก */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4">ตัวเลือก</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* อัตราดอกเบี้ย */}
              <div>
                <p className="text-[12px] font-semibold text-gray-500 mb-2">อัตราดอกเบี้ย</p>
                {(['per_month','per_year'] as InterestMode[]).map(mode => (
                  <label key={mode} className="flex items-center gap-2 cursor-pointer mb-1.5">
                    <input type="radio" name="interest_mode2" checked={form.interest_mode === mode}
                      onChange={() => setF('interest_mode')(mode)} className="accent-accent-500 w-3.5 h-3.5" />
                    <span className="text-[13px] text-gray-600">{mode === 'per_month' ? 'ต่อเดือน' : 'ต่อปี'}</span>
                  </label>
                ))}
              </div>

              {/* คำนวณราคา */}
              <div>
                <p className="text-[12px] font-semibold text-gray-500 mb-2">คำนวณราคา</p>
                {(['include_vat','exclude_vat'] as PriceCalcMode[]).map(mode => (
                  <label key={mode} className="flex items-center gap-2 cursor-pointer mb-1.5">
                    <input type="radio" name="price_calc" checked={form.price_calc_mode === mode}
                      onChange={() => setF('price_calc_mode')(mode)} className="accent-accent-500 w-3.5 h-3.5" />
                    <span className="text-[13px] text-gray-600">{mode === 'include_vat' ? 'รวม Vat' : 'แยก Vat'}</span>
                  </label>
                ))}
              </div>

              {/* ปัดทศนิยม */}
              <div>
                <p className="text-[12px] font-semibold text-gray-500 mb-2">ปัดทศนิยม</p>
                {([
                  { v: 'none',     label: 'ไม่ปัด' },
                  { v: 'round_1',  label: 'ปัด 1 บาท' },
                  { v: 'round_5',  label: 'ปัด 5 บาท' },
                  { v: 'round_10', label: 'ปัด 10 บาท' },
                ] as { v: RoundingMode; label: string }[]).map(({ v, label }) => (
                  <label key={v} className="flex items-center gap-2 cursor-pointer mb-1.5">
                    <input type="radio" name="rounding" checked={form.rounding_mode === v}
                      onChange={() => setF('rounding_mode')(v)} className="accent-accent-500 w-3.5 h-3.5" />
                    <span className="text-[13px] text-gray-600">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* ข้อมูลรถ */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4">ข้อมูลรถ</p>

            {[
              { label: 'รหัสยี่ห้อ', key: 'vehicle_code' as keyof FormState, icon: true },
              { label: 'รหัสรุ่น',   key: 'model_code'   as keyof FormState },
              { label: 'แบบ',        key: 'model_name'   as keyof FormState },
              { label: 'สี',         key: 'color'        as keyof FormState },
              { label: 'ขนาด',       key: 'size'         as keyof FormState },
            ].map(({ label, key, icon }) => (
              <Row key={key} label={label}>
                <div className="relative">
                  <input
                    className={`${inputCls} text-left${icon ? ' pr-10' : ''}`}
                    value={form[key] as string}
                    onChange={e => setF(key)(e.target.value as any)}
                    placeholder={label}
                  />
                  {icon && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer hover:text-accent-500 transition-colors">
                      <TbFolder size={16} />
                    </span>
                  )}
                </div>
              </Row>
            ))}
          </section>
        </div>
      </div>

      {/* ── Action Bar ── */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <button className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 flex items-center gap-2 hover:bg-gray-50 transition-all active:scale-95">
            <TbPrinter size={16} /> พิมพ์
          </button>
          <button className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 flex items-center gap-2 hover:bg-gray-50 transition-all active:scale-95">
            <TbFileInvoice size={16} /> พิมพ์ใบประเมินราคา
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleClear}
            className="px-5 py-2.5 border border-rose-200 rounded-xl text-sm font-bold text-rose-500 flex items-center gap-2 hover:bg-rose-50 transition-all active:scale-95"
          >
            <TbX size={16} /> Cancel
          </button>
          <button
            onClick={handleCalc}
            className="px-8 py-2.5 bg-gradient-to-br from-accent-500 to-accent-600 text-white text-sm font-bold rounded-xl flex items-center gap-2 shadow-md shadow-accent-200 hover:-translate-y-0.5 active:scale-95 transition-all"
          >
            <TbCalculator size={16} /> คำนวณ
          </button>
        </div>
      </section>

    </div>
  );
};

export default SalePriceCalculator;