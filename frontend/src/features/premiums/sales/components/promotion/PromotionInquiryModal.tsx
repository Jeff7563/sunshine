import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์หน้าต่างสอบถามโปรโมชัน (Promotion Inquiry Modal)
 * ทำหน้าที่แสดงหน้าต่างสำหรับค้นหาโปรโมชันและสินค้าที่เข้าร่วมแคมเปญ
 */
import React from 'react';
import { TbSearch, TbX } from 'react-icons/tb';
import { PromotionConfig, InquiryProduct } from '@/regionAPI/pr/pageHooks/sales/types';

interface PromotionInquiryModalProps {
    show: boolean;
    onClose: () => void;
    inquiryType: 'promotion' | 'product';
    setInquiryType: (val: 'promotion' | 'product') => void;
    inquirySearch: string;
    setInquirySearch: (val: string) => void;
    promotions: PromotionConfig[];
    uiProducts: InquiryProduct[];
    getStatus: (start: string, end: string) => { label: string; color: string };
    onSelectPromotion: (p: PromotionConfig) => void;
    onSelectProduct: (p: InquiryProduct) => void;
}

const PromotionInquiryModal: React.FC<PromotionInquiryModalProps> = ({
    show,
    onClose,
    inquiryType,
    setInquiryType,
    inquirySearch,
    setInquirySearch,
    promotions,
    uiProducts,
    getStatus,
    onSelectPromotion,
    onSelectProduct
}) => {
    if (!show) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Dark Header */}
                <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40">
                                <TbSearch size={22} className="text-primary-500" />
                            </div>
                            <SectionTitle as="h3" className="text-lg font-bold text-white tracking-tight">สอบถามข้อมูล</SectionTitle>
                        </div>

                        <div className="flex bg-[#2a2a2a] p-1 rounded-xl border border-white/5">
                            <button
                                onClick={() => setInquiryType('promotion')}
                                className={`px-6 py-2 rounded-lg text-xs font-bold uppercase transition-all tracking-widest ${inquiryType === 'promotion' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                โปรโมชัน
                            </button>
                            <button
                                onClick={() => setInquiryType('product')}
                                className={`px-6 py-2 rounded-lg text-xs font-bold uppercase transition-all tracking-widest ${inquiryType === 'product' ? 'bg-primary-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                            >
                                ของแถม/อะไหล่
                            </button>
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
                        <div className="flex-1 relative">
                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                autoFocus
                                className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-normal outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm transition-all"
                                placeholder={inquiryType === 'promotion' ? "ค้นหาชื่อแคมเปญ หรือ ประเภท..." : "ค้นหารหัส หรือ ชื่อสินค้า..."}
                                value={inquirySearch}
                                onChange={(e) => setInquirySearch(e.target.value)}
                            />
                        </div>
                        <button className="h-11 px-10 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3">
                            <TbSearch size={20} /> ค้นหา
                        </button>
                    </div>

                    <div className="overflow-hidden min-h-[400px]">
                        <table className="w-full text-left">
                            {inquiryType === 'promotion' ? (
                                <>
                                    <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                        <tr className="divide-x divide-slate-50">
                                            <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                            <th className="px-6 py-6 bg-primary-50/60 text-primary-600">ชื่อแคมเปญ / ประเภท</th>
                                            <th className="px-6 py-6 text-center">เริ่ม - สิ้นสุด</th>
                                            <th className="px-6 py-6 text-right">สิทธิประโยชน์</th>
                                            <th className="px-6 py-6 text-center">สถานะ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {promotions.filter(p => p.name.toLowerCase().includes(inquirySearch.toLowerCase()) || p.type.toLowerCase().includes(inquirySearch.toLowerCase())).map((p, index) => {
                                            const status = getStatus(p.startDate, p.endDate);
                                            return (
                                                <tr
                                                    key={index}
                                                    className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50"
                                                    onDoubleClick={() => onSelectPromotion(p)}
                                                >
                                                    <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                    <td className="px-6 py-5 bg-primary-50/40">
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-primary-600 font-bold">{p.name}</span>
                                                            <span className="text-[10px] text-slate-400 uppercase tracking-widest">{p.type === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 text-center text-slate-500 font-medium">{p.startDate} - {p.endDate}</td>
                                                    <td className="px-6 py-5 text-right font-black text-slate-900">
                                                        {p.type === 'discount' ? `${p.discountPercent}% OFF` : 'Free Gift'}
                                                    </td>
                                                    <td className="px-6 py-5 text-center">
                                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold border tracking-widest ${status.color}`}>
                                                            {status.label}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </>
                            ) : (
                                <>
                                    <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                        <tr className="divide-x divide-slate-50">
                                            <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                            <th className="px-6 py-6 bg-primary-50/60 text-primary-600">รหัสสินค้า / รายการ</th>
                                            <th className="px-6 py-6 text-center">ประเภท</th>
                                            <th className="px-6 py-6 text-right">คงเหลือ</th>
                                            <th className="px-6 py-6 text-right">ราคา</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {uiProducts.filter(p => p.code.toLowerCase().includes(inquirySearch.toLowerCase()) || p.name.toLowerCase().includes(inquirySearch.toLowerCase())).map((p, index) => (
                                            <tr
                                                key={index}
                                                className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50"
                                                onDoubleClick={() => onSelectProduct(p)}
                                            >
                                                <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                <td className="px-6 py-5 bg-primary-50/40">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-primary-600 font-bold">{p.code}</span>
                                                        <span className="text-slate-400 font-bold text-[11px]">{p.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5 text-center">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] uppercase border ${p.category === 'ของแถม' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-primary-50 text-primary-600 border-primary-100'}`}>
                                                        {p.category}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5 text-right font-bold text-slate-500">{p.stock}</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">฿{p.unitPrice.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </>
                            )}
                        </table>
                    </div>

                    <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                            {inquiryType === 'promotion' ? `${promotions.length} แคมเปญ` : `${uiProducts.length} รายการสินค้า`} — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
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

export default PromotionInquiryModal;
