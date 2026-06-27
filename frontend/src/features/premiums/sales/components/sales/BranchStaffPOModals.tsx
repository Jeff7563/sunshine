/**
 * รวมหน้าต่าง Pop-up (Modals) สำหรับการขาย
 * ประกอบด้วย: ค้นหาสาขา, ค้นหาพนักงาน และค้นหาเลขที่ P/O
 */
import React from 'react';
import { TbX, TbSearch, TbFolder, TbUser, TbFileText } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
}

// --- 1. Branch Modal ---
interface BranchModalProps extends ModalProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    branches: any[];
    onSelect: (branch: any) => void;
}

export const BranchModal: React.FC<BranchModalProps> = ({
    isOpen, onClose, searchQuery, setSearchQuery, branches, onSelect
}) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-4 sm:p-6 lg:p-8 bg-[#1a1a1a] flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center items-center text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#2a2a2a] rounded-2xl flex items-center justify-center text-primary-500 border border-primary-500/20">
                            <TbFolder size={24} />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-xl font-bold tracking-tight text-white">เลือกสาขาที่รับสินค้า</SectionTitle>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={24} />
                    </button>
                </div>
                <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
                    <div className="relative">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                        <input 
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-inner" 
                            placeholder="ค้นหาสาขา..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {branches.filter(b => b.code.toLowerCase().includes(searchQuery.toLowerCase()) || b.name.toLowerCase().includes(searchQuery.toLowerCase())).map((b, i) => (
                            <button 
                                key={i}
                                onClick={() => { onSelect(b); onClose(); }}
                                className="w-full flex items-center justify-between p-4 bg-white hover:bg-primary-50 border border-slate-100 hover:border-primary-200 rounded-2xl transition-all group text-left"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary-500 group-hover:border-primary-100 shadow-sm transition-all">
                                        <TbFolder size={20} />
                                    </div>
                                    <div>
                                        <BodyText className="text-sm font-medium text-slate-800 group-hover:text-primary-600 transition-colors">{b.code}</BodyText>
                                        <BodyText className="text-[11px] font-medium text-slate-400 mt-0.5">{b.name}</BodyText>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 2. Staff Modal ---
interface StaffModalProps extends ModalProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    staffs: any[];
    onSelect: (staff: any) => void;
}

export const StaffModal: React.FC<StaffModalProps> = ({
    isOpen, onClose, searchQuery, setSearchQuery, staffs, onSelect
}) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-4 sm:p-6 lg:p-8 bg-[#1a1a1a] flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center items-center text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#2a2a2a] rounded-2xl flex items-center justify-center text-primary-500 border border-primary-500/20">
                            <TbUser size={24} />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-xl font-bold tracking-tight text-white">เลือกพนักงานขาย / ผู้ทำรายการ</SectionTitle>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={24} />
                    </button>
                </div>
                <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
                    <div className="relative">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                        <input 
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-inner" 
                            placeholder="ค้นหาพนักงาน..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {staffs.filter(s => s.code.toLowerCase().includes(searchQuery.toLowerCase()) || s.name.toLowerCase().includes(searchQuery.toLowerCase())).map((s, i) => (
                            <button 
                                key={i}
                                onClick={() => { onSelect(s); onClose(); }}
                                className="w-full flex items-center justify-between p-4 bg-white hover:bg-primary-50 border border-slate-100 hover:border-primary-200 rounded-2xl transition-all group text-left"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary-500 group-hover:border-primary-100 shadow-sm transition-all">
                                        <TbUser size={20} />
                                    </div>
                                    <div>
                                        <BodyText className="text-sm font-medium text-slate-800 group-hover:text-primary-600 transition-colors">{s.code}</BodyText>
                                        <BodyText className="text-[11px] font-medium text-slate-400 mt-0.5">{s.name}</BodyText>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 3. PO Modal ---
interface POModalProps extends ModalProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    poNumbers: any[];
    onSelect: (po: any) => void;
}

export const POModal: React.FC<POModalProps> = ({
    isOpen, onClose, searchQuery, setSearchQuery, poNumbers, onSelect
}) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[125] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-4 sm:p-6 lg:p-8 bg-[#1a1a1a] flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center items-center text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#2a2a2a] rounded-2xl flex items-center justify-center text-primary-500 border border-primary-500/20">
                            <TbFileText size={24} />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-xl font-bold tracking-tight text-white">เลือกเลขที่ใบสั่งซื้อ (P/O)</SectionTitle>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={24} />
                    </button>
                </div>
                <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
                    <div className="relative">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                        <input 
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-inner" 
                            placeholder="ค้นหาเลขที่ P/O..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {poNumbers.filter(po => po.no.toLowerCase().includes(searchQuery.toLowerCase()) || po.supplier.toLowerCase().includes(searchQuery.toLowerCase())).map((po, i) => (
                            <button 
                                key={i}
                                onClick={() => { onSelect(po); onClose(); }}
                                className="w-full flex items-center justify-between p-5 bg-white hover:bg-primary-50 border border-slate-100 hover:border-primary-200 rounded-2xl transition-all group text-left"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary-500 group-hover:border-primary-100 shadow-sm transition-all">
                                        <TbFileText size={20} />
                                    </div>
                                    <div>
                                        <BodyText className="text-sm font-medium text-slate-800 group-hover:text-primary-600 transition-colors">{po.no}</BodyText>
                                        <BodyText className="text-[11px] font-medium text-slate-400 mt-0.5">{po.supplier} • {po.date}</BodyText>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <BodyText className="text-sm font-medium text-slate-700 group-hover:text-primary-600">฿{po.amount.toLocaleString()}</BodyText>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${po.status === 'รอรับสินค้า' ? 'bg-primary-100 text-primary-600' : 'bg-amber-100 text-amber-600'}`}>{po.status}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};