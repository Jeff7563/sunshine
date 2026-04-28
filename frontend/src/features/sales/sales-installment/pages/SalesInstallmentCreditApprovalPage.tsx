import { useEffect, useState } from 'react';
import { MdCreditScore } from 'react-icons/md';
import { FaSearch } from 'react-icons/fa';
import {
  createEmptySalesInstallmentCreditRequestForm,
  type SalesInstallmentCreditRequestFormData,
} from '../type';
import { TbAB } from 'react-icons/tb';

// ─── Shared style tokens (matches existing pattern) ──────────────────────────
const labelClass = 'text-[11px] font-bold text-gray-400 uppercase tracking-wider';
const inputCls =
  'h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-100 placeholder:text-gray-300';
const readonlyCls =
  'h-9 w-full rounded-xl border border-gray-100 bg-gray-50 px-3 text-sm text-gray-400 outline-none';
const SearchBtn = 'flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-50 active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed';
const accentBtn =
  'flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-emerald-500 px-5 py-2 text-sm font-bold text-white shadow-md hover:opacity-90 transition-all active:scale-[0.98]';
const noaccentBtn =
  'flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-400 to-red-500 px-5 py-2 text-sm font-bold text-white shadow-md hover:opacity-90 transition-all active:scale-[0.98]';
const tableActionBtn =
  'h-8 rounded-xl border border-gray-200 bg-white px-4 text-[12px] font-bold text-gray-600 hover:bg-gray-50 active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed';
const tableDeillBtn =
  'h-8 rounded-xl border border-gray-200 bg-white px-4 text-[12px] font-bold text-gray-600 hover:bg-gray-50 active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed';

// ─── Sub-components ──────────────────────────────────────────────────────────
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
  <div className={`flex flex-col gap-1.5 ${className}`}>
    {label !== undefined && (
      <label className={labelClass}>
        {required && <span className="mr-0.5 text-red-400">*</span>}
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
  <div className="relative flex items-center">
    <input
      {...props}
      readOnly={readOnly}
      className={readOnly ? readonlyCls : inputCls}
      style={{ paddingRight: 36 }}
    />
    <span className="pointer-events-none absolute right-3 text-[11px] text-gray-300">{unit}</span>
  </div>
);

const SectionDivider = () => <div className="my-4 h-px bg-gray-100" />;
const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-accent-500">{children}</p>
);

// ─── Types ───────────────────────────────────────────────────────────────────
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
  score?: number; 
}

const thCls =
  'py-2.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-gray-400 border-b border-gray-100 bg-gray-50/80 whitespace-nowrap';
const tdCls = 'py-2 px-4 text-sm text-gray-700 border-b border-gray-50';

const STATUS_PILL: Record<CreditStatus, { label: string; cls: string }> = {
  W: { label: 'W รอพิจารณา', cls: 'bg-amber-50 text-amber-600' },
  P: { label: 'P ผ่านอนุมัติ', cls: 'bg-green-50 text-green-600' },
  C: { label: 'C ทำสัญญาแล้ว', cls: 'bg-blue-50 text-blue-600' },
  R: { label: 'R Reject', cls: 'bg-red-50 text-red-500' },
  U: { label: 'U ยกเลิก', cls: 'bg-gray-100 text-gray-500' },
  L: { label: 'L Lock', cls: 'bg-purple-50 text-purple-500' },
  WLP: { label: 'W,L,P', cls: 'bg-purple-50 text-purple-500' },
};

