import { useEffect, useState } from 'react';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import {
  createEmptySalesInstallmentCreditRequestForm,
  type SalesInstallmentCreditRequestFormData,
} from '../type';

import { Card, CardHeader, Field, UnitInput, Divider, StatusBadge } from '../../components/SalesUI';

// --- Table tokens -------------------------------------------------------------
const inputCls = "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 outline-none transition-all hover:border-orange-500 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10";
const readonlyCls = "w-full rounded-xl border border-gray-100 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-500 outline-none";
const primaryBtn = "flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-orange-600 active:scale-95";
const dangerBtn = "flex items-center gap-2 rounded-xl border-2 border-red-200 bg-red-50 px-6 py-2.5 text-sm font-bold text-red-600 transition-all hover:bg-red-100 active:scale-95";
const searchBtn = "flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-orange-600 active:scale-95 shadow-lg shadow-orange-200";
const tableActionBtn = "w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 transition-all hover:border-orange-500 hover:text-orange-600 active:scale-95";

const thCls =
  'py-3 px-5 text-left text-[11px] font-bold uppercase tracking-widest text-gray-400 border-b border-orange-100 bg-gray-50';
const tdCls = 'py-2.5 px-5 text-sm text-gray-700 border-b border-gray-50';

// --- Types --------------------------------------------------------------------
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
  W: { label: '?????????',      color: 'bg-amber-50 text-amber-600 border-amber-200' },
  P: { label: '???????????',    color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  C: { label: '???????????',   color: 'bg-blue-50 text-blue-600 border-blue-200' },
  R: { label: 'Reject',         color: 'bg-red-50 text-red-500 border-red-200' },
  U: { label: '??????',         color: 'bg-gray-100 text-gray-500 border-gray-200' },
  L: { label: 'Lock',           color: 'bg-purple-50 text-purple-600 border-purple-200' },
  WLP: { label: 'W, L, P',      color: 'bg-purple-50 text-purple-600 border-purple-200' },
};

// --- ui data ----------------------------------------------------------------

type TabKey = 'list' | 'finance' | 'guarantor' | 'history' | 'result';

const STATUS_OPTIONS: { value: CreditStatus; label: string }[] = [
  { value: 'W',   label: 'W : ?????????????????' },
  { value: 'P',   label: 'P : ??????????????????????' },
  { value: 'C',   label: 'C : ???????????' },
  { value: 'R',   label: 'R : Reject' },
  { value: 'U',   label: 'U : ????????????????????' },
  { value: 'L',   label: 'L : Lock ????????' },
  { value: 'WLP', label: 'W,L,P : ?????????, Lock, ???????????' },
];

