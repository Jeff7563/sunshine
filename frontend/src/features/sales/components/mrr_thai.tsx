import { useState, useCallback } from 'react';
import { FaChevronDown, FaFloppyDisk } from 'react-icons/fa6';
import { TbReportMoney, TbSearch, TbArrowLeft } from 'react-icons/tb';

/**
 * ============================================================
 * หมวด 1: ประเภทข้อมูลและอินเตอร์เฟส
 * ============================================================
 * นิยามโครงสร้างข้อมูลที่ใช้ทั่วทั้งโมดูล MRR
 */

/** พารามิเตอร์ตัวกรองสำหรับค้นหาระเบียน MRR */
interface MrrFilter {
  branch_code: string;
  branch_name: string;
  month: string;
  year: string;
  contract_no: string;
  chassis_no: string;
}

/** โครงสร้างข้อมูล MRR ที่สมบูรณ์พร้อมรายการต้นทุนและรายได้ทั้งหมด */
interface MrrData {
  // === ค่าใช้จ่าย/ต้นทุน ===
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
  // === รายได้ ===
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

/**
 * ============================================================
 * หมวด 2: ค่าคงที่และค่าเริ่มต้น
 * ============================================================
 * ข้อมูลแบบคงที่และการตั้งค่าสำหรับรายการแบบเลื่อนลงและค่าเริ่มต้น
 */

const CONTRACT_OPTIONS = [
  'CNT-2026-0001',
  'CNT-2026-0002',
  'CNT-2026-0003',
  'CNT-2025-9981',
];

const CHASSIS_OPTIONS = [
  'MRHGB2120NY000001',
  'MRHGB2120NY000002',
  'MRHGB2120NY000003',
];

const MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];

const MONTH_NAMES: Record<string, string> = {
  '01': '?.?.',
  '02': '?.?.',
  '03': '???.?.',
  '04': '???.?.',
  '05': '?.?.',
  '06': '???.?.',
  '07': '?.?.',
  '08': '?.?.',
  '09': '?.?.',
  '10': '?.?.',
  '11': '?.?.',
  '12': '?.?.',
};

const now = new Date();
const DEFAULT_MONTH = String(now.getMonth() + 1).padStart(2, '0');
const DEFAULT_YEAR = String(now.getFullYear());

/** ข้อมูลเสมือน - แทนที่ด้วยการดึงข้อมูลจาก API ใน handleSearch */
const UI_DB: MrrData = {
  cost_vehicle: 0,
  cost_vehicle_operation: 0,
  cost_discount: 0,
  cost_sales_commission: 0,
  cost_accessories: 0,
  cost_debt_collection: 0,
  cost_registration: 0,
  cost_other_operation: 0,
  cost_repair: 0,
  cost_external_person: 0,
  other_expenses: 0,
  income_vehicle_sale: 0,
  income_periodic_interest: 0,
  income_interest_adjustment: 0,
  income_debt_collection: 0,
  income_registration: 0,
  income_insurance_commission: 0,
  income_prb_commission: 0,
  income_parent_company_promotion: 0,
  other_income: 0,
};

/**
 * ============================================================
 * หมวด 3: ฟังก์ชั่นยูทิลิตี้
 * ============================================================
 * ฟังก์ชั่นช่วยสำหรับการคำนวณและการจัดรูปแบบ
 */

/** คำนวณค่าใช้จ่ายทั้งหมดจากรายการต้นทุนทั้งหมด */
const calcTotalCost = (d: MrrData) =>
  d.cost_vehicle +
  d.cost_vehicle_operation +
  d.cost_discount +
  d.cost_sales_commission +
  d.cost_accessories +
  d.cost_debt_collection +
  d.cost_registration +
  d.cost_other_operation +
  d.cost_repair +
  d.cost_external_person +
  d.other_expenses;

/** คำนวณรายได้ทั้งหมดจากรายการรายได้ทั้งหมด */
const calcTotalIncome = (d: MrrData) =>
  d.income_vehicle_sale +
  d.income_periodic_interest +
  d.income_interest_adjustment +
  d.income_debt_collection +
  d.income_registration +
  d.income_insurance_commission +
  d.income_prb_commission +
  d.income_parent_company_promotion +
  d.other_income;

