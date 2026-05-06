import { useEffect, useState } from 'react';
import { MdCreditScore } from 'react-icons/md';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import {
  createEmptySalesInstallmentCreditRequestForm,
  type SalesInstallmentCreditRequestFormData,
} from '../type';

// ─── V4 Design Tokens (matches SalesInstallmentCreditRequestPage) ─────────────
const labelCls = 'block mb-1.5 text-sm font-semibold text-gray-700';
const inputCls =
  'h-10 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-800 outline-none transition-all focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 placeholder:text-gray-300 shadow-sm';
const readonlyCls =
  'h-10 w-full rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm text-gray-500 outline-none cursor-not-allowed font-medium';
const searchBtn =
  'inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-200/50 hover:bg-orange-600 transition-all active:scale-[0.98]';
const primaryBtn =
  'inline-flex items-center gap-2 rounded-xl bg-green-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-200/50 hover:bg-green-600 transition-all active:scale-[0.98]';
const dangerBtn =
  'inline-flex items-center gap-2 rounded-xl bg-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-200/50 hover:bg-red-600 transition-all active:scale-[0.98]';
const ghostBtn =
  'inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all active:scale-[0.98]';
const secondaryBtn =
  'inline-flex items-center gap-2 rounded-xl border-2 border-orange-200 bg-orange-50 px-5 py-2.5 text-sm font-bold text-orange-600 hover:bg-orange-100 transition-all active:scale-[0.98]';
const tableActionBtn =
  'h-9 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[0.98] whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed';

// ─── Sub-components ───────────────────────────────────────────────────────────
const Field = ({
  label,
  required,
  children,
  className = '',
}: {
  label?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`flex flex-col ${className}`}>
    {label !== undefined && (
      <label className={labelCls}>
        {required && <span className="mr-0.5 text-red-500">*</span>}
        {label}
      </label>
    )}
    {children}
  </div>
);

const UnitInput = ({
  unit,
  readOnly,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { unit: string; readOnly?: boolean }) => (
  <div className="relative flex items-center group">
    <input
      {...props}
      readOnly={readOnly}
      className={readOnly ? readonlyCls : inputCls}
      style={{ paddingRight: 46 }}
    />
    <span className="pointer-events-none absolute right-3 text-[11px] font-bold uppercase text-gray-400 group-focus-within:text-orange-500 transition-colors">
      {unit}
    </span>
  </div>
);

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl border border-gray-200 bg-white shadow-sm ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ title, count }: { title: string; count?: number }) => (
  <div className="flex items-center justify-between rounded-t-2xl bg-gray-950 px-6 py-4">
    <div className="flex items-center gap-3">
      <div className="h-5 w-1 rounded-full bg-orange-500" />
      <h3 className="text-sm font-bold uppercase tracking-widest text-white">{title}</h3>
    </div>
    {count !== undefined && (
      <span className="text-xs font-bold text-gray-400">{count} รายการ</span>
    )}
  </div>
);

const Divider = () => <div className="my-4 h-px bg-gray-100" />;

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-4 text-sm font-bold uppercase tracking-widest text-orange-500">{children}</p>
);

// ─── Table tokens ─────────────────────────────────────────────────────────────
const thCls =
  'py-3 px-5 text-left text-[11px] font-bold uppercase tracking-widest text-gray-400 border-b border-orange-100 bg-gray-50';
const tdCls = 'py-2.5 px-5 text-sm text-gray-700 border-b border-gray-50';

// ─── Types ────────────────────────────────────────────────────────────────────
type CreditStatus = 'W' | 'P' | 'C' | 'R' | 'U' | 'L' | 'WLP';

interface CreditRequestRow {
  id: number;
  branchCode: string;
  creditRequestNo: string;
  requestDate: string;
  customerName: string;
  amount: number;
  salespersonId: string;
  lockBy: string;
  lock: boolean;
  status: CreditStatus;
}

