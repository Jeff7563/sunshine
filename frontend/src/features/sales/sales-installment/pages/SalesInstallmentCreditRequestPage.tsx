import { useState } from 'react';
import { FaPlus, FaFloppyDisk, FaMagnifyingGlass } from 'react-icons/fa6';
import { MdCreditScore } from 'react-icons/md';
import {
  createEmptySalesInstallmentCreditRequestForm,
  type SalesInstallmentCollateral,
  type SalesInstallmentCreditRequestFormData,
  type SalesInstallmentGuarantor,
} from '../type';
import { LookupModal, LookupField } from '../../../stock/components';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import Button from '@/components/forms/Button';

import { Card, CardHeader, Field, UnitInput, Divider } from '../../components/SalesUI';

// ─── Table tokens (V4) ────────────────────────────────────────────────────────
const inputCls = "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 outline-none transition-all hover:border-orange-500 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10";
const readonlyCls = "w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-500 outline-none";
const thCls =
  'py-2.5 px-4 text-left text-[13px] font-bold text-gray-700 bg-gray-50 border-r border-b border-gray-200 last:border-r-0';
const tdCls = 'py-2 px-4 text-sm text-gray-700 border-r border-b border-gray-200 last:border-r-0 bg-white';
const inlineInput =
  'h-8 w-full rounded-lg border border-transparent bg-transparent px-2 text-sm text-gray-700 outline-none focus:border-orange-200 focus:bg-orange-50/30 placeholder:text-gray-300 transition-all';

// ─── OPTIONS ────────────────────────────────────────────────────
const PRODUCT_TYPE_OPTIONS = [
  { code: 'รถจักรยานยนต์', name: 'รถจักรยานยนต์' },
  { code: 'รถยนต์', name: 'รถยนต์' },
  { code: 'รถไฟฟ้า', name: 'รถไฟฟ้า' },
  { code: 'สกูตเตอร์', name: 'สกูตเตอร์' },
];
const BRAND_OPTIONS = [
  { code: 'Honda', name: 'Honda' },
  { code: 'Yamaha', name: 'Yamaha' },
  { code: 'Suzuki', name: 'Suzuki' },
  { code: 'Kawasaki', name: 'Kawasaki' },
];
const MODEL_OPTIONS = [
  { code: 'Wave 125', name: 'Wave 125' },
  { code: 'NMAX', name: 'NMAX' },
  { code: 'Ninja 300', name: 'Ninja 300' },
];
const VARIANT_OPTIONS = [
  { code: 'Standard', name: 'Standard' },
  { code: 'Sport', name: 'Sport' },
];
const COLOR_OPTIONS = [
  { code: 'แดง', name: 'แดง' },
  { code: 'น้ำเงิน', name: 'น้ำเงิน' },
  { code: 'ขาว', name: 'ขาว' },
  { code: 'ดำ', name: 'ดำ' },
];
const SIZE_OPTIONS = [
  { code: '125cc', name: '125 cc' },
  { code: '150cc', name: '150 cc' },
  { code: '300cc', name: '300 cc' },
];
const CUSTOMER_CAR_USAGE = [
  { code: 'CX-01', name: 'กสิกร จงพรรคดี'},
  { code: 'CX-02', name: 'กรุงไทย จงทำดี'},
]

