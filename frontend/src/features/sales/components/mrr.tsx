import { useState, useCallback } from 'react';
import { FaChevronDown, FaFloppyDisk } from 'react-icons/fa6';
import { TbReportMoney, TbSearch, TbArrowLeft } from 'react-icons/tb';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
interface MrrFilter {
  branch_code: string;
  branch_name: string;
  month: string;
  year: string;
  contract_no: string;
  chassis_no: string;
}

interface MrrData {
  // ต้นทุน
  cost_vehicle: number;
  cost_vehicle_operation: number;
  cost_discount: number;
  cost_sales_commission: number;
  cost_accessories: number;
  cost_debt_collection: number;
  cost_registration: number;
  cost_other_operation: number;
  cost_repair: number;
  cost_external_person: number;
  other_expenses: number;
  // รายได้
  income_vehicle_sale: number;
  income_periodic_interest: number;
  income_interest_adjustment: number;
  income_debt_collection: number;
  income_registration: number;
  income_insurance_commission: number;
  income_prb_commission: number;
  income_parent_company_promotion: number;
  other_income: number;
}

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────
const CONTRACT_OPTIONS = ['CNT-2026-0001', 'CNT-2026-0002', 'CNT-2026-0003', 'CNT-2025-9981'];
const CHASSIS_OPTIONS  = ['MRHGB2120NY000001', 'MRHGB2120NY000002', 'MRHGB2120NY000003'];
const MONTHS = ['01','02','03','04','05','06','07','08','09','10','11','12'];
const MONTH_NAMES: Record<string,string> = {
  '01':'ม.ค.','02':'ก.พ.','03':'มี.ค.','04':'เม.ย.','05':'พ.ค.','06':'มิ.ย.',
  '07':'ก.ค.','08':'ส.ค.','09':'ก.ย.','10':'ต.ค.','11':'พ.ย.','12':'ธ.ค.',
};

const now = new Date();
const DEFAULT_MONTH = String(now.getMonth() + 1).padStart(2, '0');
const DEFAULT_YEAR  = String(now.getFullYear());

// Mock DB — replace with API fetch
const MOCK_DB: MrrData = {
    cost_vehicle: 500000, cost_vehicle_operation: 15000, cost_discount: 5000, cost_sales_commission: 10000,
    cost_accessories: 20000, cost_debt_collection: 3000, cost_registration: 7000, cost_other_operation: 4000,
    cost_repair: 8000, cost_external_person: 2000, other_expenses: 5000,
    income_vehicle_sale: 550000, income_periodic_interest: 20000, income_interest_adjustment: 3000,
    income_debt_collection: 4000, income_registration: 9000, income_insurance_commission: 6000,
    income_prb_commission: 4000, income_parent_company_promotion: 5000, other_income: 2000,
};

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
const calcTotalCost = (d: MrrData) =>
  d.cost_vehicle + d.cost_vehicle_operation + d.cost_discount +
  d.cost_sales_commission + d.cost_accessories + d.cost_debt_collection +
  d.cost_registration + d.cost_other_operation + d.cost_repair +
  d.cost_external_person + d.other_expenses;

const calcTotalIncome = (d: MrrData) =>
  d.income_vehicle_sale + d.income_periodic_interest + d.income_interest_adjustment +
  d.income_debt_collection + d.income_registration + d.income_insurance_commission +
  d.income_prb_commission + d.income_parent_company_promotion + d.other_income;

const fmt = (n: number) =>
  n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ─────────────────────────────────────────────
// Shared style tokens
// ─────────────────────────────────────────────
const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
const readOnlyCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';
const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

