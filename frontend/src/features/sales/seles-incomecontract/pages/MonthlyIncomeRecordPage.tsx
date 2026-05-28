import { useMemo, useState, useRef, useEffect } from 'react';
import {
    TbFolder,
    TbReceipt,
    TbPrinter,
    TbSearch,
    TbX,
    TbCalendarMonth,
    TbCalendar,
    TbFileText,
    TbCar,
    TbChevronLeft,
    TbChevronRight,
} from 'react-icons/tb';
import { StickyFormHeader } from '@/components/layout';
import { Button } from '@/components/forms';
import { DashboardMainTable } from '../../../stock/components';
import { StatusBadge } from '@/components/data-display';

/* ─── Mock branch data ───────────────────────────────────────────────── */
const MOCK_BRANCHES = [
    { code: '01', name: 'สำนักงานใหญ่' },
    { code: '02', name: 'สาขารัชดาภิเษก' },
    { code: '03', name: 'สาขาบางนา' },
    { code: 'RT', name: 'สาขา RT (Retail)' },
];

/* ─── Branch Picker Modal ────────────────────────────────────────────── */
function BranchPickerModal({
    open,
    onClose,
    onSelect,
}: {
    open: boolean;
    onClose: () => void;
    onSelect: (code: string) => void;
}) {
    const [search, setSearch] = useState('');
    if (!open) return null;

    const filtered = MOCK_BRANCHES.filter(
        (b) =>
            b.code.toLowerCase().includes(search.toLowerCase()) ||
            b.name.toLowerCase().includes(search.toLowerCase()),
    );

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.55)' }}
            onClick={onClose}
        >
            <div
                className="w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"
                style={{ background: '#1a1a2e' }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center gap-3 px-6 py-5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500 text-white shadow">
                        <TbFolder className="h-5 w-5" />
                    </span>
                    <p className="text-base font-semibold text-white flex-1">เลือกสาขาที่รับสินค้า</p>
                    <button
                        onClick={onClose}
                        className="h-8 w-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        <TbX className="h-4 w-4" />
                    </button>
                </div>

                {/* Search */}
                <div className="px-6 pb-4">
                    <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2.5">
                        <TbSearch className="h-4 w-4 text-gray-400 shrink-0" />
                        <input
                            autoFocus
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาสาขา..."
                            className="flex-1 bg-transparent text-sm text-white placeholder-gray-400 outline-none"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="px-4 pb-6 space-y-1 max-h-72 overflow-y-auto">
                    {filtered.map((b) => (
                        <button
                            key={b.code}
                            onClick={() => {
                                onSelect(b.code);
                                onClose();
                            }}
                            className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-white/10 transition-colors group"
                        >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-gray-400 group-hover:text-orange-400 transition-colors shrink-0">
                                <TbFolder className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-white leading-tight">{b.code}</p>
                                <p className="text-xs text-gray-400">{b.name}</p>
                            </div>
                        </button>
                    ))}
                    {filtered.length === 0 && (
                        <p className="text-center text-sm text-gray-500 py-4">ไม่พบสาขา</p>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ─── Mock contract data ─────────────────────────────────────────────── */
const MOCK_CONTRACTS = [
    {
        id: 'CON-2024-001',
        contractNo: 'CON-2024-001',
        chassisNo: 'MRH-0001',
        customerName: 'สมชาย ใจดี',
        branch: '01',
        month: '05',
        year: '2024',
        status: 'completed',
        purchaseCost: 500000,
        financingCost: 15000,
        giftCost: 5000,
        serviceCost: 2000,
        otherCost: 1000,
        revenueSale: 600000,
        revenueInterest: 5000,
        revenuePenalty: 0,
        revenueCollection: 0,
        revenueRegistration: 2500,
        revenueInsurance: 3000,
        revenuePromotion: 1000,
        revenueOther: 0,
    },
    {
        id: 'CON-2024-002',
        contractNo: 'CON-2024-002',
        chassisNo: 'MRH-0002',
        customerName: 'สมหญิง รักดี',
        branch: '02',
        month: '05',
        year: '2024',
        status: 'pending',
        purchaseCost: 450000,
        financingCost: 10000,
        giftCost: 3000,
        serviceCost: 1500,
        otherCost: 500,
        revenueSale: 550000,
        revenueInterest: 4000,
        revenuePenalty: 1000,
        revenueCollection: 500,
        revenueRegistration: 2000,
        revenueInsurance: 2500,
        revenuePromotion: 800,
        revenueOther: 0,
    },
];

/* ─── Contract Picker Modal ──────────────────────────────────────────── */
function ContractPickerModal({
    open,
    onClose,
    onSelect,
}: {
    open: boolean;
    onClose: () => void;
    onSelect: (contract: typeof MOCK_CONTRACTS[0]) => void;
}) {
    const [search, setSearch] = useState('');
    if (!open) return null;

    const filtered = MOCK_CONTRACTS.filter(
        (c) =>
            c.contractNo.toLowerCase().includes(search.toLowerCase()) ||
            c.chassisNo.toLowerCase().includes(search.toLowerCase()) ||
            c.customerName.toLowerCase().includes(search.toLowerCase()),
    );

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.55)' }}
            onClick={onClose}
        >
            <div
                className="w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"
                style={{ background: '#1a1a2e' }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center gap-3 px-6 py-5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500 text-white shadow">
                        <TbFileText className="h-5 w-5" />
                    </span>
                    <p className="text-base font-semibold text-white flex-1">เลือกเลขที่สัญญา</p>
                    <button
                        onClick={onClose}
                        className="h-8 w-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        <TbX className="h-4 w-4" />
                    </button>
                </div>

                {/* Search */}
                <div className="px-6 pb-4">
                    <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2.5">
                        <TbSearch className="h-4 w-4 text-gray-400 shrink-0" />
                        <input
                            autoFocus
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาสัญญา, ตัวถัง, ลูกค้า..."
                            className="flex-1 bg-transparent text-sm text-white placeholder-gray-400 outline-none"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="px-4 pb-6 space-y-1 max-h-72 overflow-y-auto">
                    {filtered.map((c) => (
                        <button
                            key={c.contractNo}
                            onClick={() => {
                                onSelect(c);
                                onClose();
                            }}
                            className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-white/10 transition-colors group"
                        >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-gray-400 group-hover:text-orange-400 transition-colors shrink-0">
                                <TbFileText className="h-4 w-4" />
                            </span>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white leading-tight truncate">{c.contractNo}</p>
                                <p className="text-xs text-gray-400 truncate">{c.chassisNo} • {c.customerName}</p>
                            </div>
                        </button>
                    ))}
                    {filtered.length === 0 && (
                        <p className="text-center text-sm text-gray-500 py-4">ไม่พบสัญญา</p>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ─── Thai month names ───────────────────────────────────────────────── */
const THAI_MONTHS = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

/* ─── MonthYearPicker ────────────────────────────────────────────────── */
function MonthYearPicker({
    month,
    year,
    onChangeMonth,
    onChangeYear,
}: {
    month: string;
    year: string;
    onChangeMonth: (m: string) => void;
    onChangeYear: (y: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const [pickerYear, setPickerYear] = useState(() => {
        const y = parseInt(year);
        return isNaN(y) ? new Date().getFullYear() : y;
    });
    const ref = useRef<HTMLDivElement>(null);

    // close on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const selectedMonthIdx = month ? parseInt(month) - 1 : -1;
    const displayText =
        month && year
            ? `${THAI_MONTHS[selectedMonthIdx] ?? month} ${year}`
            : month
              ? THAI_MONTHS[selectedMonthIdx] ?? month
              : '';

    return (
        <div ref={ref} className="relative col-span-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500 text-white">
                    <TbCalendarMonth className="h-3 w-3" />
                </span>
                ประจำเดือน / ปี
            </label>
            <div className="flex">
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="h-12 w-full rounded-l-xl border border-gray-300 border-r-0 bg-slate-50 px-4 text-left text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 flex items-center justify-between"
                >
                    <span className={displayText ? 'text-gray-900 font-semibold' : 'text-gray-400'}>
                        {displayText || 'เลือกเดือน / ปี'}
                    </span>
                    <TbCalendar className="h-4 w-4 text-gray-400" />
                </button>
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="h-12 w-12 shrink-0 rounded-r-xl bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors shadow-sm"
                >
                    <TbCalendarMonth className="h-5 w-5" />
                </button>
            </div>

            {open && (
                <div className="absolute top-full left-0 z-40 mt-2 w-72 rounded-2xl bg-white border border-gray-200 shadow-xl p-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Year navigation */}
                    <div className="flex items-center justify-between mb-3">
                        <button
                            type="button"
                            onClick={() => setPickerYear((y) => y - 1)}
                            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-orange-50 text-gray-500 hover:text-orange-600 transition-colors"
                        >
                            <TbChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="text-sm font-bold text-gray-800 tabular-nums">{pickerYear}</span>
                        <button
                            type="button"
                            onClick={() => setPickerYear((y) => y + 1)}
                            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-orange-50 text-gray-500 hover:text-orange-600 transition-colors"
                        >
                            <TbChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Month grid */}
                    <div className="grid grid-cols-3 gap-1.5">
                        {THAI_MONTHS.map((name, idx) => {
                            const isSelected = selectedMonthIdx === idx && parseInt(year) === pickerYear;
                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => {
                                        const mm = String(idx + 1).padStart(2, '0');
                                        onChangeMonth(mm);
                                        onChangeYear(String(pickerYear));
                                        setOpen(false);
                                    }}
                                    className={`py-2.5 rounded-xl text-xs font-semibold transition-all ${
                                        isSelected
                                            ? 'bg-orange-500 text-white shadow-md shadow-orange-500/30'
                                            : 'text-gray-700 hover:bg-orange-50 hover:text-orange-700'
                                    }`}
                                >
                                    {name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

const defaultForm = {
    branch: '',
    contractNo: '',
    chassisNo: '',
    customerName: '',
    month: '',
    year: '',
    purchaseCost: 0,
    financingCost: 0,
    giftCost: 0,
    serviceCost: 0,
    otherCost: 0,
    revenueSale: 0,
    revenueInterest: 0,
    revenuePenalty: 0,
    revenueCollection: 0,
    revenueRegistration: 0,
    revenueInsurance: 0,
    revenuePromotion: 0,
    revenueOther: 0,
};

type MonthlyIncomeForm = typeof defaultForm;

const formatCurrency = (value: number) => value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MonthlyIncomeRecordPage = () => {
    const [form, setForm] = useState<MonthlyIncomeForm>({ ...defaultForm });
    const [branchPickerOpen, setBranchPickerOpen] = useState(false);
    const [contractPickerOpen, setContractPickerOpen] = useState(false);
    const [inquiryOpen, setInquiryOpen] = useState(false);
    const [inquirySearchField, setInquirySearchField] = useState('contractNo');
    const [inquirySearchTerm, setInquirySearchTerm] = useState('');

    const filteredInquiryData = useMemo(() => {
        if (!inquirySearchTerm) return MOCK_CONTRACTS;
        return MOCK_CONTRACTS.filter((c) => {
            const term = inquirySearchTerm.toLowerCase();
            const val = c[inquirySearchField as keyof typeof c];
            return String(val || '').toLowerCase().includes(term);
        });
    }, [inquirySearchTerm, inquirySearchField]);

    const handleSelectContract = (c: typeof MOCK_CONTRACTS[0]) => {
        setForm((prev) => ({
            ...prev,
            contractNo: c.contractNo,
            chassisNo: c.chassisNo,
            customerName: c.customerName,
            purchaseCost: c.purchaseCost,
            financingCost: c.financingCost,
            giftCost: c.giftCost,
            serviceCost: c.serviceCost,
            otherCost: c.otherCost,
            revenueSale: c.revenueSale,
            revenueInterest: c.revenueInterest,
            revenuePenalty: c.revenuePenalty,
            revenueCollection: c.revenueCollection,
            revenueRegistration: c.revenueRegistration,
            revenueInsurance: c.revenueInsurance,
            revenuePromotion: c.revenuePromotion,
            revenueOther: c.revenueOther,
        }));
    };

    const totalCost = useMemo(
        () => form.purchaseCost + form.financingCost + form.giftCost + form.serviceCost + form.otherCost,
        [form],
    );

    const totalRevenue = useMemo(
        () => form.revenueSale + form.revenueInterest + form.revenuePenalty + form.revenueCollection + form.revenueRegistration + form.revenueInsurance + form.revenuePromotion + form.revenueOther,
        [form],
    );

    const handleChange = (key: keyof MonthlyIncomeForm, value: string | number) => {
        setForm((prev) => ({
            ...prev,
            [key]: typeof value === 'string' && key !== 'month' && key !== 'year' && key !== 'branch' && key !== 'contractNo' && key !== 'chassisNo' && key !== 'customerName' ? Number(value) : value,
        }));
    };

    const handleSave = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReset = () => {
        setForm({ ...defaultForm });
    };

    const handleInquiry = () => {
        setInquiryOpen(true);
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20 print:bg-white">
            <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">
                <StickyFormHeader
                    title="บันทึกสรุปรายได้ประจำเดือนรายสัญญา"
                    icon={TbReceipt}
                    onBack={() => window.history.back()}
                    onSave={handleSave}
                    onNew={handleReset}
                    onInquiry={handleInquiry}
                    recorderName={'-'}
                    recordDate={form.month && form.year ? `${form.month}/${form.year}` : undefined}
                    docNo={form.contractNo || '--'}
                    docLabel="Contract No."
                    saveLabel="บันทึก"
                />

                <div className="space-y-8">
                    <div className="grid gap-6">
                        <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-orange-50 p-4 text-sm text-orange-800">
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">
                                <TbFolder className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="font-semibold">ข้อมูลสัญญา</p>
                                <p className="text-xs text-orange-700/80">กรอกข้อมูลบันทึกสัญญาก่อนพิมพ์การ์ด</p>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-[1.8fr_0.9fr_0.9fr_1.8fr_1.2fr]">
                            {/* รหัสสาขา */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500 text-white">
                                        <TbFolder className="h-3 w-3" />
                                    </span>
                                    รหัสสาขา
                                </label>
                                <div className="flex">
                                    <input
                                        readOnly
                                        value={form.branch}
                                        onClick={() => setBranchPickerOpen(true)}
                                        className="h-12 w-full cursor-pointer rounded-l-xl border border-gray-300 border-r-0 bg-slate-50 px-4 text-sm font-semibold text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        placeholder="รหัสสาขา"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setBranchPickerOpen(true)}
                                        className="h-12 w-12 shrink-0 rounded-r-xl bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors shadow-sm"
                                    >
                                        <TbFolder className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* ประจำเดือน / ปี — calendar picker */}
                            <MonthYearPicker
                                month={form.month}
                                year={form.year}
                                onChangeMonth={(m) => handleChange('month', m)}
                                onChangeYear={(y) => handleChange('year', y)}
                            />

                            {/* เลขที่สัญญา */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500 text-white">
                                        <TbFileText className="h-3 w-3" />
                                    </span>
                                    เลขที่สัญญา
                                </label>
                                <div className="flex">
                                    <input
                                        value={form.contractNo}
                                        onChange={(e) => handleChange('contractNo', e.target.value)}
                                        className="h-12 w-full rounded-l-xl border border-gray-300 border-r-0 bg-slate-50 px-4 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        placeholder="เลขที่สัญญา"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setContractPickerOpen(true)}
                                        className="h-12 w-12 shrink-0 rounded-r-xl bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors shadow-sm"
                                    >
                                        <TbFolder className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* เลขตัวถัง */}
                            <div className="space-y-1.5">
                                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-orange-500 text-white">
                                        <TbCar className="h-3 w-3" />
                                    </span>
                                    เลขตัวถัง
                                </label>
                                <input
                                    value={form.chassisNo}
                                    onChange={(e) => handleChange('chassisNo', e.target.value)}
                                    className="h-12 w-full rounded-xl border border-gray-300 bg-slate-50 px-4 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                    placeholder="เลขตัวถัง"
                                />
                            </div>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-2">
                            <div className="space-y-4 rounded-3xl border border-gray-200 bg-slate-50 p-4">
                                <div className="grid gap-3">
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ต้นทุนซื้อรถ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.purchaseCost}
                                            onChange={(e) => handleChange('purchaseCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-amber-50 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ดอกเบี้ยจอดรถ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.financingCost}
                                            onChange={(e) => handleChange('financingCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ต้นทุนของแถม</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.giftCost}
                                            onChange={(e) => handleChange('giftCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ต้นทุนการดำเนินการ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.serviceCost}
                                            onChange={(e) => handleChange('serviceCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-amber-50 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">ค่าใช้จ่ายอื่นๆ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.otherCost}
                                            onChange={(e) => handleChange('otherCost', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                                <div className="rounded-3xl border border-gray-200 bg-white p-4">
                                    <div className="grid gap-2 text-sm text-gray-700">
                                        <div className="flex items-center justify-between">
                                            <span>รวมต้นทุน</span>
                                            <span className="font-semibold">฿{formatCurrency(totalCost)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 rounded-3xl border border-gray-200 bg-slate-50 p-4">
                                <div className="grid gap-3">
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้จากการขายรถ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueSale}
                                            onChange={(e) => handleChange('revenueSale', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-amber-50 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้จากดอกเบี้ยค้างจ่าย</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueInterest}
                                            onChange={(e) => handleChange('revenueInterest', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้จากเบี้ยปรับ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenuePenalty}
                                            onChange={(e) => handleChange('revenuePenalty', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้ค่าติดตามหนี้</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueCollection}
                                            onChange={(e) => handleChange('revenueCollection', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-amber-50 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้ค่าทะเบียน</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueRegistration}
                                            onChange={(e) => handleChange('revenueRegistration', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้ค่าคอมประกันภัย</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueInsurance}
                                            onChange={(e) => handleChange('revenueInsurance', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้ค่าคอม พรบ.</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenuePromotion}
                                            onChange={(e) => handleChange('revenuePromotion', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr] items-center">
                                        <div className="text-sm text-gray-700">รายได้อื่นๆ</div>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={form.revenueOther}
                                            onChange={(e) => handleChange('revenueOther', e.target.value)}
                                            className="h-12 w-full rounded-xl border border-gray-300 bg-slate-100 px-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                                <div className="rounded-3xl border border-gray-200 bg-white p-4">
                                    <div className="grid gap-2 text-sm text-gray-700">
                                        <div className="flex items-center justify-between">
                                            <span>รวมรายได้</span>
                                            <span className="font-semibold">฿{formatCurrency(totalRevenue)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex flex-wrap gap-3">
                                <Button type="button" onClick={() => window.print()} className="w-full sm:w-auto bg-pink-500 hover:bg-pink-600 text-white">
                                    <TbPrinter className="mr-2 h-4 w-4" /> พิมพ์การ์ด
                                </Button>
                            </div>
                            <div className="rounded-3xl border border-gray-200 bg-slate-50 p-4 text-sm text-gray-700">
                                <div className="flex items-center justify-between font-semibold text-gray-900">
                                    <span>รวมทั้งสิ้น (กำไร/ขาดทุน)</span>
                                    <span>฿{formatCurrency(totalRevenue - totalCost)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

            {inquiryOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setInquiryOpen(false)} />
                    <div className="relative z-10 w-full max-w-[1200px] max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex justify-end mb-3 shrink-0">
                            <button
                                onClick={() => setInquiryOpen(false)}
                                className="h-10 w-10 rounded-full bg-white shadow flex items-center justify-center text-gray-700 hover:bg-gray-50 hover:text-red-500 transition-colors"
                            >
                                <TbX className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="overflow-auto rounded-3xl shadow-2xl bg-white flex-1">
                            <DashboardMainTable
                                title="รายการสอบถามสัญญา"
                                icon={TbSearch}
                                headerActions={
                                    <div className="flex items-center gap-2">
                                        <select
                                            value={inquirySearchField}
                                            onChange={(e) => setInquirySearchField(e.target.value)}
                                            className="h-10 rounded-xl border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        >
                                            <option value="branch">สาขา</option>
                                            <option value="year">ปี</option>
                                            <option value="month">เดือน</option>
                                            <option value="contractNo">เลขสัญญา</option>
                                            <option value="chassisNo">เลขตัวถัง</option>
                                        </select>
                                        <input
                                            type="text"
                                            value={inquirySearchTerm}
                                            onChange={(e) => setInquirySearchTerm(e.target.value)}
                                            placeholder="ค้นหา..."
                                            className="h-10 rounded-xl border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
                                        />
                                    </div>
                                }
                                data={filteredInquiryData}
                                onRowClick={(item) => {
                                    handleSelectContract(item as any);
                                    setInquiryOpen(false);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                columns={[
                                    {
                                        header: 'เลขที่สัญญา',
                                        key: 'contractNo',
                                        render: (item) => <span className="font-semibold text-orange-600">{item.contractNo}</span>,
                                    },
                                    {
                                        header: 'สาขา',
                                        key: 'branch',
                                        render: (item) => <span className="text-gray-900 font-medium">{item.branch}</span>,
                                    },
                                    {
                                        header: 'ด/ป',
                                        key: 'month',
                                        render: (item) => <span className="text-gray-900 font-medium">{item.month}/{item.year}</span>,
                                    },
                                    {
                                        header: 'ชื่อลูกค้า',
                                        key: 'customerName',
                                        render: (item) => <span className="text-gray-900">{item.customerName}</span>,
                                    },
                                    {
                                        header: 'เลขตัวถัง',
                                        key: 'chassisNo',
                                        render: (item) => <span className="text-gray-900">{item.chassisNo}</span>,
                                    },
                                    {
                                        header: 'ยอดขาย',
                                        align: 'right',
                                        render: (item) => <span className="font-semibold tabular-nums text-gray-900">฿{item.revenueSale.toLocaleString()}</span>,
                                    },
                                    {
                                        header: 'สถานะ',
                                        align: 'center',
                                        render: (item) => <StatusBadge status={item.status as any} />,
                                    },
                                ]}
                            />
                        </div>
                    </div>
                </div>
            )}

            <BranchPickerModal
                open={branchPickerOpen}
                onClose={() => setBranchPickerOpen(false)}
                onSelect={(code) => handleChange('branch', code)}
            />
            <ContractPickerModal
                open={contractPickerOpen}
                onClose={() => setContractPickerOpen(false)}
                onSelect={handleSelectContract}
            />
                </div>
            </div>
        </div>
    );
};

export default MonthlyIncomeRecordPage;
