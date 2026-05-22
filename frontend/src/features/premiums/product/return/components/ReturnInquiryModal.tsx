import React from 'react';
import { TbArrowBackUp, TbX, TbSearch } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface ReturnRecord {
    id: number;
    docNo: string;
    date: string;
    time: string;
    itemCode: string;
    itemName: string;
    invoiceNo: string;
    returnQty: number;
    amount: number;
    status: string;
    customerName?: string;
}

interface ReturnInquiryModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    searchType: string;
    setSearchType: (val: string) => void;
    records: ReturnRecord[];
    onSelect: (record: ReturnRecord) => void;
}

const ReturnInquiryModal: React.FC<ReturnInquiryModalProps> = ({
    isOpen,
    onClose,
    searchQuery,
    setSearchQuery,
    searchType,
    setSearchType,
    records,
    onSelect
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-6xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 text-left">
                {/* Dark Header */}
                <div className="flex items-center justify-between px-10 py-8 bg-slate-900">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 flex items-center justify-center bg-slate-800 rounded-2xl border border-orange-500/30 shadow-inner">
                            <TbArrowBackUp size={28} className="text-orange-500" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white tracking-tight uppercase">สอบถามรายการใบรับคืน</h3>
                            <BodyText className="text-[10px] text-slate-500 mt-1 font-black uppercase tracking-widest">Inquiry Return & Exchange Documents</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                        <TbX size={24} />
                    </button>
                </div>
                
                <div className="h-1.5 bg-orange-500" />

                <div className="p-0 bg-white">
                    {/* Search Row */}
                    <div className="flex flex-col md:flex-row items-center gap-6 px-10 py-8 border-b border-slate-50 bg-slate-50/30">
                        <div className="flex items-center gap-4 shrink-0">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ค้นหาตาม</span>
                            <select 
                                className="h-12 px-6 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[200px] transition-all"
                                value={searchType}
                                onChange={(e) => setSearchType(e.target.value)}
                            >
                                <option value="docNo">เลขที่ใบรับคืน</option>
                                <option value="date">วันที่และเวลา</option>
                                <option value="customer">ชื่อลูกค้า</option>
                            </select>
                        </div>
                        <div className="flex-1 relative group w-full">
                            <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-orange-500 transition-colors" size={22} />
                            <input 
                                autoFocus
                                className="w-full h-12 pl-14 pr-6 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                placeholder="ระบุคำค้นหาที่ต้องการ..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="h-12 px-10 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all flex items-center gap-3 shadow-xl shadow-slate-100 active:scale-95 shrink-0">
                            <TbSearch size={20} /> ค้นหา
                        </button>
                    </div>

                    <div className="overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-white text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
                                <tr className="divide-x divide-slate-50">
                                    <th className="px-8 py-6 w-24 text-center">ลำดับ</th>
                                    <th className={`px-8 py-6 ${searchType === 'docNo' ? 'bg-orange-50/40 text-orange-600' : ''}`}>เลขที่ใบรับคืน</th>
                                    <th className={`px-8 py-6 ${searchType === 'date' ? 'bg-orange-50/40 text-orange-600' : ''}`}>วันที่และเวลา</th>
                                    <th className={`px-8 py-6 ${searchType === 'customer' ? 'bg-orange-50/40 text-orange-600' : ''}`}>รายชื่อลูกค้า</th>
                                    <th className="px-8 py-6 text-right">ยอดเงินรวม</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                {records.filter(r => 
                                    r.docNo.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                    (r.customerName && r.customerName.toLowerCase().includes(searchQuery.toLowerCase()))
                                ).map((p, index) => (
                                    <tr 
                                        key={index} 
                                        className="hover:bg-orange-50/30 transition-all cursor-pointer group divide-x divide-slate-50" 
                                        onDoubleClick={() => onSelect(p)}
                                    >
                                        <td className="px-8 py-6 text-center text-slate-300 font-black">{index + 1}</td>
                                        <td className={`px-8 py-6 font-black ${searchType === 'docNo' ? 'text-orange-600 underline' : 'text-slate-800'}`}>{p.docNo}</td>
                                        <td className={`px-8 py-6 ${searchType === 'date' ? 'text-orange-600' : 'text-slate-500'}`}>
                                            <div className="flex flex-col">
                                                <span>{p.date}</span>
                                                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{p.time}</span>
                                            </div>
                                        </td>
                                        <td className={`px-8 py-6 font-bold ${searchType === 'customer' ? 'text-orange-600' : 'text-slate-800'}`}>สาวมข. ผมททอง</td>
                                        <td className="px-8 py-6 text-right font-black text-slate-900 text-lg tracking-tight">฿{p.amount.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-center px-10 py-8 border-t border-slate-50 bg-slate-50/20 gap-6">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                                {records.length} รายการที่พบ — <span className="text-orange-400 italic">Double-click to select</span>
                            </span>
                        </div>
                        <div className="flex gap-4 w-full sm:w-auto">
                            <button onClick={onClose} className="flex-1 sm:flex-none px-8 py-4 text-xs font-black text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                            <button 
                                onClick={onClose}
                                className="flex-1 sm:flex-none px-12 py-4 bg-orange-600 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-orange-700 transition-all active:scale-95 shadow-xl shadow-orange-100"
                            >
                                ตกลง
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReturnInquiryModal;