const StatusPill = ({ status }: { status: CreditStatus }) => {
  const s = STATUS_PILL[status] ?? STATUS_PILL['U'];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${s.cls}`}>
      {s.label}
    </span>
  );
};


// ─── Mock data ───────────────────────────────────────────────────────────────
const MOCK_ROWS: CreditRequestRow[] = [
  { id: 1, branchCode: '01', creditRequestNo: 'IY-241100001', requestDate: '01/11/2567', customerName: 'นายสมชาย ใจดี', amount: 350000, salespersonId: 'S001', lockBy: '', lock: false, status: 'W' },
  { id: 2, branchCode: '01', creditRequestNo: 'IY-241100002', requestDate: '05/11/2567', customerName: 'นางสาวมาลี สวยงาม', amount: 520000, salespersonId: 'S002', lockBy: '', lock: false, status: 'P' },
  { id: 3, branchCode: '01', creditRequestNo: 'IY-241100003', requestDate: '10/11/2567', customerName: 'นายวิชัย เก่งกาจ', amount: 280000, salespersonId: 'S001', lockBy: 'S003', lock: true, status: 'L' },
  { id: 4, branchCode: '01', creditRequestNo: 'IY-241100004', requestDate: '15/11/2567', customerName: 'นางประภา ดีใจ', amount: 410000, salespersonId: 'S003', lockBy: '', lock: false, status: 'C' },
  { id: 5, branchCode: '01', creditRequestNo: 'IY-241100005', requestDate: '20/11/2567', customerName: 'นายณรงค์ สุขสันต์', amount: 195000, salespersonId: 'S002', lockBy: '', lock: false, status: 'R' },
];

type TabKey = 'list' | 'finance' | 'guarantor' | 'history' | 'result';

// ═══════════════════════════════════════════════════════════════════════════════
export default function SalesInstallmentCreditApprovalPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('list');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rows, setRows] = useState<CreditRequestRow[]>([]);
  const [searched, setSearched] = useState(false);

  // Filter state
  const [filterCreditNo, setFilterCreditNo] = useState('');
  const [filterCustomerCode, setFilterCustomerCode] = useState('');
  const [filterCustomerName, setFilterCustomerName] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterStatus, setFilterStatus] = useState<CreditStatus>('WLP');
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm()
  );

  const setField = <K extends keyof SalesInstallmentCreditRequestFormData>(
    key: K,
    value: SalesInstallmentCreditRequestFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const selectedRow = rows.find((r) => r.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedRow) {
      return;
    }

    const [firstName = '', ...lastNameParts] = selectedRow.customerName.split(' ');
    const lastName = lastNameParts.join(' ');
    const mappedStatus = selectedRow.status === 'WLP' ? 'W' : selectedRow.status;

    setFormData((prev) => ({
      ...prev,
      branchCode: selectedRow.branchCode,
      creditRequestNo: selectedRow.creditRequestNo,
      customerName: selectedRow.customerName,
      firstName,
      lastName,
      salespersonId: selectedRow.salespersonId,
      approvalStatus: mappedStatus,
    }));
  }, [selectedRow]);

  const handleSearch = () => {
    // In real usage: call API with filters. Here we use mock data.
    setRows(MOCK_ROWS);
    setSearched(true);
    setSelectedId(null);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'list', label: 'รายการใบคำขอสินเชื่อ' },
    { key: 'finance', label: 'เงื่อนไขการเงิน' },
    { key: 'guarantor', label: 'ผู้ค้าประกัน' },
    { key: 'history', label: 'ประวัติการทำสัญญาของลูกค้ารายนี้' },
    { key: 'result', label: 'ผลการพิจารณา' },
  ];

  const statusOptions: { value: CreditStatus; label: string; color: string }[] = [
    { value: 'W', label: 'W : รอพิจารณาสินเชื่อ', color: 'text-amber-500' },
    { value: 'P', label: 'P : ผ่านการอนุมัติสินเชื่อ', color: 'text-green-500' },
    { value: 'C', label: 'C : ทำสัญญาแล้ว', color: 'text-blue-500' },
    { value: 'R', label: 'R : Reject', color: 'text-red-400' },
    { value: 'U', label: 'U : ยกเลิกใบคำขอสินเชื่อ', color: 'text-gray-400' },
    { value: 'L', label: 'L : Lock สินเชื่อ', color: 'text-purple-400' },
    { value: 'WLP', label: 'W,L,P : รอพิจารณา, Lock, ผ่านพิจารณา', color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-6">
      {/* ── Page Header ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-400 to-accent-500 shadow-md">
          <MdCreditScore className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-800">บันทึกอนุมัติใบคำขอสินเชื่อ</h1>
          <p className="text-xs text-gray-400">สต็อก › ขายผ่อน › อนุมัติใบคำขอสินเชื่อ</p>
        </div>
      </div>

      {/* ── Filter Card ────────────────────────────────────────────────── */}
    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
  <div className="border-b border-gray-100 px-6 py-4">
    <p className={labelClass}>เงื่อนไขการกรองข้อมูล</p>
  </div>

  <div className="space-y-4 p-6">

    {/* Row 1 */}
    <div className="flex flex-wrap items-end gap-4">
      <Field label="รหัสสาขา" className="w-36">
        <input className={readonlyCls} value="01" readOnly />
      </Field>

      <Field label="ชื่อสาขา" className="flex-1 min-w-[160px]">
        <input className={readonlyCls} value="สำนักงานใหญ่" readOnly />
      </Field>
      <Field label="วันที่ขอสินเชื่อ" className="w-40">
        <input
          type="date"
          className={inputCls}
          value={filterDateFrom}
          onChange={(e) => setFilterDateFrom(e.target.value)}
        />
      </Field>
    </div>

    {/* Row 2 */}
    <div className="flex flex-wrap items-end gap-4">
      <Field label="รหัสลูกค้า" className="w-36">
        <input
          className={inputCls}
          placeholder="ค้นหา..."
          value={filterCustomerCode}
          onChange={(e) => setFilterCustomerCode(e.target.value)}
        />
      </Field>

      <Field label="ชื่อลูกค้า" className="flex-1 min-w-[160px]">
        <input
          className={inputCls}
          value={filterCustomerName}
          onChange={(e) => setFilterCustomerName(e.target.value)}
        />
      </Field>

      <Field label="เลขที่ใบคำขอสินเชื่อ" className="w-40">
        <input
          className={inputCls}
          placeholder="IY-241100001"
          value={filterCreditNo}
          onChange={(e) => setFilterCreditNo(e.target.value)}
        />
      </Field>
    </div>

    {/* Row 3 (ของเดิม Row 2 ที่เหลือ) */}
    <div className="flex flex-wrap items-end gap-4">
      {/* Status */}
      <div className="ml-auto rounded-xl border border-gray-100 bg-gray-50/80 px-4 py-2.5">
        <p className={labelClass + ' mb-1.5'}>เงื่อนไข</p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-0.5">
          {statusOptions.map(({ value, label, color }) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 py-0.5 text-[11px] text-gray-500">
              <input
                type="radio"
                name="filterStatus"
                checked={filterStatus === value}
                onChange={() => setFilterStatus(value)}
                className="accent-accent-500"
              />
              <span className={`font-bold ${color}`}>{value}</span>
              {label.replace(/^[A-Z,]+ : /, '')}
            </label>
          ))}
        </div>
          </div>
                  

      {/* Search */}
      <button onClick={handleSearch} className={SearchBtn}>
        <FaSearch className="h-3.5 w-3.5" /> ค้นหาข้อมูล
      </button>
    </div>

  </div>
    </section>
      {/* ── Results Card ───────────────────────────────────────────────── */}
      <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex items-center border-b border-gray-100">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-5 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === t.key
                  ? 'border-accent-400 text-accent-700 bg-accent-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB: รายการใบคำขอสินเชื่อ ────────────────────────────────── */}
        {activeTab === 'list' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className={thCls}>รหัสสาขา</th>
                  <th className={thCls}>เลขที่ใบคำขอสินเชื่อ</th>
                  <th className={thCls}>วันที่ขอสินเชื่อ</th>
                  <th className={thCls}>ชื่อลูกค้า</th>
                  <th className={thCls + ' text-right'}>จำนวนเงินขอสินเชื่อ</th>
                  <th className={thCls}>รหัสพนักงาน</th>
                  <th className={thCls}>ที่ LOCK</th>
                  <th className={thCls + ' text-center'}>LOCK</th>
                  
                </tr>
              </thead>
              <tbody>
                {!searched && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-sm text-gray-300">
                      ไม่มีข้อมูลที่จะแสดง
                    </td>
                  </tr>
                )}
                {searched && rows.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-sm text-gray-300">
                      &lt;No data to display&gt;
                    </td>
                  </tr>
                )}
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    className={`cursor-pointer transition-colors ${
                      selectedId === row.id ? 'bg-accent-50' : 'hover:bg-gray-50/80'
                    }`}
                  >
                    <td className={tdCls}>{row.branchCode}</td>
                    <td className={tdCls + ' font-medium text-accent-600'}>{row.creditRequestNo}</td>
                    <td className={tdCls}>{row.requestDate}</td>
                    <td className={tdCls}>{row.customerName}</td>
                    <td className={tdCls + ' text-right tabular-nums'}>
                      {row.amount.toLocaleString('th-TH')}
                    </td>
                    <td className={tdCls}>{row.salespersonId}</td>
                    <td className={tdCls + ' text-xs text-gray-400'}>{row.lockBy}</td>
                    <td className={tdCls + ' text-center'}>
                      {row.lock && <span className="font-bold text-purple-500">ไปพิจารณา</span>}
                    </td>
                    <td className={tdCls + ' text-center'}>
                      <StatusPill status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* ── TAB: เงื่อนไขการเงิน ─────────────────────────────────────── */}
        {activeTab === 'finance' && (
                    <>
                      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Left – Product Info */}
                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-3">
                          <SectionLabel>ข้อมูลสินค้า</SectionLabel>
                          <Field label="ประเภท">
                            <input
                              className={inputCls}
                              value={formData.productType}
                              onChange={(e) => setField('productType', e.target.value)}
                            />
                          </Field>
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
                          <div className="flex gap-3">
                            <Field label="แบบ" className="flex-1">
                              <input
                                className={inputCls}
                                value={formData.variant}
                                onChange={(e) => setField('variant', e.target.value)}
                              />
                            </Field>
                            <Field label="สี" className="flex-1">
                              <input
                                className={inputCls}
                                value={formData.color}
                                onChange={(e) => setField('color', e.target.value)}
                              />
                            </Field>
                            <Field label="ขนาด" className="flex-1">
                              <input
                                className={inputCls}
                                value={formData.size}
                                onChange={(e) => setField('size', e.target.value)}
                              />
                            </Field>
                          </div>
                          <SectionDivider />
                          <Field label="ผู้ใช้รถ">
                            <input
                              className={inputCls}
                              value={formData.vehicleUser}
                              onChange={(e) => setField('vehicleUser', e.target.value)}
                            />
                          </Field>
                          <Field label="สถานะภาพรถ">
                            <div className="mt-1 flex gap-5">
                              {(['new', 'old'] as const).map((v) => (
                                <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                                  <input
                                    type="radio"
                                    name="carStatus"
                                    checked={formData.carStatus === v}
                                    onChange={() => setField('carStatus', v)}
                                    className="accent-accent-500"
                                  />
                                  {v === 'new' ? 'ใหม่' : 'เก่า'}
                                </label>
                              ))}
                            </div>
                          </Field>
                        </div>
        
                        {/* Right – Price & Installment */}
                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm space-y-3">
                          <SectionLabel>ราคาและงวด</SectionLabel>
                          <div className="flex gap-3">
                            <Field label="ราคาขายสดรวม VAT" required className="flex-1">
                              <UnitInput
                                type="number"
                                placeholder="0"
                                unit="บาท"
                                value={formData.cashPriceWithVat}
                                onChange={(e) => setField('cashPriceWithVat', Number(e.target.value || 0))}
                              />
                            </Field>
                            <Field label="เงินดาวน์รวม VAT" required className="flex-1">
                              <UnitInput
                                type="number"
                                placeholder="0"
                                unit="บาท"
                                value={formData.downPaymentWithVat}
                                onChange={(e) => setField('downPaymentWithVat', Number(e.target.value || 0))}
                              />
                            </Field>
                          </div>
                          <div className="flex gap-3">
                            <Field label="ราคาขายสดก่อน VAT" className="flex-1">
                              <UnitInput value={formData.cashPriceBeforeVat} placeholder="0" unit="บาท" readOnly />
                            </Field>
                            <Field label="เงินดาวน์ก่อน VAT" className="flex-1">
                              <UnitInput value={formData.downPaymentBeforeVat} placeholder="0" unit="บาท" readOnly />
                            </Field>
                          </div>
                          <div className="flex gap-3">
                            <Field label="ยอดตั้งลูกหนี้ก่อน VAT" className="flex-1">
                              <UnitInput value={formData.principalBeforeVat} placeholder="0" unit="บาท" readOnly />
                            </Field>
                            <Field label="ยอดตั้งลูกหนี้รวม VAT" className="flex-1">
                              <UnitInput value={formData.principalWithVat} placeholder="0" unit="บาท" readOnly />
                            </Field>
                          </div>
                          <SectionDivider />
                          <div className="flex items-end gap-3">
                            <Field label="ผ่อนจำนวน" required className="w-28">
                              <UnitInput
                                type="number"
                                placeholder="0"
                                unit="เดือน"
                                value={formData.installmentMonths}
                                onChange={(e) => setField('installmentMonths', Number(e.target.value || 0))}
                              />
                            </Field>
                            <Field label="จำนวนงวด" required className="flex-1">
                              <UnitInput
                                type="number"
                                placeholder="0"
                                unit="งวด"
                                value={formData.installmentTerms}
                                onChange={(e) => setField('installmentTerms', Number(e.target.value || 0))}
                              />
                            </Field>
                            <Field label="อัตราดอกเบี้ยร้อยละ" required className="flex-1">
                              <UnitInput
                                type="number"
                                placeholder="0"
                                unit="ต่อปี"
                                value={formData.interestRate}
                                onChange={(e) => setField('interestRate', Number(e.target.value || 0))}
                              />
                            </Field>
                          </div>
                          <div className="flex gap-3">
                            <Field label="อัตราดอกเบี้ยเช่าซื้อ" className="flex-1">
                              <UnitInput value={formData.hirePurchaseInterestRate} placeholder="0" unit="ต่อเดือน" readOnly />
                            </Field>
                            <Field label="ดอกเบี้ยรวม" className="flex-1">
                              <UnitInput value={formData.totalInterest} placeholder="0" unit="บาท" readOnly />
                            </Field>
                          </div>
                          <div className="flex gap-3">
                            <Field label="ราคาขายผ่อนก่อน VAT" className="flex-1">
                              <UnitInput value={formData.installmentPriceBeforeVat} placeholder="0" unit="บาท" readOnly />
                            </Field>
                            <Field label="ผ่อนงวดละก่อน VAT" className="flex-1">
                              <UnitInput value={formData.installmentPerTermBeforeVat} placeholder="0" unit="บาท" readOnly />
                            </Field>
                          </div>
                          <div className="flex gap-3">
                            <Field label="ราคาขายผ่อนรวม VAT" className="flex-1">
                              <UnitInput value={formData.installmentPriceWithVat} placeholder="0" unit="บาท" readOnly />
                            </Field>
                            <Field label="ผ่อนงวดละรวม VAT" className="flex-1">
                              <UnitInput value={formData.installmentPerTermWithVat} placeholder="0" unit="บาท" readOnly />
                            </Field>
                          </div>
                          <div className="flex gap-3">
                            <Field label="อัตรา VAT" className="w-28">
                              <UnitInput value={formData.vatRate} placeholder="7" unit="%" readOnly />
                            </Field>
                            <Field label="อัตราเบี้ยปรับล่าช้า" required className="flex-1">
                              <UnitInput
                                type="number"
                                placeholder="0"
                                unit="ต่อเดือน"
                                value={formData.lateFeeRate}
                                onChange={(e) => setField('lateFeeRate', Number(e.target.value || 0))}
                              />
                            </Field>
                            <Field label="ชำระล่าช้าได้ไม่เกิน" required className="flex-1">
                              <UnitInput
                                type="number"
                                placeholder="0"
                                unit="วัน"
                                value={formData.gracePeriodDays}
                                onChange={(e) => setField('gracePeriodDays', Number(e.target.value || 0))}
                              />
                            </Field>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
        
       {/* ── TAB: ผู้ค้าประกัน ────────────────────────────────────────── */}
{activeTab === 'guarantor' && (
  <div className="space-y-4">

    {/* ===== ผู้ค้าประกัน ===== */}
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <SectionLabel>ผู้ค้าประกัน</SectionLabel>

      <div className="flex gap-4">
        {/* table */}
        <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
          <table className="w-full">
            <thead>
              <tr>
                <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                <th className={thCls} style={{ width: 140 }}>
                  <span className="text-red-400">*</span> รหัสผู้ค้า
                </th>
                <th className={thCls}>ชื่อผู้ค้า</th>
                <th className={thCls} style={{ width: 150 }}>
                  <span className="text-red-400">*</span> ความสัมพันธ์
                </th>
              </tr>
            </thead>
          </table>
        </div>

        {/* action buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <button className={tableActionBtn}>ที่อยู่ผู้ค้า</button>
        </div>
        <div className="w-48 shrink-0">
        <button className="tableActionBtn w-full rounded-xl border border-accent-100 bg-accent-50 p-3 text-left text-[12px] leading-relaxed text-accent-600 hover:bg-accent-100 transition-all font-medium">
         สอบถามยอดค้างชำระและ<br />รายละเอียดสัญญา
        </button>
        </div>

        
      </div>
    </div>

    {/* ===== หลักทรัพย์ ===== */}
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <SectionLabel>หลักทรัพย์</SectionLabel>

      <div className="flex gap-4">
        {/* table */}
        <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
          <table className="w-full">
            <thead>
              <tr>
                <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                <th className={thCls} style={{ width: 140 }}>
                  <span className="text-red-400">*</span> รหัสหลักทรัพย์
                </th>
                <th className={thCls}>รายละเอียด</th>
                <th className={thCls} style={{ width: 150 }}>
                  <span className="text-red-400">*</span> หมายเหตุ
                </th>
              </tr>
            </thead>
          </table>       
        </div>
        {/* button */}
        <div className="pt-1">
          <button className={tableDeillBtn}>รายละเอียด</button>
        </div>
      </div>
    </div>
  </div>
)}



        {/* ── TAB: ประวัติสัญญา ────────────────────────────────────────── */}
        {activeTab === 'history' && (
        <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className={thCls}>เลขที่สัญญา</th>
                  <th className={thCls}>รหัสลูกค้า</th>
                  <th className={thCls}>สาขา</th>
                  <th className={thCls}>วันที่ขาย</th>
                  <th className={thCls}>ราคาขาย</th>
                  <th className={thCls}>ชำระแล้ว</th>
                  <th className={thCls}>ลูกค้าหนี้คงเหลือ</th>
                </tr>
              </thead>
              <tbody>
                {!searched && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-sm text-gray-300">
                      ไม่มีข้อมูลที่จะแสดง 
                    </td>
                  </tr>
                )}
                {searched && rows.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-sm text-gray-300">
                      &lt;No data to display&gt;
                    </td>
                  </tr>
                )}
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.id)}
                    className={`cursor-pointer transition-colors ${
                      selectedId === row.id ? 'bg-accent-50' : 'hover:bg-gray-50/80'
                    }`}
                  >
                    <td className={tdCls}>{row.branchCode}</td>
                    <td className={tdCls + ' font-medium text-accent-600'}>{row.creditRequestNo}</td>
                    <td className={tdCls}>{row.requestDate}</td>
                    <td className={tdCls}>{row.customerName}</td>
                    <td className={tdCls + ' text-right tabular-nums'}>
                      {row.amount.toLocaleString('th-TH')}
                    </td>
                    <td className={tdCls}>{row.salespersonId}</td>
                    <td className={tdCls + ' text-xs text-gray-400'}>{row.lockBy}</td>
                    <td className={tdCls + ' text-center'}>
                      {row.lock && <span className="font-bold text-purple-500">✓</span>}
                    </td>
                    <td className={tdCls + ' text-center'}>
                      <StatusPill status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* ── TAB: ผลการพิจารณา ───────────────────────────────────────── */}
 {activeTab === 'result' && (
  <div className="p-5 bg-gray-50/60 space-y-4">
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <SectionLabel>บันทึกผลการพิจารณา</SectionLabel>

      <div className="flex gap-4 items-start">

        {/* ── LEFT: Form ── */}
        <div className="flex-1 space-y-3">

          {/* Row 1 */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="เหตุผลการปฏิเสธสินเชื่อ">
              <input className={inputCls} placeholder="ระบุเหตุผลการปฏิเสธ" />
            </Field>
            <Field label="ชื่อเหตุผล">
              <input className={inputCls} placeholder="อ้างอิงการอนุมัติ" />
            </Field>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="รหัสผู้พิจารณาสินเชื่อ">
                <input className={inputCls} placeholder="S001" />
            </Field>
              <Field label="ชื่อเหตุผล">
              <input className={inputCls} placeholder="อ้างอิงการอนุมัติ" />
            </Field>
          </div>

          {/* หมายเหตุ */}
<div className="grid grid-cols-2 gap-3">
  <Field label="หมายเหตุ" className="col-span-2">
    <textarea
      className={`${inputCls} w-full py-2 resize-none`}
      style={{ height: '162px' }}
      placeholder="ระบุเหตุผลเพิ่มเติม..."
    />
  </Field>
</div>
        </div>

        {/* ── MIDDLE: Score ── */}
       <div className="w-72 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm space-y-2">
             <Field label="เลขที่อนุมัติสินเชื่อ">
              <input className={inputCls} placeholder="อ้างอิงการอนุมัติ" />
            </Field>
             <Field label="เลขที่ใบคำขอสินเชื่อ">
              <input className={inputCls} placeholder="อ้างอิงการอนุมัติ" />
            </Field>
          {[
            { label: 'คะแนนสูงสุด', value: ' ' },
            { label: 'คะแนนที่สามารถอนุมัติ', value: ' ' },
            { label: 'คะแนนสินเชื่อที่ได้',value: ' ', accent: true },
          ].map(({ label, value, accent }) => (
            <div key={label} className="flex items-center justify-between border-b border-gray-50 py-2 last:border-none">
              <span className="text-xs text-gray-500">{label}</span>
              <input
                className={`w-16 rounded-lg border text-right text-sm font-semibold outline-none px-2 py-1 ${
                  accent
                    ? 'border-accent-300 bg-accent-50 text-accent-600'
                    : 'border-gray-100 bg-gray-50 text-gray-500'
                }`}
                value={value}
                readOnly
              />
            </div>
          ))}
        </div>

        {/* ── RIGHT: Actions ── */}
        <div className="flex w-52 flex-col gap-2.5">
          <button className="accentBtn w-full rounded-xl bg-green-500 py-3 text-sm font-bold text-white shadow-sm hover:bg-green-600">
            อนุมัติ
          </button>

          <button className="noaccentBtn rounded-xl bg-red-500 py-3 text-sm font-bold text-white shadow-sm hover:bg-red-600">
            ปฏิเสธ
          </button>

          <button className="tableDeillBtn rounded-xl border border-gray-200 bg-white py-3 text-xs font-semibold text-gray-500 leading-snug hover:bg-gray-50">
            สอบถามยอดค้างชำระ<br />และรายละเอียดสัญญา
          </button>
        </div>

      </div>
    </div>
  </div>
)}

        {/* ── Footer legend ───────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-gray-100 bg-gray-50/60 px-6 py-3">
          {statusOptions.slice(0, 6).map(({ value, label, color }) => (
            <span key={value} className="flex items-center gap-1.5 text-[11px] text-gray-500">
              <span className={`font-bold ${color}`}>{value}</span>
              {label.replace(/^[A-Z,]+ : /, '')}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}