/** จัดรูปแบบตัวเลขเป็นภาษาไทยโดยมีทศนิยม 2 ตำแหน่ง */
const fmt = (n: number) =>
  n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * ============================================================
 * หมวด 4: ค่าคงที่สไตล์ Tailwind
 * ============================================================
 * สตริงคลาส CSS ที่นำมาใช้ซ้ำได้สำหรับสไตล์ที่สอดคล้อง
 */

const inputCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';

const readOnlyCls =
  'w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-[15px] font-medium cursor-default select-none';

const labelCls = 'text-sm font-bold text-gray-700 block mb-1';

/**
 * ============================================================
 * หมวด 5: คอมโพเนนต์ UI ที่นำมาใช้ซ้ำได้
 * ============================================================
 * คอมโพเนนต์แบบฟอร์มที่แชร์ใช้ในมุมมองตัวกรองและมุมมองแบบฟอร์ม
 */

/** คอมโพเนนต์ห่อหุ้มฟิลด์ทั่วไปพร้อมป้ายกำกับ */
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className={labelCls}>{label}</label>
    {children}
  </div>
);

/**
 * คอมโพเนนต์ฟิลด์ค้นหา
 * แสดงรายการแบบเลื่อนลงที่ค้นหาได้สำหรับเลือกจากตัวเลือกที่กำหนดไว้ล่วงหน้า
 */