export default function SalesInstallmentCreditRequestPage() {
  
  const [activeTab, setActiveTab] = useState<'price' | 'guarantor'>('price');
  const [formData, setFormData] = useState<SalesInstallmentCreditRequestFormData>({
    ...createEmptySalesInstallmentCreditRequestForm(),
    roundType: '' as any, // กำหนดให้เป็นค่าว่างไว้ก่อน
    interestRatePeriod: '' as any,
    carStatus: '' as any,

  });
 
const [modals, setModals] = useState({
  productType: false,
  brand: false,
  model: false,
  variant: false,
  color: false,
  size: false,
  vehicleUser: false
});
const setModalOpen = (key: keyof typeof modals, open: boolean) =>
  setModals((prev) => ({ ...prev, [key]: open }));

  const [guarantors, setGuarantors] = useState<SalesInstallmentGuarantor[]>([]);
  const [selectedG, setSelectedG] = useState<number | null>(null);
  const [collaterals, setCollaterals] = useState<SalesInstallmentCollateral[]>([]);
  const [selectedC, setSelectedC] = useState<number | null>(null);

  const setField = <K extends keyof SalesInstallmentCreditRequestFormData>(
    key: K, value: SalesInstallmentCreditRequestFormData[K]
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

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
  type RoundType = 'none' | '1' | '5' | '10';

  const roundOptions: { value: RoundType; label: string }[] = [
    { value: 'none', label: 'ไม่ปัด' },
    { value: '1', label: 'ปัด 1 บาท' },
    { value: '5', label: 'ปัด 5 บาท' },
    { value: '10', label: 'ปัด 10 บาท' },
  ];
  // V4 Status badges — rounded-full px-3 py-1 text-xs font-bold border
  const statusItems = [
    { code: 'W', label: 'รอพิจารณา', color: 'bg-amber-50 text-amber-600 border-amber-200' },
    { code: 'P', label: 'อนุมัติ ผ่าน', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
    { code: 'C', label: 'ทำสัญญาแล้ว', color: 'bg-blue-50 text-blue-600 border-blue-200' },
    { code: 'R', label: 'Reject', color: 'bg-red-50 text-red-500 border-red-200' },
    { code: 'U', label: 'ยกเลิก', color: 'bg-gray-100 text-gray-500 border-gray-200' },
    { code: 'L', label: 'LOCK สินเชื่อ', color: 'bg-purple-50 text-purple-600 border-purple-200' },
  ];

  return (
    <div className="space-y-6">

      {/* ── Sticky Form Header ──────────────────────────────────────────── */}
      <StickyFormHeader
        title="บันทึกใบคำขอสินเชื่อ"
        icon={MdCreditScore}
        onBack={() => globalThis.history.back()}
        docNo={formData.creditRequestNo}
        docLabel="เลขที่ใบคำขอสินเชื่อ"
        recorderName="ผู้ใช้งานปัจจุบัน"
        recordDate={formData.requestDate || '-'}
        extraActions={
          <div className="flex gap-3 items-center w-full justify-between">
            <Button variant="outline" onClick={() => globalThis.history.back()}>ยกเลิก</Button>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setActiveTab('guarantor')}>
                ระบุผู้ค้าประกัน →
              </Button>
              <Button variant="primary" icon={FaFloppyDisk}>
                บันทึกข้อมูล
              </Button>
            </div>
          </div>
        }
      />

      {/* ── Request Info Card ─────────────────────────────────────────────── */}
      <Card>
        <CardHeader title="ข้อมูลใบคำขอสินเชื่อ" />
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 xl:gap-8">
          
          {/* LEFT COLUMN: Entity Lookups */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-12 gap-4">
              <Field label="รหัสสาขา" className="col-span-4 lg:col-span-3">
                <div className="flex">
                  <input
                    className={inputCls + ' rounded-r-none border-r-0 shadow-none'}
                    placeholder="ค้นหา..."
                    value={formData.branchCode}
                    onChange={(e) => setField('branchCode', e.target.value)}
                  />
                  <button className="h-10 shrink-0 rounded-r-xl border border-l-0 border-orange-500 bg-orange-500 px-3 text-white hover:bg-orange-600 transition-colors">
                    <FaMagnifyingGlass size={14} />
                  </button>
                </div>
              </Field>
              <Field label="ชื่อสาขา" className="col-span-8 lg:col-span-9">
                <input className={readonlyCls} value={formData.branchName} readOnly />
              </Field>
            </div>

            <div className="grid grid-cols-12 items-end gap-4">
              <Field label="รหัสลูกค้า" required className="col-span-4 lg:col-span-3">
                <div className="flex">
                  <input
                    className={inputCls + ' rounded-r-none border-r-0 shadow-none'}
                    placeholder="ค้นหา..."
                    value={formData.customerCode}
                    onChange={(e) => {
                      setField('customerCode', e.target.value);
                      setField('customerId', e.target.value);
                    }}
                  />
                  <button className="h-10 shrink-0 rounded-r-xl border border-l-0 border-orange-500 bg-orange-500 px-3 text-white hover:bg-orange-600 transition-colors">
                    <FaMagnifyingGlass size={14} />
                  </button>
                </div>
              </Field>
              <Field label="ชื่อลูกค้า" className="col-span-5 lg:col-span-6">
                <input className={readonlyCls} value={formData.customerName} readOnly />
              </Field>
              <div className="col-span-3 lg:col-span-3 pb-0.5">
                <Button variant="primary" fullWidth icon={FaPlus} className="h-10 !px-2">
                  บันทึกลูกค้าใหม่
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4">
              <Field label="รหัสพนักงานขาย" className="col-span-4 lg:col-span-3">
                <div className="flex">
                  <input
                    className={inputCls + ' rounded-r-none border-r-0 shadow-none'}
                    placeholder="ค้นหา..."
                    value={formData.salespersonId}
                    onChange={(e) => setField('salespersonId', e.target.value)}
                  />
                  <button className="h-10 shrink-0 rounded-r-xl border border-l-0 border-orange-500 bg-orange-500 px-3 text-white hover:bg-orange-600 transition-colors">
                    <FaMagnifyingGlass size={14} />
                  </button>
                </div>
              </Field>
              <Field label="ชื่อพนักงาน" className="col-span-8 lg:col-span-9">
                <input className={readonlyCls} value={formData.salespersonName} readOnly />
              </Field>
            </div>
          </div>

          {/* RIGHT COLUMN: Dates, Request Info & Status */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="วันที่ขอสินเชื่อ">
                <input
                  type="date"
                  className={inputCls}
                  value={formData.requestDate}
                  onChange={(e) => setField('requestDate', e.target.value)}
                />
              </Field>
              <Field label="เลขที่ใบคำขอสินเชื่อ">
                <input
                  className={inputCls}
                  placeholder="AUTO-GENERATE"
                  value={formData.creditRequestNo}
                  onChange={(e) => setField('creditRequestNo', e.target.value)}
                />
              </Field>
            </div>

            <Field label="เลขที่ใบขอสินเชื่อ เดิม (Reject)">
              <input
                className={inputCls}
                value={formData.previousCreditRequestNo}
                onChange={(e) => setField('previousCreditRequestNo', e.target.value)}
              />
            </Field>

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 mt-2">
              <p className="mb-3 text-xs font-bold text-gray-500 uppercase tracking-widest">ผลการพิจารณา</p>
              <div className="flex flex-wrap gap-2">
                {statusItems.map(({ code, label, color }) => (
                  <span
                    key={code}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${color}`}
                  >
                    {code}
                    <span className="opacity-75">{label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

        </div>
      </Card>

      {/* ── Main Form Card ────────────────────────────────────────────────── */}
      <Card>
        {/* V4 Tab Bar */}
        <div className="flex items-center border-b border-gray-100 px-2">
          {[
            { key: 'price' as const, label: 'คำนวณราคาขาย', badge: undefined },
            { key: 'guarantor' as const, label: 'ผู้ค้าประกัน', badge: guarantors.length || undefined },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`relative flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all ${activeTab === t.key ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
                }`}
            >
              {t.label}
              {t.badge !== undefined && (
                <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-500">
                  {t.badge}
                </span>
              )}
              {activeTab === t.key && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-orange-500" />
              )}
            </button>
          ))}
        </div>

        <div className="space-y-6 bg-gray-50/40 p-6">

          {/* ════ TAB: คำนวณราคาขาย ════════════════════════════════════════ */}
          {activeTab === 'price' && (
            <>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 xl:gap-6">

                {/* LEFT — ข้อมูลสินค้า (col-span-3) */}
                <div className="lg:col-span-3 xl:col-span-3">
                  <div className="h-full">
                    <h3 className="mb-4 text-sm font-bold text-gray-900">ข้อมูลสินค้า</h3>
                    <div className="space-y-4">
                      <Field label="ประเภทสินค้า">
                        <LookupField label="" value={formData.productType} placeholder="เลือกประเภท" onClick={() => setModalOpen('productType', true)} />
                      </Field>
                      <Field label="ยี่ห้อ">
                        <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen('brand', true)} />
                      </Field>
                      <Field label="รุ่น">
                        <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen('model', true)} />
                      </Field>
                      <Field label="แบบ">
                        <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => setModalOpen('variant', true)} />
                      </Field>
                      <Field label="สี">
                        <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen('color', true)} />
                      </Field>
                      <Field label="ขนาด">
                        <LookupField label="" value={formData.size} placeholder="เลือกขนาด" onClick={() => setModalOpen('size', true)} />
                      </Field>
                      <Divider />
                      <Field label="ผู้ใช้รถ">
                        <LookupField label="" value={formData.vehicleUser} onClick={() => setModalOpen('vehicleUser', true)} />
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
                  </div>
                </div>

                {/* MIDDLE — ราคาและงวด (col-span-6) */}
                <div className="lg:col-span-6 xl:col-span-6">
                  <div className="h-full">
                    <h3 className="mb-4 text-sm font-bold text-gray-900">ราคาและงวด</h3>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="ราคาขายสดรวม VAT" required>
                          <UnitInput type="number" placeholder="0" unit="บาท" />
                        </Field>
                        <Field label="เงินดาวน์รวม VAT" required>
                          <UnitInput type="number" placeholder="0" unit="บาท" />
                        </Field>
                        <Field label="ราคาขายสดก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="เงินดาวน์ก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ยอดตั้งลูกหนี้ก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ยอดตั้งลูกหนี้รวม VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                      </div>
                      <Divider />
                      <div className="grid grid-cols-3 gap-4">
                        <Field label="ผ่อนจำนวน" required>
                          <UnitInput type="number" placeholder="0" unit="เดือน" />
                        </Field>
                        <Field label="จำนวนงวด" required>
                          <UnitInput type="number" placeholder="0" unit="งวด" />
                        </Field>
                        <Field label="ดอกเบี้ยร้อยละ" required>
                          <UnitInput type="number" placeholder="0" unit="ต่อปี" />
                        </Field>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="ดอกเบี้ยเช่าซื้อ">
                          <UnitInput placeholder="0" unit="ต่อเดือน" readOnly />
                        </Field>
                        <Field label="ดอกเบี้ยรวม">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ราคาขายผ่อนก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ผ่อนงวดละก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ราคาขายผ่อนรวม VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ผ่อนงวดละรวม VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <Field label="อัตรา VAT">
                          <UnitInput placeholder="7" unit="%" readOnly />
                        </Field>
                        <Field label="เบี้ยปรับล่าช้า" required>
                          <UnitInput type="number" placeholder="0" unit="ต่อเดือน" />
                        </Field>
                        <Field label="ล่าช้าได้ไม่เกิน" required>
                          <UnitInput type="number" placeholder="0" unit="วัน" />
                        </Field>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT — ตั้งค่าและสรุปยอด (col-span-3) */}
                <div className="lg:col-span-3 xl:col-span-3">
                  <div className="h-full">
                    <h3 className="mb-4 text-sm font-bold text-gray-900">ตั้งค่าและสรุปยอด</h3>
                    <div className="space-y-6">
                      <div className="rounded-xl border border-dashed border-orange-200 bg-orange-50/30 p-4 space-y-4">
                        <Field label="อัตราดอกเบี้ย">
                          <div className="mt-1 flex gap-4">
                            {(['month', 'year'] as const).map((v) => (
                              <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-bold text-gray-600">
                                <input
                                  type="radio"
                                  name="ratePeriod"
                                  checked={formData.interestRatePeriod === v}
                                  onChange={() => setField('interestRatePeriod', v)}
                                  className="h-4 w-4 accent-orange-500"
                                />
                                {v === 'month' ? 'ต่อเดือน' : 'ต่อปี'}
                              </label>
                            ))}
                          </div>
                        </Field>
                        <Field label="คำนวณราคา">
                          <div className="mt-1 flex flex-col gap-2">
                            {roundOptions.map((opt) => (
                              <label
                                key={opt.value}
                                className="flex cursor-pointer items-center gap-2 text-sm font-bold text-gray-600"
                              >
                                <input
                                  type="radio"
                                  name="roundType"
                                  checked={formData.roundType === opt.value}
                                  onChange={() => setField('roundType', opt.value)}
                                  className="h-4 w-4 accent-orange-500"
                                />
                                {opt.label}
                              </label>
                            ))}
                          </div>
                        </Field>
                      </div>

                      <div>
                        <p className="mb-3 text-sm font-bold text-gray-900 uppercase tracking-widest">สรุปยอด</p>
                        <div className="space-y-2.5">
                          {[
                            { label: 'เงินต้นก่อน VAT', unit: 'บาท' },
                            { label: 'ภาษี', unit: 'บาท' },
                            { label: 'ดอกผลก่อน VAT', unit: 'บาท' },
                            { label: 'รวมทั้งสัญญา', unit: 'บาท' },
                          ].map(({ label, unit }) => (
                            <div key={label} className="flex flex-col gap-1">
                              <span className="text-xs font-semibold text-gray-500">{label}</span>
                              <UnitInput placeholder="0" unit={unit} readOnly className="!py-1.5 !text-sm" />
                            </div>
                          ))}
                        </div>
                        <div className="mt-6">
                          <Button variant="primary" fullWidth>คำนวณราคาขาย</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              
            </>
          )}

          {/* ════ TAB: ผู้ค้าประกัน ════════════════════════════════════════ */}
          {activeTab === 'guarantor' && (
            <>
              {/* Guarantor Table */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-bold text-gray-800">รายชื่อผู้ค้ำประกัน</h3>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-lg shadow-sm">{guarantors.length} รายการ</span>
                  </div>
                  <Button variant="primary" size="sm">
                    สอบถามยอดค้างชำระและรายละเอียดสัญญา
                  </Button>
                </div>
                <div>
                  <div className="flex gap-4">
                    <div className="flex-1 overflow-hidden rounded-lg border border-gray-200 border-t-[3px] border-t-orange-500 bg-white shadow-sm">
                      <table className="w-full table-fixed border-collapse">
                        <thead>
                          <tr>
                            <th className={thCls} style={{ width: '8%' }}>ลำดับ</th>
                            <th className={thCls} style={{ width: '25%' }}>
                              <span className="mr-0.5 text-red-500">*</span>รหัสผู้ค้ำ
                            </th>
                            <th className={thCls} style={{ width: '42%' }}>ชื่อผู้ค้ำ</th>
                            <th className={thCls} style={{ width: '25%' }}>
                              <span className="mr-0.5 text-red-500">*</span>ความสัมพันธ์
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {guarantors.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-12 text-center text-sm italic text-gray-300">
                                ไม่มีข้อมูลผู้ค้าประกัน — คลิกปุ่ม{' '}
                                <span className="not-italic font-bold text-orange-400">เพิ่ม</span>{' '}
                                เพื่อเพิ่มรายการ
                              </td>
                            </tr>
                          )}
                          {guarantors.map((g, idx) => (
                            <TableRow
                              key={g.id} row={g} idx={idx}
                              selected={selectedG === g.id}
                              onSelect={() => setSelectedG(g.id)}
                              columns={[
                                { key: 'code', placeholder: 'รหัส...' },
                                { key: 'name', placeholder: 'ชื่อผู้ค้ำ...' },
                                { key: 'relation', placeholder: 'ความสัมพันธ์...' },
                              ]}
                              onChange={updateGuarantor}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 w-28">
                      <Button variant="outline" fullWidth size="sm" onClick={addGuarantor} icon={FaPlus}>
                        เพิ่ม
                      </Button>
                      <Button variant="outline" fullWidth size="sm" onClick={removeGuarantor} disabled={selectedG === null}>
                        − ลบ
                      </Button>
                      <Button variant="outline" fullWidth size="sm">ที่อยู่ผู้ค้า</Button>
                      <Button variant="outline" fullWidth size="sm">บันทึก</Button>
                    </div>
                  </div>
                </div>
              </div>
              {/* Collateral Table */}
              {/* Collateral Table */}
              <div className="space-y-4 mt-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-bold text-gray-800">หลักทรัพย์</h3>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-lg shadow-sm">{collaterals.length} รายการ</span>
                  </div>
                </div>
                <div>
                  <div className="flex gap-4">
                    <div className="flex-1 overflow-hidden rounded-lg border border-gray-200 border-t-[3px] border-t-orange-500 bg-white shadow-sm">
                      <table className="w-full table-fixed border-collapse">
                        <thead>
                          <tr>
                            <th className={thCls} style={{ width: '8%' }}>ลำดับ</th>
                            <th className={thCls} style={{ width: '25%' }}>
                              <span className="mr-0.5 text-red-500">*</span>รหัสหลักทรัพย์
                            </th>
                            <th className={thCls} style={{ width: '42%' }}>รายละเอียด</th>
                            <th className={thCls} style={{ width: '25%' }}>
                              <span className="mr-0.5 text-red-500">*</span>หมายเหตุ
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {collaterals.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-12 text-center text-sm italic text-gray-300">
                                ไม่มีข้อมูลหลักทรัพย์ — คลิกปุ่ม{' '}
                                <span className="not-italic font-bold text-orange-400">เพิ่ม</span>{' '}
                                เพื่อเพิ่มรายการ
                              </td>
                            </tr>
                          )}
                          {collaterals.map((c, idx) => (
                            <TableRow
                              key={c.id} row={c} idx={idx}
                              selected={selectedC === c.id}
                              onSelect={() => setSelectedC(c.id)}
                              columns={[
                                { key: 'code', placeholder: 'รหัส...' },
                                { key: 'detail', placeholder: 'รายละเอียด...' },
                                { key: 'note', placeholder: 'หมายเหตุ...' },
                              ]}
                              onChange={updateCollateral}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 w-28">
                      <Button variant="outline" fullWidth size="sm" onClick={addCollateral} icon={FaPlus}>
                        เพิ่ม
                      </Button>
                      <Button variant="outline" fullWidth size="sm" onClick={removeCollateral} disabled={selectedC === null}>
                        − ลบ
                      </Button>
                      <Button variant="outline" fullWidth size="sm">รายละเอียด</Button>
                      <Button variant="outline" fullWidth size="sm">บันทึก</Button>
                    </div>
                  </div>
                </div>
              </div>

              
            </>
          )}
<LookupModal
  open={modals.productType} title="เลือกประเภทสินค้า"
  columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
  data={PRODUCT_TYPE_OPTIONS}
  onClose={() => setModalOpen('productType', false)}
  onSelect={(row) => { setField('productType', String(row.code)); setModalOpen('productType', false); }}
/>
<LookupModal
  open={modals.brand} title="เลือกยี่ห้อ"
  columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
  data={BRAND_OPTIONS}
  onClose={() => setModalOpen('brand', false)}
  onSelect={(row) => { setField('brand', String(row.code)); setModalOpen('brand', false); }}
/>
<LookupModal
  open={modals.model} title="เลือกรุ่น"
  columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
  data={MODEL_OPTIONS}
  onClose={() => setModalOpen('model', false)}
  onSelect={(row) => { setField('model', String(row.code)); setModalOpen('model', false); }}
/>
<LookupModal
  open={modals.variant} title="เลือกแบบ"
  columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
  data={VARIANT_OPTIONS}
  onClose={() => setModalOpen('variant', false)}
  onSelect={(row) => { setField('variant', String(row.code)); setModalOpen('variant', false); }}
/>
<LookupModal
  open={modals.color} title="เลือกสี"
  columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสี' }]}
  data={COLOR_OPTIONS}
  onClose={() => setModalOpen('color', false)}
  onSelect={(row) => { setField('color', String(row.code)); setModalOpen('color', false); }}
/>
<LookupModal
  open={modals.size} title="เลือกขนาด"
  columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ขนาด' }]}
  data={SIZE_OPTIONS}
  onClose={() => setModalOpen('size', false)}
  onSelect={(row) => { setField('size', String(row.code)); setModalOpen('size', false); }}
/>
<LookupModal
  open={modals.vehicleUser} title="เลือกผู้ใช้"
  columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อคนใช้' }]}
  data={CUSTOMER_CAR_USAGE}
  onClose={() => setModalOpen('vehicleUser', false)}
  onSelect={(row) => { setField('vehicleUser', String(row.code)); setModalOpen('vehicleUser', false); }}
/>
        </div>
      </Card>
    </div>
  );
}