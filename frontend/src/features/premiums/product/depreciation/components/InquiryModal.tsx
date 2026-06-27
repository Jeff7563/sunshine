import React from 'react';
import { TbSearch, TbX } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface DepreciationProduct {
    code: string;
    name: string;
    category: string;
    stock: number;
    unitPrice: number;
}

interface InquiryModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    searchType: string;
    setSearchType: (val: string) => void;
    products: DepreciationProduct[];
    onSelect: (product: DepreciationProduct) => void;
}

const InquiryModal: React.FC<InquiryModalProps> = ({
    isOpen,
    onClose,
    searchQuery,
    setSearchQuery,
    searchType,
    setSearchType,
    products,
    onSelect
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Dark Header */}
                <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40">
                            <TbSearch size={22} className="text-primary-500" />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-lg font-bold text-white tracking-tight">สอบถามข้อมูลของแถมและอะไหล่</SectionTitle>
                            <BodyText className="text-[11px] text-slate-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1">
                        <TbX size={22} />
                    </button>
                </div>
                {/* Orange top-border line */}
                <div className="h-[3px] bg-primary-500" />

                <div className="p-0 bg-white text-left">
                    {/* Search Row */}
                    <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100">
                        <span className="text-sm font-bold text-slate-500 shrink-0">ค้นหาตาม</span>
                        <select 
                            className="h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm min-w-[200px]"
                            value={searchType}
                            onChange={(e) => setSearchType(e.target.value)}
                        >
                            <option value="code">รหัสสินค้า</option>
                            <option value="name">ชื่อสินค้า</option>
                            <option value="category">ประเภท</option>
                        </select>
                        <div className="flex-1 relative">
                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input 
                                autoFocus
                                className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-normal outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm transition-all" 
                                placeholder="พิมพ์คำค้นหา..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="h-11 px-10 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3">
                            <TbSearch size={20} /> ค้นหา
                        </button>
                    </div>

                    <div className="overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                <tr className="divide-x divide-slate-50">
                                    <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                    <th className={`px-6 py-6 ${searchType === 'code' ? 'bg-primary-50/60 text-primary-600' : ''}`}>รหัสพรีเมียม</th>
                                    <th className={`px-6 py-6 ${searchType === 'name' ? 'bg-primary-50/60 text-primary-600' : ''}`}>ชื่อรายการของแถม/อะไหล่</th>
                                    <th className={`px-6 py-6 ${searchType === 'category' ? 'bg-primary-50/60 text-primary-600' : ''}`}>ประเภท</th>
                                    <th className="px-6 py-6 text-right">คงเหลือ</th>
                                    <th className="px-6 py-6 text-right">ต้นทุน</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                {products.filter(r => 
                                    r.code.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                    r.category.toLowerCase().includes(searchQuery.toLowerCase())
                                ).map((p: any, index: number) => (
                                    <tr 
                                        key={index} 
                                        className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                        onDoubleClick={() => onSelect(p)}
                                    >
                                        <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                        <td className={`px-6 py-5 font-bold ${searchType === 'code' ? 'bg-primary-50/40 text-primary-600' : 'text-slate-800'}`}>{p.code}</td>
                                        <td className={`px-6 py-5 font-bold ${searchType === 'name' ? 'bg-primary-50/40 text-primary-600' : 'text-slate-800'}`}>{p.name}</td>
                                        <td className={`px-6 py-5 font-bold ${searchType === 'category' ? 'bg-primary-50/40 text-primary-600' : 'text-slate-800'}`}>
                                            <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${p.category === 'ของแถม' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-primary-50 text-primary-600 border-primary-100'}`}>
                                                {p.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right font-bold text-slate-500">{p.stock}</td>
                                        <td className="px-6 py-5 text-right font-black text-slate-900">฿{p.unitPrice.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                            {products.length} รายการ — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
                        </span>
                        <div className="flex gap-4">
                            <button onClick={onClose} className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                            <button 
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
};

export default InquiryModal;