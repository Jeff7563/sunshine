import React from 'react';
import { TbPlus, TbSearch, TbTruckReturn, TbX } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface InquiryModalProps {
    onClose: () => void;
    inquirySearchType: string;
    setInquirySearchType: (val: string) => void;
    inquirySearch: string;
    setInquirySearch: (val: string) => void;
    onEdit: (record: any) => void;
    onNew: () => void;
    records: any[];
}

export const InquiryModal: React.FC<InquiryModalProps> = ({
    onClose,
    inquirySearchType,
    setInquirySearchType,
    inquirySearch,
    setInquirySearch,
    onEdit,
    onNew,
    records
}) => {
    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Dark Header */}
                <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                            <TbTruckReturn size={22} className="text-orange-500" />
                        </div>
                        <div className="flex flex-col">
                            <h3 className="text-lg font-bold text-white tracking-tight leading-none mb-1">สอบถามใบส่งคืนผู้จำหน่าย</h3>
                            <BodyText className="text-[10px] text-slate-500 font-black uppercase tracking-[0.1em]">Inquiry History Records</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1">
                        <TbX size={22} />
                    </button>
                </div>
                {/* Orange top-border line */}
                <div className="h-[3px] bg-orange-500" />

                <div className="p-0 bg-white text-left">
                    {/* Search Row */}
                    <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100">
                        <span className="text-sm font-bold text-slate-500 shrink-0">ค้นหาตาม</span>
                        <select 
                            className="h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[200px]"
                            value={inquirySearchType}
                            onChange={(e) => setInquirySearchType(e.target.value)}
                        >
                            <option value="docNo">เลขที่ใบส่งคืน</option>
                            <option value="date">วันที่ส่งคืน</option>
                            <option value="vendor">ผู้จำหน่าย</option>
                        </select>
                        <div className="flex-1 relative">
                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input 
                                autoFocus
                                className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                placeholder="พิมพ์คำค้นหา..." 
                                value={inquirySearch}
                                onChange={(e) => setInquirySearch(e.target.value)}
                            />
                        </div>
                        <button className="h-11 px-10 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3">
                            <TbSearch size={20} /> ค้นหา
                        </button>
                        <div className="w-px h-8 bg-slate-200 mx-2" />
                        <button 
                            onClick={onNew}
                            className="h-11 px-6 bg-orange-600 text-white rounded-xl text-sm font-bold hover:bg-orange-700 transition-all flex items-center gap-3 shadow-lg shadow-orange-100"
                        >
                            <TbPlus size={20} /> สร้างใบส่งคืนใหม่
                        </button>
                    </div>

                    <div className="overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                <tr className="divide-x divide-slate-50">
                                    <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                    <th className={`px-6 py-6 ${inquirySearchType === 'docNo' ? 'bg-orange-50/60 text-orange-600' : ''}`}>เลขที่ใบส่งคืน</th>
                                    <th className={`px-6 py-6 ${inquirySearchType === 'date' ? 'bg-orange-50/60 text-orange-600' : ''}`}>วันที่ส่งคืน</th>
                                    <th className={`px-6 py-6 ${inquirySearchType === 'vendor' ? 'bg-orange-50/60 text-orange-600' : ''}`}>รายชื่อผู้จำหน่าย</th>
                                    <th className="px-6 py-6 text-right">ยอดเงินรวม</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                {records.filter(r => 
                                    r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                    r.vendor.toLowerCase().includes(inquirySearch.toLowerCase())
                                ).map((r, index) => (
                                    <tr 
                                        key={index} 
                                        className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                        onDoubleClick={() => onEdit(r)}
                                    >
                                        <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                        <td className={`px-6 py-5 font-bold ${inquirySearchType === 'docNo' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{r.docNo}</td>
                                        <td className={`px-6 py-5 font-medium ${inquirySearchType === 'date' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-500'}`}>{r.date}</td>
                                        <td className={`px-6 py-5 font-bold ${inquirySearchType === 'vendor' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{r.vendor}</td>
                                        <td className="px-6 py-5 text-right font-black text-slate-900">฿{r.total.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                            {records.length} รายการ — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
                        </span>
                        <div className="flex gap-4">
                            <button onClick={onClose} className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                            <button 
                                onClick={onClose}
                                className="px-12 py-4 bg-orange-100 text-orange-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-orange-200 transition-all active:scale-95 shadow-sm"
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