const STATUS_CONFIG: Record<CreditStatus, { label: string; color: string }> = {
  W: { label: 'รอพิจารณา',      color: 'bg-amber-50 text-amber-600 border-amber-200' },
  P: { label: 'ผ่านอนุมัติ',    color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  C: { label: 'ทำสัญญาแล้ว',   color: 'bg-blue-50 text-blue-600 border-blue-200' },
  R: { label: 'Reject',         color: 'bg-red-50 text-red-500 border-red-200' },
  U: { label: 'ยกเลิก',         color: 'bg-gray-100 text-gray-500 border-gray-200' },
  L: { label: 'Lock',           color: 'bg-purple-50 text-purple-600 border-purple-200' },
  WLP: { label: 'W, L, P',      color: 'bg-purple-50 text-purple-600 border-purple-200' },
};

const StatusBadge = ({ status }: { status: CreditStatus }) => {
  const s = STATUS_CONFIG[status] ?? STATUS_CONFIG['U'];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${s.color}`}>
      <span>{status}</span>
      <span className="opacity-70">{s.label}</span>
    </span>
  );
};

// ─── Mock data ────────────────────────────────────────────────────────────────
const MOCK_ROWS: CreditRequestRow[] = [
  { id: 1, branchCode: '01', creditRequestNo: 'IY-241100001', requestDate: '01/11/2567', customerName: 'นายสมชาย ใจดี',       amount: 350000, salespersonId: 'S001', lockBy: '',     lock: false, status: 'W' },
  { id: 2, branchCode: '01', creditRequestNo: 'IY-241100002', requestDate: '05/11/2567', customerName: 'นางสาวมาลี สวยงาม',   amount: 520000, salespersonId: 'S002', lockBy: '',     lock: false, status: 'P' },
  { id: 3, branchCode: '01', creditRequestNo: 'IY-241100003', requestDate: '10/11/2567', customerName: 'นายวิชัย เก่งกาจ',    amount: 280000, salespersonId: 'S001', lockBy: 'S003', lock: true,  status: 'L' },
  { id: 4, branchCode: '01', creditRequestNo: 'IY-241100004', requestDate: '15/11/2567', customerName: 'นางประภา ดีใจ',       amount: 410000, salespersonId: 'S003', lockBy: '',     lock: false, status: 'C' },
  { id: 5, branchCode: '01', creditRequestNo: 'IY-241100005', requestDate: '20/11/2567', customerName: 'นายณรงค์ สุขสันต์',   amount: 195000, salespersonId: 'S002', lockBy: '',     lock: false, status: 'R' },
];

type TabKey = 'list' | 'finance' | 'guarantor' | 'history' | 'result';

const STATUS_OPTIONS: { value: CreditStatus; label: string }[] = [
  { value: 'W',   label: 'W : รอพิจารณาสินเชื่อ' },
  { value: 'P',   label: 'P : ผ่านการอนุมัติสินเชื่อ' },
  { value: 'C',   label: 'C : ทำสัญญาแล้ว' },
  { value: 'R',   label: 'R : Reject' },
  { value: 'U',   label: 'U : ยกเลิกใบคำขอสินเชื่อ' },
  { value: 'L',   label: 'L : Lock สินเชื่อ' },
  { value: 'WLP', label: 'W,L,P : รอพิจารณา, Lock, ผ่านพิจารณา' },
];

// ═════════════════════════════════════════════════════════════════════════════
export default function SalesInstallmentCreditApprovalPage() {
  const [activeTab, setActiveTab]       = useState<TabKey>('list');
  const [selectedId, setSelectedId]     = useState<number | null>(null);
  const [rows, setRows]                 = useState<CreditRequestRow[]>([]);
  const [searched, setSearched]         = useState(false);

  // Filter state
  const [filterCreditNo, setFilterCreditNo]         = useState('');
  const [filterCustomerCode, setFilterCustomerCode] = useState('');
  const [filterCustomerName, setFilterCustomerName] = useState('');
  const [filterDateFrom, setFilterDateFrom]         = useState('');
  const [filterStatus, setFilterStatus]             = useState<CreditStatus>('WLP');

  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm()
  );

  const setField = <K extends keyof SalesInstallmentCreditRequestFormData>(
    key: K, value: SalesInstallmentCreditRequestFormData[K]
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

  const selectedRow = rows.find((r) => r.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedRow) return;
    const [firstName = '', ...rest] = selectedRow.customerName.split(' ');
    const mappedStatus = selectedRow.status === 'WLP' ? 'W' : selectedRow.status;
    setFormData((prev) => ({
      ...prev,
      branchCode: selectedRow.branchCode,
      creditRequestNo: selectedRow.creditRequestNo,
      customerName: selectedRow.customerName,
      firstName,
      lastName: rest.join(' '),
      salespersonId: selectedRow.salespersonId,
      approvalStatus: mappedStatus,
    }));
  }, [selectedRow]);

  const handleSearch = () => {
    setRows(MOCK_ROWS);
    setSearched(true);
    setSelectedId(null);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'list',      label: 'รายการใบคำขอสินเชื่อ' },
    { key: 'finance',   label: 'เงื่อนไขการเงิน' },
    { key: 'guarantor', label: 'ผู้ค้าประกัน' },
    { key: 'history',   label: 'ประวัติการทำสัญญา' },
    { key: 'result',    label: 'ผลการพิจารณา' },
  ];

  return (
    <div className="space-y-6">

      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-200/50">
          <MdCreditScore size={30} />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-800">
            บันทึกอนุมัติใบคำขอสินเชื่อ
          </h1>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold uppercase text-gray-400">
            <span>สต็อก</span>
            <span className="text-gray-300">›</span>
            <span>ขายผ่อน</span>
            <span className="text-gray-300">›</span>
            <span className="text-orange-500">อนุมัติใบคำขอสินเชื่อ</span>
          </div>
        </div>
      </div>

      {/* ── Filter Card ───────────────────────────────────────────────────── */}
      <Card>
        <CardHeader title="เงื่อนไขการกรองข้อมูล" />
        <div className="space-y-4 p-6">

          {/* Row 1 */}
          <div className="grid grid-cols-12 items-end gap-4">
            <Field label="รหัสสาขา" className="col-span-2">
              <input className={readonlyCls} value="01" readOnly />
            </Field>
            <Field label="ชื่อสาขา" className="col-span-4">
              <input className={readonlyCls} value="สำนักงานใหญ่" readOnly />
            </Field>
            <Field label="วันที่ขอสินเชื่อ" className="col-span-3">
              <input
                type="date"
                className={inputCls}
                value={filterDateFrom}
                onChange={(e) => setFilterDateFrom(e.target.value)}
              />
            </Field>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-12 items-end gap-4">
            <Field label="รหัสลูกค้า" className="col-span-2">
              <div className="flex">
                <input
                  className={inputCls + ' rounded-r-none border-r-0 shadow-none'}
                  placeholder="ค้นหา..."
                  value={filterCustomerCode}
                  onChange={(e) => setFilterCustomerCode(e.target.value)}
                />
                <button className="h-10 shrink-0 rounded-r-xl border border-l-0 border-orange-500 bg-orange-500 px-3 text-white hover:bg-orange-600 transition-colors">
                  <FaMagnifyingGlass size={14} />
                </button>
              </div>
            </Field>
            <Field label="ชื่อลูกค้า" className="col-span-4">
              <input
                className={inputCls}
                value={filterCustomerName}
                onChange={(e) => setFilterCustomerName(e.target.value)}
              />
            </Field>
            <Field label="เลขที่ใบคำขอสินเชื่อ" className="col-span-3">
              <input
                className={inputCls}
                placeholder="IY-241100001"
                value={filterCreditNo}
                onChange={(e) => setFilterCreditNo(e.target.value)}
              />
            </Field>
          </div>

          {/* Row 3 — Status radios + Search */}
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 rounded-xl border border-dashed border-orange-200 bg-orange-50/30 p-4">
              <p className="mb-2 text-sm font-semibold text-gray-700">เงื่อนไขสถานะ</p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-4">
                {STATUS_OPTIONS.map(({ value, label }) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center gap-2 py-0.5 text-sm font-medium text-gray-600"
                  >
                    <input
                      type="radio"
                      name="filterStatus"
                      checked={filterStatus === value}
                      onChange={() => setFilterStatus(value)}
                      className="h-4 w-4 accent-orange-500"
                    />
                    <span className="font-bold text-orange-500">{value}</span>
                    <span className="text-[12px] text-gray-500">
                      {label.replace(/^[A-Z,]+ : /, '')}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <button onClick={handleSearch} className={searchBtn}>
              <FaMagnifyingGlass size={14} /> ค้นหาข้อมูล
            </button>
          </div>
        </div>
      </Card>

      {/* ── Results Card ──────────────────────────────────────────────────── */}
      <Card className="overflow-hidden">
        {/* V4 Tab Bar */}
        <div className="flex items-center border-b border-gray-100 px-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`relative px-5 py-4 text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === t.key
                  ? 'text-orange-600'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {t.label}
              {activeTab === t.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-orange-500" />
              )}
            </button>
          ))}
        </div>

        {/* ── TAB: รายการใบคำขอสินเชื่อ ─────────────────────────────────── */}
        {activeTab === 'list' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className={thCls}>รหัสสาขา</th>
                  <th className={thCls}>เลขที่ใบคำขอสินเชื่อ</th>
                  <th className={thCls}>วันที่ขอสินเชื่อ</th>
                  <th className={thCls}>ชื่อลูกค้า</th>
                  <th className={thCls + ' text-right'}>จำนวนเงิน (บาท)</th>
                  <th className={thCls}>รหัสพนักงาน</th>
                  <th className={thCls}>Lock โดย</th>
                  <th className={thCls + ' text-center'}>Lock</th>
                  <th className={thCls + ' text-center'}>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {!searched && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-sm italic text-gray-300">
                      กรุณากดค้นหาข้อมูลเพื่อแสดงผล
                    </td>
                  </tr>
                )}
                {searched && rows.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-sm italic text-gray-300">
                      ไม่พบข้อมูลที่ตรงกับเงื่อนไข
                    </td>
                  </tr>
                )}
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    className={`cursor-pointer transition-colors ${
                      selectedId === row.id ? 'bg-orange-50/60' : 'hover:bg-orange-50/40'
                    }`}
                  >
                    <td className={tdCls}>{row.branchCode}</td>
                    <td className={tdCls + ' font-semibold text-orange-600'}>{row.creditRequestNo}</td>
                    <td className={tdCls}>{row.requestDate}</td>
                    <td className={tdCls + ' font-medium'}>{row.customerName}</td>
                    <td className={tdCls + ' text-right tabular-nums font-medium'}>
                      {row.amount.toLocaleString('th-TH')}
                    </td>
                    <td className={tdCls}>{row.salespersonId}</td>
                    <td className={tdCls + ' text-gray-400'}>{row.lockBy}</td>
                    <td className={tdCls + ' text-center'}>
                      {row.lock && (
                        <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-600">
                          ล็อก
                        </span>
                      )}
                    </td>
                    <td className={tdCls + ' text-center'}>
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── TAB: เงื่อนไขการเงิน ──────────────────────────────────────── */}
        {activeTab === 'finance' && (
          <div className="space-y-6 bg-gray-50/40 p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

              {/* Left — ข้อมูลสินค้า */}
              <Card>
                <CardHeader title="ข้อมูลสินค้า" />
                <div className="space-y-4 p-6">
                  <Field label="ประเภท">
                    <input
                      className={inputCls}
                      value={formData.productType}
                      onChange={(e) => setField('productType', e.target.value)}
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="รหัสยี่ห้อ">
                      <input
                        className={inputCls}
                        value={formData.brand}
                        onChange={(e) => setField('brand', e.target.value)}
                      />
                    </Field>
                    <Field label="รหัสรุ่น">
                      <input
                        className={inputCls}
                        value={formData.model}
                        onChange={(e) => setField('model', e.target.value)}
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="แบบ">
                      <input
                        className={inputCls}
                        value={formData.variant}
                        onChange={(e) => setField('variant', e.target.value)}
                      />
                    </Field>
                    <Field label="สี">
                      <input
                        className={inputCls}
                        value={formData.color}
                        onChange={(e) => setField('color', e.target.value)}
                      />
                    </Field>
                    <Field label="ขนาด">
                      <input
                        className={inputCls}
                        value={formData.size}
                        onChange={(e) => setField('size', e.target.value)}
                      />
                    </Field>
                  </div>
                  <Divider />
                  <Field label="ผู้ใช้รถ">
                    <input
                      className={inputCls}
                      value={formData.vehicleUser}
                      onChange={(e) => setField('vehicleUser', e.target.value)}
                    />
                  </Field>
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <Field label="สถานะภาพรถ">
                      <div className="mt-2 flex gap-6">
                        {(['new', 'old'] as const).map((v) => (
                          <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-bold text-gray-600">
                            <input
                              type="radio"
                              name="carStatus"
                              checked={formData.carStatus === v}
                              onChange={() => setField('carStatus', v)}
                              className="h-4 w-4 accent-orange-500"
                            />
                            {v === 'new' ? 'รถใหม่' : 'รถเก่า'}
                          </label>
                        ))}
                      </div>
                    </Field>
                  </div>
                </div>
              </Card>

              {/* Right — ราคาและงวด */}
              <Card>
                <CardHeader title="ราคาและงวด" />
                <div className="space-y-4 p-6">
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="ราคาขายสดรวม VAT" required>
                      <UnitInput
                        type="number" placeholder="0" unit="บาท"
                        value={formData.cashPriceWithVat}
                        onChange={(e) => setField('cashPriceWithVat', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="เงินดาวน์รวม VAT" required>
                      <UnitInput
                        type="number" placeholder="0" unit="บาท"
                        value={formData.downPaymentWithVat}
                        onChange={(e) => setField('downPaymentWithVat', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="ราคาขายสดก่อน VAT">
                      <UnitInput value={formData.cashPriceBeforeVat} placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="เงินดาวน์ก่อน VAT">
                      <UnitInput value={formData.downPaymentBeforeVat} placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ยอดตั้งลูกหนี้ก่อน VAT">
                      <UnitInput value={formData.principalBeforeVat} placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ยอดตั้งลูกหนี้รวม VAT">
                      <UnitInput value={formData.principalWithVat} placeholder="0" unit="บาท" readOnly />
                    </Field>
                  </div>
                  <Divider />
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="ผ่อนจำนวน" required>
                      <UnitInput
                        type="number" placeholder="0" unit="เดือน"
                        value={formData.installmentMonths}
                        onChange={(e) => setField('installmentMonths', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="จำนวนงวด" required>
                      <UnitInput
                        type="number" placeholder="0" unit="งวด"
                        value={formData.installmentTerms}
                        onChange={(e) => setField('installmentTerms', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="อัตราดอกเบี้ยร้อยละ" required>
                      <UnitInput
                        type="number" placeholder="0" unit="ต่อปี"
                        value={formData.interestRate}
                        onChange={(e) => setField('interestRate', Number(e.target.value || 0))}
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="อัตราดอกเบี้ยเช่าซื้อ">
                      <UnitInput value={formData.hirePurchaseInterestRate} placeholder="0" unit="ต่อเดือน" readOnly />
                    </Field>
                    <Field label="ดอกเบี้ยรวม">
                      <UnitInput value={formData.totalInterest} placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ราคาขายผ่อนก่อน VAT">
                      <UnitInput value={formData.installmentPriceBeforeVat} placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ผ่อนงวดละก่อน VAT">
                      <UnitInput value={formData.installmentPerTermBeforeVat} placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ราคาขายผ่อนรวม VAT">
                      <UnitInput value={formData.installmentPriceWithVat} placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ผ่อนงวดละรวม VAT">
                      <UnitInput value={formData.installmentPerTermWithVat} placeholder="0" unit="บาท" readOnly />
                    </Field>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="อัตรา VAT">
                      <UnitInput value={formData.vatRate} placeholder="7" unit="%" readOnly />
                    </Field>
                    <Field label="อัตราเบี้ยปรับล่าช้า" required>
                      <UnitInput
                        type="number" placeholder="0" unit="ต่อเดือน"
                        value={formData.lateFeeRate}
                        onChange={(e) => setField('lateFeeRate', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="ชำระล่าช้าได้ไม่เกิน" required>
                      <UnitInput
                        type="number" placeholder="0" unit="วัน"
                        value={formData.gracePeriodDays}
                        onChange={(e) => setField('gracePeriodDays', Number(e.target.value || 0))}
                      />
                    </Field>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ── TAB: ผู้ค้าประกัน ─────────────────────────────────────────── */}
        {activeTab === 'guarantor' && (
          <div className="space-y-6 bg-gray-50/40 p-6">

            {/* ผู้ค้าประกัน */}
            <Card>
              <CardHeader title="ผู้ค้าประกัน" />
              <div className="p-5">
                <div className="flex gap-4">
                  <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                          <th className={thCls} style={{ width: 140 }}>
                            <span className="mr-0.5 text-red-500">*</span>รหัสผู้ค้า
                          </th>
                          <th className={thCls}>ชื่อผู้ค้า</th>
                          <th className={thCls} style={{ width: 150 }}>
                            <span className="mr-0.5 text-red-500">*</span>ความสัมพันธ์
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td colSpan={4} className="py-10 text-center text-sm italic text-gray-300">
                            ไม่มีข้อมูลผู้ค้าประกัน
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    <button className={tableActionBtn}>ที่อยู่ผู้ค้า</button>
                  </div>
                  <div className="w-48 shrink-0">
                    <button className="w-full rounded-xl border-2 border-orange-200 bg-orange-50 p-4 text-left text-sm font-semibold leading-relaxed text-orange-600 hover:bg-orange-100 transition-all">
                      สอบถามยอดค้างชำระ<br />และรายละเอียดสัญญา
                    </button>
                  </div>
                </div>
              </div>
            </Card>

            {/* หลักทรัพย์ */}
            <Card>
              <CardHeader title="หลักทรัพย์" />
              <div className="p-5">
                <div className="flex gap-4">
                  <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                          <th className={thCls} style={{ width: 140 }}>
                            <span className="mr-0.5 text-red-500">*</span>รหัสหลักทรัพย์
                          </th>
                          <th className={thCls}>รายละเอียด</th>
                          <th className={thCls} style={{ width: 150 }}>
                            <span className="mr-0.5 text-red-500">*</span>หมายเหตุ
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td colSpan={4} className="py-10 text-center text-sm italic text-gray-300">
                            ไม่มีข้อมูลหลักทรัพย์
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="shrink-0">
                    <button className={tableActionBtn}>รายละเอียด</button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* ── TAB: ประวัติสัญญา ─────────────────────────────────────────── */}
        {activeTab === 'history' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className={thCls}>เลขที่สัญญา</th>
                  <th className={thCls}>รหัสลูกค้า</th>
                  <th className={thCls}>สาขา</th>
                  <th className={thCls}>วันที่ขาย</th>
                  <th className={thCls + ' text-right'}>ราคาขาย (บาท)</th>
                  <th className={thCls + ' text-right'}>ชำระแล้ว (บาท)</th>
                  <th className={thCls + ' text-right'}>หนี้คงเหลือ (บาท)</th>
                </tr>
              </thead>
              <tbody>
                {!searched ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-sm italic text-gray-300">
                      กรุณาค้นหาและเลือกรายการก่อน
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-sm italic text-gray-300">
                      ไม่มีประวัติสัญญา
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── TAB: ผลการพิจารณา ──────────────────────────────────────────── */}
        {activeTab === 'result' && (
          <div className="space-y-6 bg-gray-50/40 p-6">
            <Card>
              <CardHeader title="บันทึกผลการพิจารณา" />
              <div className="p-6">
                <div className="flex gap-6 items-start">

                  {/* LEFT — Form */}
                  <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="เหตุผลการปฏิเสธสินเชื่อ">
                        <input className={inputCls} placeholder="ระบุรหัสเหตุผล" />
                      </Field>
                      <Field label="ชื่อเหตุผล">
                        <input className={readonlyCls} placeholder="ชื่อเหตุผลจะแสดงที่นี่" readOnly />
                      </Field>
                      <Field label="รหัสผู้พิจารณาสินเชื่อ">
                        <div className="flex">
                          <input
                            className={inputCls + ' rounded-r-none border-r-0 shadow-none'}
                            placeholder="S001"
                          />
                          <button className="h-10 shrink-0 rounded-r-xl border border-l-0 border-orange-500 bg-orange-500 px-3 text-white hover:bg-orange-600 transition-colors">
                            <FaMagnifyingGlass size={14} />
                          </button>
                        </div>
                      </Field>
                      <Field label="ชื่อผู้พิจารณา">
                        <input className={readonlyCls} placeholder="ชื่อจะแสดงที่นี่" readOnly />
                      </Field>
                    </div>
                    <Field label="หมายเหตุ">
                      <textarea
                        className={inputCls + ' py-2.5 resize-none'}
                        style={{ height: 120 }}
                        placeholder="ระบุเหตุผลเพิ่มเติม..."
                      />
                    </Field>
                  </div>

                  {/* MIDDLE — Score card */}
                  <div className="w-72 shrink-0">
                    <Card>
                      <CardHeader title="คะแนนสินเชื่อ" />
                      <div className="space-y-3 p-5">
                        <Field label="เลขที่อนุมัติสินเชื่อ">
                          <input className={inputCls} placeholder="อ้างอิงการอนุมัติ" />
                        </Field>
                        <Field label="เลขที่ใบคำขอสินเชื่อ">
                          <input className={readonlyCls} value={formData.creditRequestNo || ''} readOnly />
                        </Field>
                        <Divider />
                        {[
                          { label: 'คะแนนสูงสุด',             accent: false },
                          { label: 'คะแนนที่สามารถอนุมัติ',   accent: false },
                          { label: 'คะแนนสินเชื่อที่ได้',     accent: true  },
                        ].map(({ label, accent }) => (
                          <div key={label} className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500">{label}</span>
                            <input
                              readOnly
                              className={`w-20 rounded-xl border text-right text-sm font-bold px-3 py-1.5 outline-none ${
                                accent
                                  ? 'border-orange-300 bg-orange-50 text-orange-600'
                                  : 'border-gray-100 bg-gray-50 text-gray-500'
                              }`}
                              value=""
                            />
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>

                  {/* RIGHT — Action buttons */}
                  <div className="flex w-52 shrink-0 flex-col gap-3">
                    <button className={primaryBtn + ' w-full justify-center py-3'}>
                      ✓ อนุมัติ
                    </button>
                    <button className={dangerBtn + ' w-full justify-center py-3'}>
                      ✕ ปฏิเสธ
                    </button>
                    <button className="w-full rounded-xl border-2 border-orange-200 bg-orange-50 py-3 text-sm font-semibold leading-snug text-orange-600 hover:bg-orange-100 transition-all">
                      สอบถามยอดค้างชำระ<br />และรายละเอียดสัญญา
                    </button>
                  </div>

                </div>
              </div>
            </Card>
          </div>
        )}

        {/* ── Footer Status Legend ──────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 bg-gray-50/60 px-6 py-3">
          {STATUS_OPTIONS.slice(0, 6).map(({ value }) => (
            <StatusBadge key={value} status={value} />
          ))}
        </div>
      </Card>
    </div>
  );
}