// ─────────────────────────────────────────────
// LookupField
// ─────────────────────────────────────────────
function LookupField({
  value, placeholder, options, onSelect,
}: {
  value: string; placeholder: string; options: string[]; onSelect: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ]       = useState('');
  const filtered = options.filter(o => o.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="relative">
      <div
        onClick={() => { setOpen(v => !v); setQ(''); }}
        className={`${inputCls} flex items-center justify-between cursor-pointer`}
      >
        <span className={value ? 'text-gray-800' : 'text-gray-400'}>{value || placeholder}</span>
        <FaChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </div>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-1 left-0 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
            <div className="p-2 border-b border-gray-100">
              <input
                autoFocus
                className="w-full h-8 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-accent-400"
                placeholder="ค้นหา..."
                value={q}
                onChange={e => setQ(e.target.value)}
              />
            </div>
            <div className="max-h-48 overflow-y-auto">
              {filtered.length === 0
                ? <p className="px-4 py-3 text-sm text-gray-400 text-center">ไม่พบข้อมูล</p>
                : filtered.map(o => (
                  <div
                    key={o}
                    className="px-4 py-2.5 text-sm text-gray-700 hover:bg-accent-50 hover:text-accent-700 cursor-pointer transition-colors"
                    onClick={() => { onSelect(o); setOpen(false); }}
                  >
                    {o}
                  </div>
                ))
              }
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// NumField — editable number input
// ─────────────────────────────────────────────
function NumField({
  value, onChange, readOnly = false,
}: {
  value: number; onChange?: (v: number) => void; readOnly?: boolean;
}) {
  const [raw, setRaw]         = useState('');
  const [editing, setEditing] = useState(false);

  if (readOnly) {
    return (
      <input
        readOnly
        className={readOnlyCls + ' text-right tabular-nums'}
        value={value === 0 ? '' : fmt(value)}
      />
    );
  }

  return (
    <input
      className={inputCls + ' text-right tabular-nums'}
      value={editing ? raw : (value === 0 ? '' : fmt(value))}
      onFocus={() => { setEditing(true); setRaw(value === 0 ? '' : String(value)); }}
      onChange={e => setRaw(e.target.value)}
      onBlur={() => {
        setEditing(false);
        onChange?.(parseFloat(raw.replace(/,/g, '')) || 0);
      }}
      placeholder="0.00"
    />
  );
}

// ─────────────────────────────────────────────
// MrrPage
// ─────────────────────────────────────────────
const MrrPage = () => {
  const [view, setView]       = useState<'filter' | 'form'>('filter');
  const [loading, setLoading] = useState(false);
  const [filter, setFilter]   = useState<MrrFilter>({
    branch_code: '', branch_name: '',
    month: DEFAULT_MONTH, year: DEFAULT_YEAR,
    contract_no: '', chassis_no: '',
  });
  const [data, setData] = useState<MrrData>({ ...MOCK_DB });

  const setF = (k: keyof MrrFilter) => (v: string) =>
    setFilter(prev => ({ ...prev, [k]: v }));

  const setD = useCallback((k: keyof MrrData) => (v: number) =>
    setData(prev => ({ ...prev, [k]: v })), []);

  const handleSearch = () => {
    setLoading(true);
    setTimeout(() => {
      setData({ ...MOCK_DB }); // replace with API call
      setLoading(false);
      setView('form');
    }, 500);
  };

  const handleSave = () => {
    // replace with API PUT/POST
    alert('บันทึกเรียบร้อย');
  };

  const totalCost   = calcTotalCost(data);
  const totalIncome = calcTotalIncome(data);
  const netPL       = totalIncome - totalCost;
  const isProfit    = netPL >= 0;

  // ══════════════════════════════════════════
  // FILTER VIEW
  // ══════════════════════════════════════════
  if (view === 'filter') {
    return (
      <div className="space-y-6">
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                <TbReportMoney size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-800">สรุปรายได้ประจำเดือนรายสัญญา</h2>
                <p className="mt-1 text-sm font-medium text-gray-500">
                  Monthly Revenue Report (MRR) — กรอกเงื่อนไขแล้วกด <strong>ตกลง</strong> เพื่อดูรายงาน
                </p>
              </div>
            </div>

            <div className="bg-gray-50/60 border border-gray-200 rounded-2xl p-6">
              <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-5">เงื่อนไขการค้นหา</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                <Field label="รหัสสาขา *">
                  <LookupField
                    value={filter.branch_code}
                    placeholder="เลือกหรือค้นหาสาขา"
                    options={['BKK001', 'BKK002', 'CNX001', 'HKT001']}
                    onSelect={setF('branch_code')}
                  />
                </Field>

                <Field label="ประจำเดือน">
                  <select
                    className={inputCls}
                    value={filter.month}
                    onChange={e => setF('month')(e.target.value)}
                  >
                    {MONTHS.map(m => (
                      <option key={m} value={m}>{MONTH_NAMES[m]}</option>
                    ))}
                  </select>
                </Field>

                <Field label="ประจำปี">
                  <input
                    className={inputCls}
                    value={filter.year}
                    onChange={e => setF('year')(e.target.value)}
                    placeholder="ปี พ.ศ."
                    maxLength={4}
                  />
                </Field>

                <Field label="เลขที่สัญญา">
                  <LookupField
                    value={filter.contract_no}
                    placeholder="เลือกหรือค้นหาสัญญา"
                    options={CONTRACT_OPTIONS}
                    onSelect={setF('contract_no')}
                  />
                </Field>

                <Field label="เลขตัวถัง">
                  <LookupField
                    value={filter.chassis_no}
                    placeholder="เลือกหรือค้นหาตัวถัง"
                    options={CHASSIS_OPTIONS}
                    onSelect={setF('chassis_no')}
                  />
                </Field>
              </div>

            <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-200">
  <button
    onClick={() => setView('form')}
    className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95"
  >
    พิมพ์การ์ด
  </button>
  <div className="flex items-center gap-3">
    <button
      onClick={handleSearch}
      disabled={loading}
      className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all active:scale-95"
    >
      {loading
        ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        : <TbSearch size={16} />
      }
      ตกลง
    </button>
    <button
      type="button"
      onClick={() => setFilter({
        branch_code: '', branch_name: '',
        month: DEFAULT_MONTH, year: DEFAULT_YEAR,
        contract_no: '', chassis_no: '',
      })}
      className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95"
    >
      <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500">?</div>
      สอบถาม
    </button>
  </div>
</div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ══════════════════════════════════════════
  // FORM VIEW
  // ══════════════════════════════════════════

  // ── ข้อมูลแถวต้นทุน ──
  type RowDef = { label: string; field: keyof MrrData; readOnly?: boolean } | null;

  const costRows: RowDef[] = [
    { label: 'ต้นทุนซื้อรถ',                      field: 'cost_vehicle' },
    { label: 'ดอกเบี้ยจอดรถ',                      field: 'cost_discount',   readOnly: true },
    { label: 'ต้นทุนของแถม',                       field: 'cost_accessories' },
    { label: 'ต้นทุนการจดทะเบียน',                 field: 'cost_registration' },
    { label: 'ต้นทุนค่าซ่อม',                      field: 'cost_repair',   readOnly: true },
    { label: 'ค่าใช้จ่ายอื่นๆ',                    field: 'other_expenses', readOnly: true },
    { label: 'ต้นทุนค่าดำเนินการในการซื้อรถ',      field: 'cost_vehicle_operation' }, 
    { label: 'ค่าคอมพนักงานขาย',                   field: 'cost_sales_commission' , readOnly: true },
    { label: 'ต้นทุนการติดตามหนี้',                field: 'cost_debt_collection' },
    { label: 'ต้นทุนค่าดำเนินการอื่นๆ',            field: 'cost_other_operation' },
    { label: 'ค่าคอมบุคคลภายนอก',                  field: 'cost_external_person' , readOnly: true},
    { label: 'ค่าใช้จ่ายอื่นๆ',                    field: 'other_expenses' },
  ];

  const incomeRows: RowDef[] = [
    { label: 'รายได้จากการขายรถ',                  field: 'income_vehicle_sale' , readOnly: true},
    { label: 'รายได้จากดอกเบี้ยค่างวด',            field: 'income_periodic_interest', readOnly: true },
    { label: 'รายได้จากเบี้ยปรับ',                 field: 'income_interest_adjustment' },
    { label: 'รายได้ค่าติดตามหนี้',                field: 'income_debt_collection', readOnly: true },
    { label: 'รายได้ค่าทะเบียน',                   field: 'income_registration'},
    { label: 'รายได้ค่าคอมประกันภัย',              field: 'income_insurance_commission'},
    { label: 'รายได้ค่าคอม พรบ.',                  field: 'income_prb_commission' },
    { label: 'รายได้ค่าส่งเสริมการขายจากบริษัทแม่', field: 'income_parent_company_promotion' },
    { label: 'รายได้อื่นๆ',                        field: 'other_income'},
  ];

  // Pad shorter side with nulls so rows align
  const maxRows = Math.max(costRows.length, incomeRows.length);
  while (costRows.length < maxRows)   costRows.push(null);
  while (incomeRows.length < maxRows) incomeRows.push(null);

  return (
    <div className="space-y-6">

      {/* Header */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbReportMoney size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">สรุปรายได้ประจำเดือนรายสัญญา</h2>
              <p className="mt-0.5 text-sm font-medium text-gray-500">
                สาขา: <strong>{filter.branch_code || '—'}</strong>
                &nbsp;|&nbsp; เดือน: <strong>{MONTH_NAMES[filter.month]}/{filter.year}</strong>
                {filter.contract_no && <>&nbsp;|&nbsp; สัญญา: <strong>{filter.contract_no}</strong></>}
                {filter.chassis_no  && <>&nbsp;|&nbsp; ตัวถัง: <strong>{filter.chassis_no}</strong></>}
              </p>
            </div>
          </div>
        <div className="flex items-center justify-end gap-3">
  <button
    onClick={() => setView('filter')}
    className="px-5 py-2.5 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-600 flex items-center gap-2 transition-all active:scale-95"
  >
    <TbArrowLeft size={16} /> ย้อนกลับ
  </button>

  <button
    onClick={handleSave}
    className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-200/50 flex items-center gap-2"
  >
    <FaFloppyDisk size={14} /> บันทึก
  </button>
</div>
        </div>
      </section>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">ต้นทุนรวม</p>
          <p className="text-3xl font-black text-rose-600 mt-2 relative z-10 tabular-nums">{fmt(totalCost)}</p>
          <p className="text-xs text-gray-400 mt-1">บาท</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">รายได้รวม</p>
          <p className="text-3xl font-black text-emerald-600 mt-2 relative z-10 tabular-nums">{fmt(totalIncome)}</p>
          <p className="text-xs text-gray-400 mt-1">บาท</p>
        </div>
        <div className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center relative overflow-hidden ${isProfit ? 'border-emerald-200' : 'border-rose-200'}`}>
          <div className={`absolute top-0 right-0 w-28 h-28 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2 ${isProfit ? 'bg-emerald-100' : 'bg-rose-100'}`} />
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">
            {isProfit ? 'กำไรสุทธิ' : 'ขาดทุนสุทธิ'}
          </p>
          <p className={`text-3xl font-black mt-2 relative z-10 tabular-nums ${isProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isProfit ? '+' : ''}{fmt(netPL)}
          </p>
          <p className="text-xs text-gray-400 mt-1">บาท</p>
        </div>
      </section>

      {/* ── Main Table: ต้นทุน | รายได้ side-by-side ── */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-2 divide-x divide-gray-100">

          {/* ── ต้นทุน ── */}
          <div>
            <div className="px-5 py-3 bg-rose-50 border-b border-rose-100">
              <p className="text-[11px] font-semibold text-rose-500 uppercase tracking-widest">รายการต้นทุน</p>
              <p className="text-xs text-rose-400 mt-0.5">ต้นทุนซื้อรถ, ค่าดำเนินการ และค่าใช้จ่ายต่างๆ</p>
            </div>
            <div className="divide-y divide-gray-50">
              {costRows.map((row, i) =>
                row ? (
                  <div key={row.field} className="grid grid-cols-2 items-center px-5 py-2.5 gap-3 hover:bg-gray-50/50 transition-colors">
                    <span className="text-sm text-gray-600 leading-tight">{row.label}</span>
                    <NumField
                      value={data[row.field]}
                      onChange={row.readOnly ? undefined : setD(row.field)}
                      readOnly={row.readOnly}
                    />
                  </div>
                ) : (
                  <div key={`empty-cost-${i}`} className="py-2.5 px-5 h-[52px]" />
                )
              )}
              {/* รวมต้นทุน */}
              <div className="grid grid-cols-2 items-center px-5 py-3 gap-3 bg-rose-50/60 border-t border-rose-100">
                <span className="text-sm font-bold text-gray-700">รวม (ต้นทุน)</span>
                <NumField value={totalCost} readOnly />
              </div>
            </div>
          </div>

          {/* ── รายได้ ── */}
          <div>
            <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-100">
              <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-widest">รายการรายได้</p>
              <p className="text-xs text-emerald-500 mt-0.5">รายได้จากการขาย, ดอกเบี้ย และค่าคอมมิชชัน</p>
            </div>
            <div className="divide-y divide-gray-50">
              {incomeRows.map((row, i) =>
                row ? (
                  <div key={row.field} className="grid grid-cols-2 items-center px-5 py-2.5 gap-3 hover:bg-gray-50/50 transition-colors">
                    <span className="text-sm text-gray-600 leading-tight">{row.label}</span>
                    <NumField
                      value={data[row.field]}
                      onChange={row.readOnly ? undefined : setD(row.field)}
                      readOnly={row.readOnly}
                    />
                  </div>
                ) : (
                  <div key={`empty-income-${i}`} className="py-2.5 px-5 h-[52px]" />
                )
              )}
              {/* รวมรายได้ */}
              <div className="grid grid-cols-2 items-center px-5 py-3 gap-3 bg-emerald-50/60 border-t border-emerald-100">
                <span className="text-sm font-bold text-gray-700">รวม (รายได้)</span>
                <NumField value={totalIncome} readOnly />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Net Summary Bar */}
      <section className={`rounded-2xl border p-6 flex items-center justify-between gap-4 flex-wrap ${isProfit ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
        <div>
          <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">รวมทั้งสิ้น (กำไร / ขาดทุน)</p>
          <p className="text-sm text-gray-500 mt-1">
            รายได้รวม <span className="font-bold text-emerald-600">{fmt(totalIncome)}</span>
            {' '}— ต้นทุนรวม <span className="font-bold text-rose-600">{fmt(totalCost)}</span>
          </p>
        </div>
        <div className="text-right">
          <p className={`text-4xl font-black tabular-nums ${isProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isProfit ? '+' : ''}{fmt(netPL)}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">บาท</p>
        </div>
      </section>

    </div>
  );
};

export default MrrPage;