// -----------------------------------------------------------------------------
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

  const selectedRow = rows.find((r: any) => r.id === selectedId) ?? null;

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
    let filtered = rows;

    // 1. Credit Request Number filter
    if (filterCreditNo) {
      filtered = filtered.filter((r: any) =>
        r.creditRequestNo.toLowerCase().includes(filterCreditNo.toLowerCase())
      );
    }

    // 2. Customer Name filter
    if (filterCustomerName) {
      filtered = filtered.filter((r: any) =>
        r.customerName.toLowerCase().includes(filterCustomerName.toLowerCase())
      );
    }

    // 3. Status filter
    if (filterStatus === 'WLP') {
      filtered = filtered.filter((r: any) => ['W', 'L', 'P'].includes(r.status as string));
    } else if (filterStatus) {
      filtered = filtered.filter((r: any) => r.status === filterStatus);
    }

    // 4. Date filter (optional - depends on format, currently ui is dd/mm/yyyy)
    // For now we prioritize string fields as they are most common for interactive testing

    setRows(filtered as any);
    setSearched(true);
    setSelectedId(null);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'list',      label: '????????????????????' },
    { key: 'finance',   label: '???????????????' },
    { key: 'guarantor', label: '????????????' },
    { key: 'history',   label: '?????????????????' },
    { key: 'result',    label: '????????????' },
  ];

  return (
    <div className="space-y-6">

      {/* -- Page Header ---------------------------------------------------- */}
      <div className="flex items-center gap-4">
      
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-800">
            ???????????????????????????
          </h1>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold uppercase text-gray-400">
            <span>?????</span>
            <span className="text-gray-300">�</span>
            <span>???????</span>
            <span className="text-gray-300">�</span>
            <span className="text-orange-500">?????????????????????</span>
          </div>
        </div>
      </div>

      {/* -- Filter Card ----------------------------------------------------- */}
      <Card>
        <CardHeader title="?????????????????????" />
        <div className="space-y-4 p-6">

          {/* Row 1 */}
          <div className="grid grid-cols-12 items-end gap-4">
            <Field label="????????" className="col-span-2">
              <input className={readonlyCls} value="01" readOnly />
            </Field>
            <Field label="????????" className="col-span-4">
              <input className={readonlyCls} value="????????????" readOnly />
            </Field>
            <Field label="????????????????" className="col-span-3">
              <input
                type="date"
                className={inputCls}
                value={filterDateFrom}
                onChange={(e: any) => setFilterDateFrom(e.target.value)}
              />
            </Field>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-12 items-end gap-4">
            <Field label="??????????" className="col-span-2">
              <div className="flex">
                <input
                  className={inputCls + ' rounded-r-none border-r-0 shadow-none'}
                  placeholder="?????..."
                  value={filterCustomerCode}
                  onChange={(e: any) => setFilterCustomerCode(e.target.value)}
                />
                <button className="h-10 shrink-0 rounded-r-xl border border-l-0 border-orange-500 bg-orange-500 px-3 text-white hover:bg-orange-600 transition-colors">
                  <FaMagnifyingGlass size={14} />
                </button>
              </div>
            </Field>
            <Field label="??????????" className="col-span-4">
              <input
                className={inputCls}
                value={filterCustomerName}
                onChange={(e: any) => setFilterCustomerName(e.target.value)}
              />
            </Field>
            <Field label="????????????????????" className="col-span-3">
              <input
                className={inputCls}
                placeholder="IY-241100001"
                value={filterCreditNo}
                onChange={(e: any) => setFilterCreditNo(e.target.value)}
              />
            </Field>
          </div>

          {/* Row 3 � Status radios + Search */}
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 rounded-xl border border-dashed border-orange-200 bg-orange-50/30 p-4">
              <p className="mb-2 text-sm font-semibold text-gray-700">?????????????</p>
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
              <FaMagnifyingGlass size={14} /> ???????????
            </button>
          </div>
        </div>
      </Card>

      {/* -- Results Card ---------------------------------------------------- */}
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

        {/* -- TAB: ???????????????????? ----------------------------------- */}
        {activeTab === 'list' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className={thCls}>????????</th>
                  <th className={thCls}>????????????????????</th>
                  <th className={thCls}>????????????????</th>
                  <th className={thCls}>??????????</th>
                  <th className={thCls + ' text-right'}>????????? (???)</th>
                  <th className={thCls}>???????????</th>
                  <th className={thCls}>Lock ???</th>
                  <th className={thCls + ' text-center'}>Lock</th>
                  <th className={thCls + ' text-center'}>?????</th>
                </tr>
              </thead>
              <tbody>
                {!searched && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-sm italic text-gray-300">
                      ?????????????????????????????
                    </td>
                  </tr>
                )}
                {searched && rows.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-sm italic text-gray-300">
                      ????????????????????????????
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
                          ????
                        </span>
                      )}
                    </td>
                    <td className={tdCls + ' text-center'}>
                      <StatusBadge 
                        status={row.status} 
                        label={STATUS_CONFIG[row.status]?.label || row.status} 
                        color={STATUS_CONFIG[row.status]?.color || ''} 
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* -- TAB: ??????????????? ---------------------------------------- */}
        {activeTab === 'finance' && (
          <div className="space-y-6 bg-gray-50/40 p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

              {/* Left � ???????????? */}
              <Card>
                <CardHeader title="????????????" />
                <div className="space-y-4 p-6">
                  <Field label="??????">
                    <input
                      className={inputCls}
                      value={formData.productType}
                      onChange={(e: any) => setField('productType', e.target.value)}
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="??????????">
                      <input
                        className={inputCls}
                        value={formData.brand}
                        onChange={(e: any) => setField('brand', e.target.value)}
                      />
                    </Field>
                    <Field label="????????">
                      <input
                        className={inputCls}
                        value={formData.model}
                        onChange={(e: any) => setField('model', e.target.value)}
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="???">
                      <input
                        className={inputCls}
                        value={formData.variant}
                        onChange={(e: any) => setField('variant', e.target.value)}
                      />
                    </Field>
                    <Field label="??">
                      <input
                        className={inputCls}
                        value={formData.color}
                        onChange={(e: any) => setField('color', e.target.value)}
                      />
                    </Field>
                    <Field label="????">
                      <input
                        className={inputCls}
                        value={formData.size}
                        onChange={(e: any) => setField('size', e.target.value)}
                      />
                    </Field>
                  </div>
                  <Divider />
                  <Field label="????????">
                    <input
                      className={inputCls}
                      value={formData.vehicleUser}
                      onChange={(e: any) => setField('vehicleUser', e.target.value)}
                    />
                  </Field>
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <Field label="??????????">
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
                            {v === 'new' ? '??????' : '??????'}
                          </label>
                        ))}
                      </div>
                    </Field>
                  </div>
                </div>
              </Card>

              {/* Right � ?????????? */}
              <Card>
                <CardHeader title="??????????" />
                <div className="space-y-4 p-6">
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="???????????? VAT" required>
                      <UnitInput
                        type="number" placeholder="0" unit="???"
                        value={formData.cashPriceWithVat}
                        onChange={(e: any) => setField('cashPriceWithVat', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="???????????? VAT" required>
                      <UnitInput
                        type="number" placeholder="0" unit="???"
                        value={formData.downPaymentWithVat}
                        onChange={(e: any) => setField('downPaymentWithVat', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="????????????? VAT">
                      <UnitInput value={formData.cashPriceBeforeVat} placeholder="0" unit="???" readOnly />
                    </Field>
                    <Field label="????????????? VAT">
                      <UnitInput value={formData.downPaymentBeforeVat} placeholder="0" unit="???" readOnly />
                    </Field>
                    <Field label="?????????????????? VAT">
                      <UnitInput value={formData.principalBeforeVat} placeholder="0" unit="???" readOnly />
                    </Field>
                    <Field label="????????????????? VAT">
                      <UnitInput value={formData.principalWithVat} placeholder="0" unit="???" readOnly />
                    </Field>
                  </div>
                  <Divider />
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="?????????" required>
                      <UnitInput
                        type="number" placeholder="0" unit="?????"
                        value={formData.installmentMonths}
                        onChange={(e: any) => setField('installmentMonths', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="????????" required>
                      <UnitInput
                        type="number" placeholder="0" unit="???"
                        value={formData.installmentTerms}
                        onChange={(e: any) => setField('installmentTerms', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="???????????????????" required>
                      <UnitInput
                        type="number" placeholder="0" unit="?????"
                        value={formData.interestRate}
                        onChange={(e: any) => setField('interestRate', Number(e.target.value || 0))}
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="?????????????????????">
                      <UnitInput value={formData.hirePurchaseInterestRate} placeholder="0" unit="????????" readOnly />
                    </Field>
                    <Field label="???????????">
                      <UnitInput value={formData.totalInterest} placeholder="0" unit="???" readOnly />
                    </Field>
                    <Field label="??????????????? VAT">
                      <UnitInput value={formData.installmentPriceBeforeVat} placeholder="0" unit="???" readOnly />
                    </Field>
                    <Field label="????????????? VAT">
                      <UnitInput value={formData.installmentPerTermBeforeVat} placeholder="0" unit="???" readOnly />
                    </Field>
                    <Field label="?????????????? VAT">
                      <UnitInput value={formData.installmentPriceWithVat} placeholder="0" unit="???" readOnly />
                    </Field>
                    <Field label="???????????? VAT">
                      <UnitInput value={formData.installmentPerTermWithVat} placeholder="0" unit="???" readOnly />
                    </Field>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="????? VAT">
                      <UnitInput value={formData.vatRate} placeholder="7" unit="%" readOnly />
                    </Field>
                    <Field label="????????????????????" required>
                      <UnitInput
                        type="number" placeholder="0" unit="????????"
                        value={formData.lateFeeRate}
                        onChange={(e: any) => setField('lateFeeRate', Number(e.target.value || 0))}
                      />
                    </Field>
                    <Field label="????????????????????" required>
                      <UnitInput
                        type="number" placeholder="0" unit="???"
                        value={formData.gracePeriodDays}
                        onChange={(e: any) => setField('gracePeriodDays', Number(e.target.value || 0))}
                      />
                    </Field>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* -- TAB: ???????????? ------------------------------------------- */}
        {activeTab === 'guarantor' && (
          <div className="space-y-6 bg-gray-50/40 p-6">

            {/* ???????????? */}
            <Card>
              <CardHeader title="????????????" />
              <div className="p-5">
                <div className="flex gap-4">
                  <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className={thCls} style={{ width: 44 }}>?????</th>
                          <th className={thCls} style={{ width: 140 }}>
                            <span className="mr-0.5 text-red-500">*</span>??????????
                          </th>
                          <th className={thCls}>??????????</th>
                          <th className={thCls} style={{ width: 150 }}>
                            <span className="mr-0.5 text-red-500">*</span>????????????
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td colSpan={4} className="py-10 text-center text-sm italic text-gray-300">
                            ???????????????????????
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2">
                    <button className={tableActionBtn}>?????????????</button>
                  </div>
                  <div className="w-48 shrink-0">
                    <button className="w-full rounded-xl border-2 border-orange-200 bg-orange-50 p-4 text-left text-sm font-semibold leading-relaxed text-orange-600 hover:bg-orange-100 transition-all">
                      ?????????????????<br />??????????????????
                    </button>
                  </div>
                </div>
              </div>
            </Card>

            {/* ?????????? */}
            <Card>
              <CardHeader title="??????????" />
              <div className="p-5">
                <div className="flex gap-4">
                  <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                    <table className="w-full">
                      <thead>
                        <tr>
                          <th className={thCls} style={{ width: 44 }}>?????</th>
                          <th className={thCls} style={{ width: 140 }}>
                            <span className="mr-0.5 text-red-500">*</span>??????????????
                          </th>
                          <th className={thCls}>??????????</th>
                          <th className={thCls} style={{ width: 150 }}>
                            <span className="mr-0.5 text-red-500">*</span>????????
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td colSpan={4} className="py-10 text-center text-sm italic text-gray-300">
                            ?????????????????????
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="shrink-0">
                    <button className={tableActionBtn}>??????????</button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* -- TAB: ???????????? ------------------------------------------- */}
        {activeTab === 'history' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className={thCls}>???????????</th>
                  <th className={thCls}>??????????</th>
                  <th className={thCls}>????</th>
                  <th className={thCls}>?????????</th>
                  <th className={thCls + ' text-right'}>??????? (???)</th>
                  <th className={thCls + ' text-right'}>???????? (???)</th>
                  <th className={thCls + ' text-right'}>??????????? (???)</th>
                </tr>
              </thead>
              <tbody>
                {!searched ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-sm italic text-gray-300">
                      ????????????????????????????
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-sm italic text-gray-300">
                      ?????????????????
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* -- TAB: ???????????? -------------------------------------------- */}
        {activeTab === 'result' && (
          <div className="space-y-6 bg-gray-50/40 p-6">
            <Card>
              <CardHeader title="??????????????????" />
              <div className="p-6">
                <div className="flex gap-6 items-start">

                  {/* LEFT � Form */}
                  <div className="flex-1 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="???????????????????????">
                        <input className={inputCls} placeholder="??????????????" />
                      </Field>
                      <Field label="??????????">
                        <input className={readonlyCls} placeholder="??????????????????????" readOnly />
                      </Field>
                      <Field label="??????????????????????">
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
                      <Field label="??????????????">
                        <input className={readonlyCls} placeholder="????????????????" readOnly />
                      </Field>
                    </div>
                    <Field label="????????">
                      <textarea
                        className={inputCls + ' py-2.5 resize-none'}
                        style={{ height: 120 }}
                        placeholder="???????????????????..."
                      />
                    </Field>
                  </div>

                  {/* MIDDLE � Score card */}
                  <div className="w-72 shrink-0">
                    <Card>
                      <CardHeader title="?????????????" />
                      <div className="space-y-3 p-5">
                        <Field label="?????????????????????">
                          <input className={inputCls} placeholder="?????????????????" />
                        </Field>
                        <Field label="????????????????????">
                          <input className={readonlyCls} value={formData.creditRequestNo || ''} readOnly />
                        </Field>
                        <Divider />
                        {[
                          { label: '???????????',             accent: false },
                          { label: '?????????????????????',   accent: false },
                          { label: '???????????????????',     accent: true  },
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

                  {/* RIGHT � Action buttons */}
                  <div className="flex w-52 shrink-0 flex-col gap-3">
                    <button className={primaryBtn + ' w-full justify-center py-3'}>
                      ? ???????
                    </button>
                    <button className={dangerBtn + ' w-full justify-center py-3'}>
                      ? ??????
                    </button>
                    <button className="w-full rounded-xl border-2 border-orange-200 bg-orange-50 py-3 text-sm font-semibold leading-snug text-orange-600 hover:bg-orange-100 transition-all">
                      ?????????????????<br />??????????????????
                    </button>
                  </div>

                </div>
              </div>
            </Card>
          </div>
        )}

        {/* -- Footer Status Legend ---------------------------------------- */}
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 bg-gray-50/60 px-6 py-3">
          {STATUS_OPTIONS.slice(0, 6).map(({ value }) => (
            <StatusBadge 
              key={value} 
              status={value} 
              label={STATUS_CONFIG[value]?.label || value} 
              color={STATUS_CONFIG[value]?.color || ''} 
            />
          ))}
        </div>
      </Card>
    </div>
  );
}