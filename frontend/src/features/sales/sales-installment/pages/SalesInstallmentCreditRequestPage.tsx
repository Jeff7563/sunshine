import { useState } from 'react';
import { FaPlus, FaFloppyDisk } from 'react-icons/fa6';
import { MdCreditScore } from 'react-icons/md';
import {
  createEmptySalesInstallmentCreditRequestForm,
  type SalesInstallmentCollateral,
  type SalesInstallmentCreditRequestFormData,
  type SalesInstallmentGuarantor,
} from '../type';

// ─── Shared style tokens (matches StockRepairPage pattern) ───────────────────
const labelClass = 'text-[11px] font-bold text-gray-400 uppercase tracking-wider';
const inputCls =
  'h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-100 placeholder:text-gray-300';
const readonlyCls =
  'h-9 w-full rounded-xl border border-gray-100 bg-gray-50 px-3 text-sm text-gray-400 outline-none';
const accentBtn =
  'flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-400 to-accent-500 px-5 py-2 text-sm font-bold text-white shadow-md hover:opacity-90 transition-all active:scale-[0.98]';
const ghostBtn =
  'px-5 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-all';

// ─── Sub-components ──────────────────────────────────────────────────────────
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

const SectionDivider = () => <div className="my-4 h-px bg-gray-100" />;

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-accent-500">{children}</p>
);

let _gid = 1;
let _cid = 1;

const thCls =
  'py-2.5 px-4 text-left text-[11px] font-bold uppercase tracking-wider text-gray-400 border-b border-gray-100 bg-gray-50/80';
const tdCls = 'py-1.5 px-4 text-sm text-gray-700 border-b border-gray-50';
const inlineInput =
  'h-[26px] w-full rounded-lg border border-transparent bg-transparent px-1.5 text-sm text-gray-700 outline-none focus:border-accent-200 focus:bg-accent-50/30 placeholder:text-gray-300 transition';
const tableActionBtn =
  'h-8 rounded-xl border border-gray-200 bg-white px-4 text-[12px] font-bold text-gray-600 hover:bg-gray-50 active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed';

