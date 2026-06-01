import React, { useState, useMemo, useRef, useEffect } from 'react';
import { TbFolder, TbSearch, TbX, TbFileText, TbCalendarMonth, TbCalendar, TbChevronLeft, TbChevronRight } from 'react-icons/tb';
import { MOCK_CONTRACTS } from './IncomeContractConstants';

export const MOCK_BRANCHES = [
    { code: '01', name: 'สำนักงานใหญ่' },
    { code: '02', name: 'สาขารัชดาภิเษก' },
    { code: '03', name: 'สาขาบางนา' },
    { code: 'RT', name: 'สาขา RT (Retail)' },
];
export function BranchPickerModal({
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
                                <p className="text-sm font-semibold text-white group-hover:text-orange-400 transition-colors">
                                    {b.name}
                                </p>
                                <p className="text-xs text-gray-400">รหัสสาขา: {b.code}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

export const THAI_MONTHS = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

export function MonthYearPicker({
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

export function ContractPickerModal({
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

    const filtered = MOCK_CONTRACTS.filter(
        (c) =>
            c.code.toLowerCase().includes(search.toLowerCase()) ||
            c.name.toLowerCase().includes(search.toLowerCase()),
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
                    <p className="text-base font-semibold text-white flex-1">เลือกประเภทสัญญา</p>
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
                            placeholder="ค้นหาสัญญา..."
                            className="flex-1 bg-transparent text-sm text-white placeholder-gray-400 outline-none"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="px-4 pb-6 space-y-1 max-h-72 overflow-y-auto">
                    {filtered.map((c) => (
                        <button
                            key={c.code}
                            onClick={() => {
                                onSelect(c.code);
                                onClose();
                            }}
                            className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-white/10 transition-colors group"
                        >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-gray-400 group-hover:text-orange-400 transition-colors shrink-0">
                                <TbFileText className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-white group-hover:text-orange-400 transition-colors">
                                    {c.name}
                                </p>
                                <p className="text-xs text-gray-400">รหัส: {c.code}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
