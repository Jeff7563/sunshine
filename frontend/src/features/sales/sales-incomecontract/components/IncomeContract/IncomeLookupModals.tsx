import { useState, useRef, useEffect } from 'react';
import { TbFolder, TbSearch, TbX, TbFileText, TbCalendarMonth, TbChevronLeft, TbChevronRight } from 'react-icons/tb';
import { contracts } from './IncomeContractConstants';
import { useSetupWarehouse } from '@/regionAPI/st/st_warehouses/queries';

export function BranchPickerModal({
    open,
    onClose,
    onSelect,
}: {
    open: boolean;
    onClose: () => void;
    onSelect: (code: string) => void;
}) {
    const { items: warehouses } = useSetupWarehouse();
    const [search, setSearch] = useState('');
    if (!open) return null;

    const filtered = (warehouses || []).filter(
        (w) =>
            (w.warehouse_code && w.warehouse_code.toLowerCase().includes(search.toLowerCase())) ||
            (w.warehouse_name && w.warehouse_name.toLowerCase().includes(search.toLowerCase())) ||
            (w.branch_name && w.branch_name.toLowerCase().includes(search.toLowerCase())),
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
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-500 text-primary-text shadow">
                        <TbFolder className="h-5 w-5" />
                    </span>
                    <p className="text-base font-semibold text-white flex-1">เลือกคลังสินค้า / สาขา</p>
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
                            placeholder="ค้นหาคลังสินค้าหรือสาขา..."
                            className="flex-1 bg-transparent text-sm text-white placeholder-gray-400 outline-none"
                        />
                    </div>
                </div>

                {/* List */}
                <div className="px-4 pb-6 space-y-1 max-h-72 overflow-y-auto">
                    {filtered.map((w) => (
                        <button
                            key={w.id}
                            onClick={() => {
                                onSelect(w.warehouse_code);
                                onClose();
                            }}
                            className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-white/10 transition-colors group"
                        >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-gray-400 group-hover:text-primary-400 transition-colors shrink-0">
                                <TbFolder className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-white group-hover:text-primary-400 transition-colors">
                                    {w.warehouse_name}
                                </p>
                                <p className="text-xs text-gray-400">รหัสคลัง: {w.warehouse_code} {w.branch_name ? `(${w.branch_name})` : ''}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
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
        <div ref={ref} className="relative w-full">
            <div className="flex h-[42px] rounded-xl overflow-hidden border border-gray-200 focus-within:border-primary-500 bg-white shadow-sm">
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="w-full px-4 py-2.5 text-sm font-semibold outline-none truncate transition-all bg-transparent cursor-pointer text-gray-800 text-left flex justify-between items-center"
                >
                    <span className={displayText ? 'text-gray-800' : 'text-gray-400 font-normal'}>
                        {displayText || 'เลือกเดือน / ปี'}
                    </span>
                </button>
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="w-12 flex items-center justify-center shrink-0 transition-colors bg-primary-500 text-primary-text hover:bg-primary-600 active:bg-primary-700 cursor-pointer"
                >
                    <TbCalendarMonth size={20} />
                </button>
            </div>

            {open && (
                <div className="absolute top-full left-0 z-40 mt-2 w-72 rounded-2xl bg-white border border-gray-200 shadow-xl p-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Year navigation */}
                    <div className="flex items-center justify-between mb-3">
                        <button
                            type="button"
                            onClick={() => setPickerYear((y) => y - 1)}
                            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-primary-50 text-gray-500 hover:text-primary-600 transition-colors"
                        >
                            <TbChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="text-sm font-bold text-gray-800 tabular-nums">{pickerYear}</span>
                        <button
                            type="button"
                            onClick={() => setPickerYear((y) => y + 1)}
                            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-primary-50 text-gray-500 hover:text-primary-600 transition-colors"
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
                                            ? 'bg-primary-500 text-white shadow-md shadow-primary-500/30'
                                            : 'text-gray-700 hover:bg-primary-50 hover:text-primary-700'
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

    const filtered = contracts.filter(
        (c: any) =>
            c.contractNo.toLowerCase().includes(search.toLowerCase()) ||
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
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-500 text-primary-text shadow">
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
                            key={c.contractNo}
                            onClick={() => {
                                onSelect(c.contractNo);
                                onClose();
                            }}
                            className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-left hover:bg-white/10 transition-colors group"
                        >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-gray-400 group-hover:text-primary-400 transition-colors shrink-0">
                                <TbFileText className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold text-white group-hover:text-primary-400 transition-colors">
                                    {c.customerName}
                                </p>
                                <p className="text-xs text-gray-400">เลขที่สัญญา: {c.contractNo}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