// ─── Generic editable table row ──────────────────────────────────────────────
function TableRow<T extends { id: number }>({
  row, idx, selected, onSelect, columns, onChange,
}: {
  row: T;
  idx: number;
  selected: boolean;
  onSelect: () => void;
  columns: { key: keyof T; placeholder: string }[];
  onChange: (id: number, key: keyof T, val: string) => void;
}) {
  return (
    <tr
      onClick={onSelect}
      className={`cursor-pointer transition-colors ${selected ? 'bg-accent-50' : 'hover:bg-gray-50/80'}`}
    >
      <td className={tdCls + ' text-center text-xs text-gray-400'}>{idx + 1}</td>
      {columns.map((col) => (
        <td key={String(col.key)} className={tdCls}>
          <input
            value={String(row[col.key])}
            onChange={(e) => onChange(row.id, col.key, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className={inlineInput}
            placeholder={col.placeholder}
          />
        </td>
      ))}
    </tr>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
export default function SalesInstallmentCreditRequestPage() {
  const [activeTab, setActiveTab] = useState<'price' | 'guarantor'>('price');
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>(
    createEmptySalesInstallmentCreditRequestForm()
  );

  const [guarantors, setGuarantors] = useState<SalesInstallmentGuarantor[]>([]);
  const [selectedG, setSelectedG] = useState<number | null>(null);
  const [collaterals, setCollaterals] = useState<SalesInstallmentCollateral[]>([]);
  const [selectedC, setSelectedC] = useState<number | null>(null);

  const setField = <K extends keyof SalesInstallmentCreditRequestFormData>(
    key: K,
    value: SalesInstallmentCreditRequestFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const addGuarantor = () => {
    const r: SalesInstallmentGuarantor = { id: _gid++, code: '', name: '', relation: '' };
    setGuarantors((p) => [...p, r]);
    setSelectedG(r.id);
  };
  const removeGuarantor = () => {
    if (selectedG === null) return;
    setGuarantors((p) => p.filter((g) => g.id !== selectedG));
    setSelectedG(null);
  };
  const updateGuarantor = (id: number, key: keyof SalesInstallmentGuarantor, val: string) =>
    setGuarantors((p) => p.map((g) => (g.id === id ? { ...g, [key]: val } : g)));

  const addCollateral = () => {
    const r: SalesInstallmentCollateral = { id: _cid++, code: '', detail: '', note: '' };
    setCollaterals((p) => [...p, r]);
    setSelectedC(r.id);
  };
  const removeCollateral = () => {
    if (selectedC === null) return;
    setCollaterals((p) => p.filter((c) => c.id !== selectedC));
    setSelectedC(null);
  };
  const updateCollateral = (id: number, key: keyof SalesInstallmentCollateral, val: string) =>
    setCollaterals((p) => p.map((c) => (c.id === id ? { ...c, [key]: val } : c)));

  const tabs = [
    { key: 'price' as const, label: 'คำนวณราคาขาย' },
    {
      key: 'guarantor' as const,
      label: `ผู้ค้าประกัน${guarantors.length > 0 ? ` (${guarantors.length})` : ''}`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* ── Page Header ────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-400 to-accent-500 shadow-md">
          <MdCreditScore className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-800">บันทึกใบคำขอสินเชื่อ</h1>
          <p className="text-xs text-gray-400">สต็อก › ขายผ่อน › ใบคำขอสินเชื่อ</p>
        </div>
      </div>

      {/* ── Header Info Card ───────────────────────────────────────────── */}
      <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-6 py-4">
          <p className={labelClass}>ข้อมูลใบคำขอ</p>
        </div>
        <div className="space-y-4 p-6">
          {/* Row 1 */}
          <div className="flex flex-wrap items-end gap-4">
            <Field label="สาขาที่ขอสินเชื่อ" className="w-32">
              <input className={readonlyCls} value={formData.branchCode} readOnly />
            </Field>
            <Field label="ชื่อสาขา" className="flex-1 min-w-[140px]">
              <input className={readonlyCls} value={formData.branchName} readOnly />
            </Field>
            <div className="self-end">
              <button className="h-9 rounded-xl border border-accent-200 bg-accent-50 px-4 text-sm font-bold text-accent-600 hover:bg-accent-100 transition-all">
                + บันทึกลูกค้าใหม่
              </button>
            </div>
            <Field label="วันที่ขอสินเชื่อ" className="w-40">
              <input
                type="date"
                className={inputCls}
                value={formData.requestDate}
                onChange={(e) => setField('requestDate', e.target.value)}
              />
            </Field>
            <Field label="เลขที่ใบคำขอสินเชื่อ" className="w-44">
              <input
                className={inputCls}
                placeholder="อัตโนมัติ"
                value={formData.creditRequestNo}
                onChange={(e) => setField('creditRequestNo', e.target.value)}
              />
            </Field>
            {/* Status legend */}
            <div className="ml-auto rounded-xl border border-gray-100 bg-gray-50/80 px-4 py-2.5">
              <p className={labelClass + ' mb-1.5'}>ผลการพิจารณา</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-0.5">
                {[
                  ['W', 'รอพิจารณา', 'text-amber-500'],
                  ['P', 'อนุมัติสินเชื่อ ผ่าน', 'text-green-500'],
                  ['C', 'ทำสัญญาแล้ว', 'text-blue-500'],
                  ['R', 'Reject', 'text-red-400'],
                  ['U', 'ยกเลิกใบคำขอสินเชื่อ', 'text-gray-400'],
                  ['L', 'LOCK สินเชื่อ', 'text-purple-400'],
                ].map(([code, label, color]) => (
                  <p key={code} className="flex items-center gap-1.5 py-0.5 text-[11px] text-gray-500">
                    <span className={`font-bold ${color}`}>{code}</span>
                    {label}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="flex flex-wrap items-end gap-4">
            <Field label="รหัสลูกค้า" required className="w-36">
              <input
                className={inputCls}
                placeholder="ค้นหา..."
                value={formData.customerCode}
                onChange={(e) => {
                  setField('customerCode', e.target.value);
                  setField('customerId', e.target.value);
                }}
              />
            </Field>
            <Field label="ชื่อลูกค้า" className="flex-1 min-w-[160px]">
              <input
                className={inputCls}
                placeholder=""
                value={formData.customerName}
                onChange={(e) => setField('customerName', e.target.value)}
              />
            </Field>
            <Field label="รหัสพนักงานขาย" className="w-36">
              <input
                className={inputCls}
                placeholder="ค้นหา..."
                value={formData.salespersonId}
                onChange={(e) => setField('salespersonId', e.target.value)}
              />
            </Field>
            <Field label="ชื่อพนักงาน" className="flex-1 min-w-[140px]">
              <input
                className={inputCls}
                placeholder=""
                value={formData.salespersonName}
                onChange={(e) => setField('salespersonName', e.target.value)}
              />
            </Field>
            <Field label="เลขที่ใบขอสินเชื่อ เดิม" className="w-52">
              <div className="flex items-center gap-2">
                <input
                  className={inputCls}
                  style={{ flex: 1 }}
                  placeholder=""
                  value={formData.previousCreditRequestNo}
                  onChange={(e) => setField('previousCreditRequestNo', e.target.value)}
                />
                <span className="whitespace-nowrap text-[11px] font-bold text-red-400">
                  *** R:Reject
                </span>
              </div>
            </Field>
          </div>
        </div>
      </section>

      {/* ── Main Form Card ─────────────────────────────────────────────── */}
      <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex items-center border-b border-gray-100">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${
                activeTab === t.key
                  ? 'border-accent-400 text-accent-700 bg-accent-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6 bg-gray-50/60 space-y-6">
          {/* ── TAB: คำนวณราคาขาย ──────────────────────────────────────── */}
          {activeTab === 'price' && (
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
                      <UnitInput type="number" placeholder="0" unit="บาท" />
                    </Field>
                    <Field label="เงินดาวน์รวม VAT" required className="flex-1">
                      <UnitInput type="number" placeholder="0" unit="บาท" />
                    </Field>
                  </div>
                  <div className="flex gap-3">
                    <Field label="ราคาขายสดก่อน VAT" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="เงินดาวน์ก่อน VAT" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                  </div>
                  <div className="flex gap-3">
                    <Field label="ยอดตั้งลูกหนี้ก่อน VAT" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ยอดตั้งลูกหนี้รวม VAT" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                  </div>
                  <SectionDivider />
                  <div className="flex items-end gap-3">
                    <Field label="ผ่อนจำนวน" required className="w-28">
                      <UnitInput type="number" placeholder="0" unit="เดือน" />
                    </Field>
                    <Field label="จำนวนงวด" required className="flex-1">
                      <UnitInput type="number" placeholder="0" unit="งวด" />
                    </Field>
                    <Field label="อัตราดอกเบี้ยร้อยละ" required className="flex-1">
                      <UnitInput type="number" placeholder="0" unit="ต่อปี" />
                    </Field>
                  </div>
                  <div className="flex gap-3">
                    <Field label="อัตราดอกเบี้ยเช่าซื้อ" className="flex-1">
                      <UnitInput placeholder="0" unit="ต่อเดือน" readOnly />
                    </Field>
                    <Field label="ดอกเบี้ยรวม" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                  </div>
                  <div className="flex gap-3">
                    <Field label="ราคาขายผ่อนก่อน VAT" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ผ่อนงวดละก่อน VAT" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                  </div>
                  <div className="flex gap-3">
                    <Field label="ราคาขายผ่อนรวม VAT" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                    <Field label="ผ่อนงวดละรวม VAT" className="flex-1">
                      <UnitInput placeholder="0" unit="บาท" readOnly />
                    </Field>
                  </div>
                  <div className="flex gap-3">
                    <Field label="อัตรา VAT" className="w-28">
                      <UnitInput placeholder="7" unit="%" readOnly />
                    </Field>
                    <Field label="อัตราเบี้ยปรับล่าช้า" required className="flex-1">
                      <UnitInput type="number" placeholder="0" unit="ต่อเดือน" />
                    </Field>
                    <Field label="ชำระล่าช้าได้ไม่เกิน" required className="flex-1">
                      <UnitInput type="number" placeholder="0" unit="วัน" />
                    </Field>
                  </div>
                </div>

                {/* Bottom summary card */}
                <div className="lg:col-span-2 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="space-y-4">
                      <div>
                        <SectionLabel>อัตราดอกเบี้ย</SectionLabel>
                        <div className="flex gap-5">
                          {(['month', 'year'] as const).map((v) => (
                            <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                              <input
                                type="radio"
                                name="ratePeriod"
                                checked={formData.interestRatePeriod === v}
                                onChange={() => setField('interestRatePeriod', v)}
                                className="accent-accent-500"
                              />
                              {v === 'month' ? 'ต่อเดือน' : 'ต่อปี'}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <SectionLabel>คำนวณราคา</SectionLabel>
                        <div className="flex flex-wrap gap-4">
                          {([['none', 'ไม่ปัด'], ['5', 'ปัด 5 บาท'], ['1', 'ปัด 1 บาท'], ['10', 'ปัด 10 บาท']] as const).map(
                            ([v, lbl]) => (
                              <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                                <input
                                  type="radio"
                                  name="roundType"
                                  checked={formData.roundType === v}
                                  onChange={() => setField('roundType', v)}
                                  className="accent-accent-500"
                                />
                                {lbl}
                              </label>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <SectionLabel>สรุปยอด</SectionLabel>
                      <Field label="เงินต้นก่อน VAT"><UnitInput placeholder="0" unit="บาท" readOnly /></Field>
                      <Field label="ภาษี"><UnitInput placeholder="0" unit="บาท" readOnly /></Field>
                      <Field label="ดอกผลก่อน VAT"><UnitInput placeholder="0" unit="บาท" readOnly /></Field>
                      <Field label="รวมทั้งสัญญา"><UnitInput placeholder="0" unit="บาท" readOnly /></Field>
                      <div className="flex justify-end pt-1">
                        <button className="flex items-center gap-2 rounded-xl border border-accent-300 bg-accent-50 px-6 py-2 text-sm font-bold text-accent-600 hover:bg-accent-100 transition-all">
                          คำนวณ
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between border-t border-gray-100 pt-5">
                <button className={ghostBtn}>ยกเลิก</button>
                <div className="flex gap-3">
                  <button onClick={() => setActiveTab('guarantor')}
                    className="flex items-center gap-2 rounded-xl border border-accent-300 bg-accent-50 px-6 py-2.5 text-sm font-bold text-accent-600 hover:bg-accent-100 transition-all">
                    ระบุผู้ค้าประกัน →
                  </button>
                  <button className={accentBtn}>
                    <FaFloppyDisk className="h-4 w-4" /> บันทึกข้อมูล
                  </button>
                </div>
              </div>
            </>
          )}

          {/* ── TAB: ผู้ค้าประกัน ──────────────────────────────────────── */}
          {activeTab === 'guarantor' && (
            <>
              {/* Guarantor table */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <SectionLabel>ผู้ค้าประกัน</SectionLabel>
                <div className="flex gap-4">
                  <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                          <th className={thCls} style={{ width: 140 }}><span className="text-red-400">*</span> รหัสผู้ค้า</th>
                          <th className={thCls}>ชื่อผู้ค้า</th>
                          <th className={thCls} style={{ width: 150 }}><span className="text-red-400">*</span> ความสัมพันธ์</th>
                        </tr>
                      </thead>
                      <tbody>
                        {guarantors.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-sm text-gray-300">
                              ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่ม</span> เพื่อเพิ่มผู้ค้าประกัน
                            </td>
                          </tr>
                        )}
                        {guarantors.map((g, idx) => (
                          <TableRow key={g.id} row={g} idx={idx} selected={selectedG === g.id}
                            onSelect={() => setSelectedG(g.id)}
                            columns={[
                              { key: 'code', placeholder: 'รหัส' },
                              { key: 'name', placeholder: 'ชื่อ-นามสกุล' },
                              { key: 'relation', placeholder: 'ความสัมพันธ์' },
                            ]}
                            onChange={updateGuarantor} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex flex-col gap-2 pt-1">
                    <button onClick={addGuarantor} className={tableActionBtn}>
                      <FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม
                    </button>
                    <button onClick={removeGuarantor} disabled={selectedG === null} className={tableActionBtn}>− ลบ</button>
                    <button className={tableActionBtn}>ที่อยู่ผู้ค้า</button>
                    <button className={tableActionBtn}>บันทึก</button>
                  </div>
                  <div className="w-48 shrink-0">
                    <button className="w-full rounded-xl border border-accent-100 bg-accent-50 p-3 text-left text-[12px] leading-relaxed text-accent-600 hover:bg-accent-100 transition-all font-medium">
                      สอบถามยอดค้างชำระและ<br />รายละเอียดสัญญา
                    </button>
                  </div>
                </div>
              </div>

              {/* Collateral table */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <SectionLabel>หลักทรัพย์</SectionLabel>
                <div className="flex gap-4">
                  <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                          <th className={thCls} style={{ width: 140 }}><span className="text-red-400">*</span> รหัสหลักทรัพย์</th>
                          <th className={thCls}>รายละเอียด</th>
                          <th className={thCls} style={{ width: 150 }}><span className="text-red-400">*</span> หมายเหตุ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {collaterals.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-sm text-gray-300">
                              ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่ม</span> เพื่อเพิ่มหลักทรัพย์
                            </td>
                          </tr>
                        )}
                        {collaterals.map((c, idx) => (
                          <TableRow key={c.id} row={c} idx={idx} selected={selectedC === c.id}
                            onSelect={() => setSelectedC(c.id)}
                            columns={[
                              { key: 'code', placeholder: 'รหัส' },
                              { key: 'detail', placeholder: 'รายละเอียด' },
                              { key: 'note', placeholder: 'หมายเหตุ' },
                            ]}
                            onChange={updateCollateral} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex flex-col gap-2 pt-1">
                    <button onClick={addCollateral} className={tableActionBtn}>
                      <FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม
                    </button>
                    <button onClick={removeCollateral} disabled={selectedC === null} className={tableActionBtn}>− ลบ</button>
                    <button className={tableActionBtn}>รายละเอียด</button>
                    <button className={tableActionBtn}>บันทึก</button>
                  </div>
                  <div className="w-48 shrink-0" />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100 pt-5">
                <button onClick={() => setActiveTab('price')}
                  className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
                  ← ย้อนกลับไปคำนวณราคาขาย
                </button>
                <div className="flex gap-3">
                  <button className={ghostBtn}>ยกเลิก</button>
                  <button className={accentBtn}>
                    <FaFloppyDisk className="h-4 w-4" /> บันทึกข้อมูล
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}