function LookupField({
  value,
  placeholder,
  options,
  onSelect,
}: {
  value: string;
  placeholder: string;
  options: string[];
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const filtered = options.filter(o => o.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="relative">
      {/* ปุ่มสำหรับเปิดรายการแบบเลื่อนลง */}
      <div
        onClick={() => {
          setOpen(v => !v);
          setQ('');
        }}
        className={`${inputCls} flex items-center justify-between cursor-pointer`}
      >
        <span className={value ? 'text-gray-800' : 'text-gray-400'}>{value || placeholder}</span>
        <FaChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </div>

      {/* เมนูรายการแบบเลื่อนลงพร้อมการค้นหา */}
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-1 left-0 z-50 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
            {/* ฟิลด์ค้นหา */}
            <div className="p-2 border-b border-gray-100">
              <input
                autoFocus
                className="w-full h-8 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-accent-400"
                placeholder="?????..."
                value={q}
                onChange={e => setQ(e.target.value)}
              />
            </div>
            {/* รายชื่อตัวเลือก */}
            <div className="max-h-48 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="px-4 py-3 text-sm text-gray-400 text-center">???????????</p>
              ) : (
                filtered.map(o => (
                  <div
                    key={o}
                    className="px-4 py-2.5 text-sm text-gray-700 hover:bg-accent-50 hover:text-accent-700 cursor-pointer transition-colors"
                    onClick={() => {
                      onSelect(o);
                      setOpen(false);
                    }}
                  >
                    {o}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * คอมโพเนนต์ฟิลด์อินพุตตัวเลข
 * รองรับการป้อนข้อมูลตัวเลขที่แก้ไขได้พร้อมการแสดงผลแบบจัดรูปแบบและโหมดอ่านอย่างเดียว
 */
function NumField({
  value,
  onChange,
  readOnly = false,
}: {
  value: number;
  onChange?: (v: number) => void;
  readOnly?: boolean;
}) {
  const [raw, setRaw] = useState('');
  const [editing, setEditing] = useState(false);

  // โหมดแสดงผลแบบอ่านอย่างเดียว
  if (readOnly) {
    return (
      <input
        readOnly
        className={readOnlyCls + ' text-right tabular-nums'}
        value={value === 0 ? '' : fmt(value)}
      />
    );
  }

  // โหมดแก้ไข
  return (
    <input
      className={inputCls + ' text-right tabular-nums'}
      value={editing ? raw : value === 0 ? '' : fmt(value)}
      onFocus={() => {
        setEditing(true);
        setRaw(value === 0 ? '' : String(value));
      }}
      onChange={e => setRaw(e.target.value)}
      onBlur={() => {
        setEditing(false);
        onChange?.(parseFloat(raw.replace(/,/g, '')) || 0);
      }}
      placeholder="0.00"
    />
  );
}

/**
 * ============================================================
 * หมวด 6: คอมโพเนนต์มุมมองตัวกรอง
 * ============================================================
 * มุมมองแรก: ผู้ใช้ค้นหาระเบียน MRR ตามสาขา เดือน ปี ฯลฯ
 */

interface FilterViewProps {
  filter: MrrFilter;
  onFilterChange: (k: keyof MrrFilter) => (v: string) => void;
  onSearch: () => void;
  onReset: () => void;
  loading: boolean;
  onViewChange: (view: 'filter' | 'form') => void;
}

function FilterView({
  filter,
  onFilterChange,
  onSearch,
  onReset,
  loading,
  onViewChange,
}: FilterViewProps) {
  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        {/* องค์ประกอบพื้นหลังเพื่อการตกแต่ง */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10">
          {/* ส่วนหัวพร้อมไอคอนและชื่อเรื่อง */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbReportMoney size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">????????????????????????????</h2>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Monthly Revenue Report (MRR) - ?????????????????? <strong>????</strong> ?????????????
              </p>
            </div>
          </div>

          {/* คอนเทนเนอร์แบบฟอร์มตัวกรอง */}
          <div className="bg-white-100 border border-white-200 rounded-2xl p-6">
            <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-5">
              ????????????????
            </h3>

            {/* ตารางอินพุตตัวกรอง */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
              {/* ฟิลด์รหัสสาขา */}
              <Field label="???????? *">
                <LookupField
                  value={filter.branch_code}
                  placeholder="??????????????????"
                  options={['BKK001', 'BKK002', 'CNX001', 'HKT001']}
                  onSelect={onFilterChange('branch_code')}
                />
              </Field>

              {/* ฟิลด์เดือน */}
              <Field label="??????????">
                <select
                  className={inputCls}
                  value={filter.month}
                  onChange={e => onFilterChange('month')(e.target.value)}
                >
                  {MONTHS.map(m => (
                    <option key={m} value={m}>
                      {MONTH_NAMES[m]}
                    </option>
                  ))}
                </select>
              </Field>

              {/* ฟิลด์ปี */}
              <Field label="???????">
                <input
                  className={inputCls}
                  value={filter.year}
                  onChange={e => onFilterChange('year')(e.target.value)}
                  placeholder="?? ?.?."
                  maxLength={4}
                />
              </Field>

              {/* ฟิลด์หมายเลขสัญญา */}
              <Field label="???????????">
                <LookupField
                  value={filter.contract_no}
                  placeholder="???????????????????"
                  options={CONTRACT_OPTIONS}
                  onSelect={onFilterChange('contract_no')}
                />
              </Field>

              {/* ฟิลด์หมายเลขแชสซี */}
              <Field label="?????????">
                <LookupField
                  value={filter.chassis_no}
                  placeholder="????????????????????"
                  options={CHASSIS_OPTIONS}
                  onSelect={onFilterChange('chassis_no')}
                />
              </Field>
            </div>

            {/* ปุ่มการกระทำ */}
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-200">
              <button
                onClick={() => onViewChange('form')}
                className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95"
              >
                ??????????
              </button>
              <div className="flex items-center gap-3">
                {/* ปุ่มค้นหา */}
                <button
                  onClick={onSearch}
                  disabled={loading}
                  className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all active:scale-95"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <TbSearch size={16} />
                  )}
                  ????
                </button>

                {/* ปุ่มรีเซ็ต */}
                <button
                  type="button"
                  onClick={onReset}
                  className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95"
                >
                  <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500">
                    ?
                  </div>
                  ??????
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * ============================================================
 * หมวด 7: คอมโพเนนต์การ์ด KPI สรุป
 * ============================================================
 * แสดงเมตริกกุญแจสามประการ: ต้นทุนรวม รายได้รวม กำไร/ขาดทุนสุทธิ
 */

interface KpiSummaryProps {
  totalCost: number;
  totalIncome: number;
  netPL: number;
  isProfit: boolean;
}

function KpiSummary({ totalCost, totalIncome, netPL, isProfit }: KpiSummaryProps) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* การ์ดต้นทุนรวม */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">
          ?????????
        </p>
        <p className="text-3xl font-black text-rose-600 mt-2 relative z-10 tabular-nums">{fmt(totalCost)}</p>
        <p className="text-xs text-gray-400 mt-1">???</p>
      </div>

      {/* การ์ดรายได้รวม */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">
          ?????????
        </p>
        <p className="text-3xl font-black text-emerald-600 mt-2 relative z-10 tabular-nums">
          {fmt(totalIncome)}
        </p>
        <p className="text-xs text-gray-400 mt-1">???</p>
      </div>

      {/* การ์ดกำไร/ขาดทุน */}
      <div
        className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center relative overflow-hidden ${isProfit ? 'border-emerald-200' : 'border-rose-200'
          }`}
      >
        <div
          className={`absolute top-0 right-0 w-28 h-28 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2 ${isProfit ? 'bg-emerald-100' : 'bg-rose-100'
            }`}
        />
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">
          {isProfit ? '?????????' : '???????????'}
        </p>
        <p className={`text-3xl font-black mt-2 relative z-10 tabular-nums ${isProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
          {isProfit ? '+' : ''}{fmt(netPL)}
        </p>
        <p className="text-xs text-gray-400 mt-1">???</p>
      </div>
    </section>
  );
}

/**
 * ============================================================
 * หมวด 8: คอมโพเนนต์ตารางต้นทุนและรายได้
 * ============================================================
 * ตารางแบบคู่ขนานแสดงรายการรายละเอียดต้นทุนและรายได้
 */

type RowDef = { label: string; field: keyof MrrData; readOnly?: boolean } | null;

interface CostIncomeTableProps {
  data: MrrData;
  totalCost: number;
  totalIncome: number;
  onDataChange: (field: keyof MrrData) => (value: number) => void;
}

function CostIncomeTable({ data, totalCost, totalIncome, onDataChange }: CostIncomeTableProps) {
  // กำหนดรายการแถวต้นทุน
  const costRows: RowDef[] = [
    { label: '????????????', field: 'cost_vehicle' },
    { label: '?????????????', field: 'cost_discount', readOnly: true },
    { label: '????????????', field: 'cost_accessories' },
    { label: '??????????????????', field: 'cost_registration' },
    { label: '?????????????', field: 'cost_repair', readOnly: true },
    { label: '???????????????', field: 'other_expenses', readOnly: true },
    { label: '?????????????????????????????', field: 'cost_vehicle_operation' },
    { label: '????????????????', field: 'cost_sales_commission', readOnly: true },
    { label: '???????????????????', field: 'cost_debt_collection' },
    { label: '???????????????????????', field: 'cost_other_operation' },
    { label: '?????????????????', field: 'cost_external_person', readOnly: true },
    { label: '???????????????', field: 'other_expenses' },
  ];

  // กำหนดรายการแถวรายได้
  const incomeRows: RowDef[] = [
    { label: '?????????????????', field: 'income_vehicle_sale', readOnly: true },
    { label: '???????????????????????', field: 'income_periodic_interest', readOnly: true },
    { label: '??????????????????', field: 'income_interest_adjustment' },
    { label: '???????????????????', field: 'income_debt_collection', readOnly: true },
    { label: '????????????????', field: 'income_registration' },
    { label: '?????????????????????', field: 'income_insurance_commission' },
    { label: '???????????? ???.', field: 'income_prb_commission' },
    { label: '???????????????????????????????????', field: 'income_parent_company_promotion' },
    { label: '???????????', field: 'other_income' },
  ];

  // จัดตำแหน่งแถวโดยเติมช่องว่างด้วย nulls
  const maxRows = Math.max(costRows.length, incomeRows.length);
  while (costRows.length < maxRows) costRows.push(null);
  while (incomeRows.length < maxRows) incomeRows.push(null);

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="grid grid-cols-2 divide-x divide-gray-100">
        {/* === คอลัมน์ต้นทุน === */}
        <div>
          {/* ส่วนหัวส่วนต้นทุน */}
          <div className="px-5 py-3 bg-rose-50 border-b border-rose-100">
            <p className="text-[11px] font-semibold text-rose-500 uppercase tracking-widest">
              ????????????
            </p>
            <p className="text-xs text-rose-400 mt-0.5">????????????, ???????????? ??????????????????</p>
          </div>

          {/* รายชื่อรายการต้นทุน */}
          <div className="divide-y divide-gray-50">
            {costRows.map((row, i) =>
              row ? (
                <div
                  key={row.field}
                  className="grid grid-cols-2 items-center px-5 py-2.5 gap-3 hover:bg-gray-50/50 transition-colors"
                >
                  <span className="text-sm text-gray-600 leading-tight">{row.label}</span>
                  <NumField
                    value={data[row.field]}
                    onChange={row.readOnly ? undefined : onDataChange(row.field)}
                    readOnly={row.readOnly}
                  />
                </div>
              ) : (
                <div key={`empty-cost-${i}`} className="py-2.5 px-5 h-[52px]" />
              )
            )}

            {/* แถวรวมต้นทุน */}
            <div className="grid grid-cols-2 items-center px-5 py-3 gap-3 bg-rose-50/60 border-t border-rose-100">
              <span className="text-sm font-bold text-gray-700">??? (??????)</span>
              <NumField value={totalCost} readOnly />
            </div>
          </div>
        </div>

        {/* === คอลัมน์รายได้ === */}
        <div>
          {/* ส่วนหัวส่วนรายได้ */}
          <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-100">
            <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-widest">
              ????????????
            </p>
            <p className="text-xs text-emerald-500 mt-0.5">???????????????, ???????? ???????????????</p>
          </div>

          {/* รายชื่อรายการรายได้ */}
          <div className="divide-y divide-gray-50">
            {incomeRows.map((row, i) =>
              row ? (
                <div
                  key={row.field}
                  className="grid grid-cols-2 items-center px-5 py-2.5 gap-3 hover:bg-gray-50/50 transition-colors"
                >
                  <span className="text-sm text-gray-600 leading-tight">{row.label}</span>
                  <NumField
                    value={data[row.field]}
                    onChange={row.readOnly ? undefined : onDataChange(row.field)}
                    readOnly={row.readOnly}
                  />
                </div>
              ) : (
                <div key={`empty-income-${i}`} className="py-2.5 px-5 h-[52px]" />
              )
            )}

            {/* แถวรวมรายได้ */}
            <div className="grid grid-cols-2 items-center px-5 py-3 gap-3 bg-emerald-50/60 border-t border-emerald-100">
              <span className="text-sm font-bold text-gray-700">??? (??????)</span>
              <NumField value={totalIncome} readOnly />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * ============================================================
 * หมวด 9: คอมโพเนนต์แถบสรุปสุทธิ
 * ============================================================
 * ส่วนท้ายสรุปแสดงการคำนวณกำไร/ขาดทุนสุทธิ
 */

interface NetSummaryProps {
  totalIncome: number;
  totalCost: number;
  netPL: number;
  isProfit: boolean;
}

function NetSummary({ totalIncome, totalCost, netPL, isProfit }: NetSummaryProps) {
  return (
    <section
      className={`rounded-2xl border p-6 flex items-center justify-between gap-4 flex-wrap ${isProfit ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
        }`}
    >
      <div>
        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">
          ??????????? (???? / ??????)
        </p>
        <p className="text-sm text-gray-500 mt-1">
          ????????? <span className="font-bold text-emerald-600">{fmt(totalIncome)}</span>
          {' '}- ????????? <span className="font-bold text-rose-600">{fmt(totalCost)}</span>
        </p>
      </div>
      <div className="text-right">
        <p
          className={`text-4xl font-black tabular-nums ${isProfit ? 'text-emerald-600' : 'text-rose-600'
            }`}
        >
          {isProfit ? '+' : ''}{fmt(netPL)}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">???</p>
      </div>
    </section>
  );
}

/**
 * ============================================================
 * หมวด 10: คอมโพเนนต์มุมมองแบบฟอร์ม
 * ============================================================
 * มุมมองที่สอง: ผู้ใช้แก้ไขข้อมูล MRR และบันทึกการเปลี่ยนแปลง
 */

interface FormViewProps {
  filter: MrrFilter;
  data: MrrData;
  totalCost: number;
  totalIncome: number;
  netPL: number;
  isProfit: boolean;
  onDataChange: (field: keyof MrrData) => (value: number) => void;
  onSave: () => void;
  onBack: () => void;
}

function FormView({
  filter,
  data,
  totalCost,
  totalIncome,
  netPL,
  isProfit,
  onDataChange,
  onSave,
  onBack,
}: FormViewProps) {
  return (
    <div className="space-y-6">
      {/* ส่วนหัวพร้อมการนำทางและปุ่มบันทึก */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
          {/* ชื่อเรื่องและข้อมูลตัวกรอง */}
          <div className="flex items-center gap-3">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbReportMoney size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">????????????????????????????</h2>
              <p className="mt-0.5 text-sm font-medium text-gray-500">
                ????: <strong>{filter.branch_code || '?'}</strong>
                &nbsp;|&nbsp; ?????: <strong>{MONTH_NAMES[filter.month]}/{filter.year}</strong>
                {filter.contract_no && <>&nbsp;|&nbsp; ?????: <strong>{filter.contract_no}</strong></>}
                {filter.chassis_no && <>&nbsp;|&nbsp; ??????: <strong>{filter.chassis_no}</strong></>}
              </p>
            </div>
          </div>

          {/* ปุ่มย้อนกลับและบันทึก */}
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onBack}
              className="px-5 py-2.5 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-600 flex items-center gap-2 transition-all active:scale-95"
            >
              <TbArrowLeft size={16} /> ????????
            </button>
            <button
              onClick={onSave}
              className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-200/50 flex items-center gap-2"
            >
              <FaFloppyDisk size={14} /> ??????
            </button>
          </div>
        </div>
      </section>

      {/* การ์ด KPI สรุป */}
      <KpiSummary totalCost={totalCost} totalIncome={totalIncome} netPL={netPL} isProfit={isProfit} />

      {/* ตารางต้นทุนและรายได้ */}
      <CostIncomeTable data={data} totalCost={totalCost} totalIncome={totalIncome} onDataChange={onDataChange} />

      {/* ส่วนท้ายสรุปสุทธิ */}
      <NetSummary totalIncome={totalIncome} totalCost={totalCost} netPL={netPL} isProfit={isProfit} />
    </div>
  );
}

/**
 * ============================================================
 * หมวด 11: คอมโพเนนต์หน้า MRR หลัก
 * ============================================================
 * คอนเทนเนอร์หลักจัดการสถานะและการเรียกใช้มุมมองระหว่างตัวกรองและแบบฟอร์ม
 */

const MrrPage = () => {
  // สถานะมุมมอง: 'filter' สำหรับการค้นหา 'form' สำหรับการแก้ไข
  const [view, setView] = useState<'filter' | 'form'>('filter');
  const [loading, setLoading] = useState(false);

  // สถานะตัวกรอง
  const [filter, setFilter] = useState<MrrFilter>({
    branch_code: '',
    branch_name: '',
    month: DEFAULT_MONTH,
    year: DEFAULT_YEAR,
    contract_no: '',
    chassis_no: '',
  });

  // สถานะข้อมูล MRR
  const [data, setData] = useState<MrrData>({ ...UI_DB });

  // ตัวช่วย: ตั้งค่าตัวกรองตามคีย์
  const setF = (k: keyof MrrFilter) => (v: string) =>
    setFilter(prev => ({ ...prev, [k]: v }));

  // ตัวช่วย: ตั้งค่าข้อมูลตามคีย์
  const setD = useCallback(
    (k: keyof MrrData) => (v: number) =>
      setData(prev => ({ ...prev, [k]: v })),
    []
  );

  // ตัวจัดการค้นหา: ดึงข้อมูลและสลับไปยังมุมมองแบบฟอร์ม
  const handleSearch = () => {
    setLoading(true);
    setTimeout(() => {
      setData({ ...UI_DB }); // แทนที่ด้วยการเรียก API ในสภาพแวดล้อมการสร้างสรรค์
      setLoading(false);
      setView('form');
    }, 500);
  };

  // ตัวจัดการบันทึก: บันทึกข้อมูลลงในแบ็กเอนด์
  const handleSave = () => {
    // TODO: แทนที่ด้วยการเรียก API PUT/POST ในสภาพแวดล้อมการสร้างสรรค์
    alert('???????????????');
  };

  // รีเซ็ตตัวกรองเป็นค่าเริ่มต้น
  const handleReset = () => {
    setFilter({
      branch_code: '',
      branch_name: '',
      month: DEFAULT_MONTH,
      year: DEFAULT_YEAR,
      contract_no: '',
      chassis_no: '',
    });
  };

  // คำนวณค่า KPI
  const totalCost = calcTotalCost(data);
  const totalIncome = calcTotalIncome(data);
  const netPL = totalIncome - totalCost;
  const isProfit = netPL >= 0;

  // === มุมมองตัวกรอง ===
  if (view === 'filter') {
    return (
      <FilterView
        filter={filter}
        onFilterChange={setF}
        onSearch={handleSearch}
        onReset={handleReset}
        loading={loading}
        onViewChange={setView}
      />
    );
  }

  // === มุมมองแบบฟอร์ม ===
  return (
    <FormView
      filter={filter}
      data={data}
      totalCost={totalCost}
      totalIncome={totalIncome}
      netPL={netPL}
      isProfit={isProfit}
      onDataChange={setD}
      onSave={handleSave}
      onBack={() => setView('filter')}
    />
  );
};

export default MrrPage;
