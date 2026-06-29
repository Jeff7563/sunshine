import { SectionTitle } from '@/components';
/**
 * Modal สอบถามเอกสาร — ธีมมาตรฐานพรีเมียม (dark header + orange accent)
 */
import React, { useMemo } from 'react';
import type { IconType } from 'react-icons';
import { TbSearch, TbX } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

export interface InquirySearchOption {
    value: string;
    label: string;
}

export interface InquiryTableColumn<T> {
    id: string;
    header: string;
    align?: 'left' | 'center' | 'right';
    /** ไฮไลต์คอลัมน์เมื่อ searchType ตรงกับค่านี้ */
    highlightWhen?: string;
    render: (row: T, index: number) => React.ReactNode;
}

export interface PremiumsInquiryModalProps<T> {
    isOpen?: boolean;
    onClose: () => void;
    icon: IconType;
    title: string;
    subtitle?: string;
    searchType: string;
    setSearchType: (value: string) => void;
    searchOptions: InquirySearchOption[];
    searchQuery: string;
    setSearchQuery: (value: string) => void;
    records: T[];
    columns: InquiryTableColumn<T>[];
    onRowSelect: (row: T) => void;
    filterRecord?: (row: T, query: string) => boolean;
    headerActions?: React.ReactNode;
    zIndexClass?: string;
}

function PremiumsInquiryModal<T>({
    isOpen = true,
    onClose,
    icon: Icon,
    title,
    subtitle,
    searchType,
    setSearchType,
    searchOptions,
    searchQuery,
    setSearchQuery,
    records,
    columns,
    onRowSelect,
    filterRecord,
    headerActions,
    zIndexClass = 'z-[110]',
}: PremiumsInquiryModalProps<T>) {
    const filtered = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return records;
        if (filterRecord) return records.filter(r => filterRecord(r, q));
        return records;
    }, [records, searchQuery, filterRecord]);

    if (!isOpen) return null;

    const cellAlign = (align?: string) => {
        if (align === 'center') return 'text-center';
        if (align === 'right') return 'text-right';
        return '';
    };

    return (
        <div className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-4 sm:p-6 lg:p-8`}>
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden text-left">
                <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40">
                            <Icon size={22} className="text-primary-500" />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-lg font-bold text-white tracking-tight">{title}</SectionTitle>
                            {subtitle && (
                                <BodyText className="text-[11px] text-slate-400 mt-0.5">{subtitle}</BodyText>
                            )}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition-colors p-1"
                        aria-label="ปิด"
                    >
                        <TbX size={22} />
                    </button>
                </div>
                <div className="h-[3px] bg-primary-500" />

                <div className="p-0 bg-white">
                    <div className="flex flex-wrap items-center gap-4 px-8 py-6 border-b border-slate-100">
                        <span className="text-sm font-bold text-slate-500 shrink-0">ค้นหาตาม</span>
                        <select
                            className="h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm min-w-[200px]"
                            value={searchType}
                            onChange={e => setSearchType(e.target.value)}
                        >
                            {searchOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                        <div className="flex-1 relative min-w-[200px]">
                            <TbSearch
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                size={20}
                            />
                            <input
                                autoFocus
                                className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-normal outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm transition-all"
                                placeholder="พิมพ์คำค้นหา..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button
                            type="button"
                            className="h-11 px-10 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3"
                        >
                            <TbSearch size={20} /> ค้นหา
                        </button>
                        {headerActions}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                <tr className="divide-x divide-slate-50">
                                    <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                    {columns.map(col => (
                                        <th
                                            key={col.id}
                                            className={`px-6 py-6 ${cellAlign(col.align)} ${
                                                searchType === col.highlightWhen
                                                    ? 'bg-primary-50/60 text-primary-600'
                                                    : ''
                                            }`}
                                        >
                                            {col.header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                {filtered.map((row, index) => (
                                    <tr
                                        key={index}
                                        className="hover:bg-slate-50 transition-colors cursor-pointer divide-x divide-slate-50"
                                        onDoubleClick={() => onRowSelect(row)}
                                    >
                                        <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                        {columns.map(col => (
                                            <td
                                                key={col.id}
                                                className={`px-6 py-5 ${cellAlign(col.align)} ${
                                                    searchType === col.highlightWhen
                                                        ? 'bg-primary-50/40 text-primary-600'
                                                        : ''
                                                }`}
                                            >
                                                {col.render(row, index)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                            {filtered.length} รายการ —{' '}
                            <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
                        </span>
                        <div className="flex gap-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest"
                            >
                                ยกเลิก
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-12 py-4 bg-primary-100 text-primary-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-primary-200 transition-all active:scale-95 shadow-sm"
                            >
                                ตกลง
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PremiumsInquiryModal;
