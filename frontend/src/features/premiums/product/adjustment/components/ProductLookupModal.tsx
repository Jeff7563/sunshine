import React, { useState } from 'react';
import { TbSearch, TbPackage, TbX, TbInfoCircle, TbChevronRight } from 'react-icons/tb';
import { MOCK_PRODUCTS } from '@/features/premiums/mockData';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface ProductLookupModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const ProductLookupModal: React.FC<ProductLookupModalProps> = ({ isOpen, onClose }) => {
    const [search, setSearch] = useState('');

    if (!isOpen) return null;

    const filteredProducts = MOCK_PRODUCTS.filter(p => 
        p.code.toLowerCase().includes(search.toLowerCase()) || 
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                
                {/* Modal Header */}
                <div className="bg-[#fffbf2] p-8 border-b border-primary-100 flex items-center justify-between">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary-500 shadow-lg shadow-primary-100 border border-primary-50">
                            <TbPackage size={28} />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-xl font-black text-primary-800 uppercase tracking-tight">สอบถามข้อมูลสินค้า</SectionTitle>
                            <BodyText className="text-[10px] font-medium text-primary-400 uppercase tracking-[0.2em] mt-1">Product Information & Inventory Lookup</BodyText>
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="w-12 h-12 flex items-center justify-center bg-white rounded-2xl text-slate-400 hover:text-primary-500 hover:bg-primary-50 transition-all border border-transparent hover:border-primary-100 active:scale-90"
                    >
                        <TbX size={24} />
                    </button>
                </div>

                {/* Search Bar Area */}
                <div className="p-8 border-b border-slate-50">
                    <div className="relative group">
                        <TbSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input 
                            type="text" 
                            placeholder="ค้นหารหัสสินค้า, ชื่อสินค้า (Part Name)..."
                            className="w-full pl-16 pr-8 py-5 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm font-normal text-slate-700 outline-none focus:bg-white focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 transition-all shadow-inner placeholder:text-slate-300"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Table Area */}
                <div className="flex-1 overflow-y-auto p-8 pt-0">
                    <table className="w-full border-collapse">
                        <thead className="sticky top-0 bg-white z-10">
                            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100">
                                <th className="px-6 py-5 text-left">รหัสสินค้า (Part No.)</th>
                                <th className="px-6 py-5 text-left">ชื่อสินค้า</th>
                                <th className="px-6 py-5 text-center">หน่วยนับ</th>
                                <th className="px-6 py-5 text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredProducts.map(product => (
                                <tr key={product.code} className="group hover:bg-primary-50/50 transition-all cursor-default">
                                    <td className="px-6 py-6 font-black text-primary-600 tracking-tight text-sm">
                                        {product.code}
                                    </td>
                                    <td className="px-6 py-6 text-sm font-bold text-slate-700">
                                        {product.name}
                                    </td>
                                    <td className="px-6 py-6 text-center">
                                        <span className="px-4 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase">
                                            {product.unit}
                                        </span>
                                    </td>
                                    <td className="px-6 py-6 text-center">
                                        <button className="w-10 h-10 flex items-center justify-center bg-white border border-slate-100 rounded-xl text-slate-300 group-hover:text-primary-500 group-hover:border-primary-200 group-hover:shadow-md transition-all active:scale-90 mx-auto">
                                            <TbChevronRight size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredProducts.length === 0 && (
                        <div className="py-20 flex flex-col items-center justify-center text-slate-300">
                            <TbPackage size={64} className="mb-4 opacity-20" />
                            <BodyText className="text-sm font-medium uppercase tracking-widest">ไม่พบข้อมูลสินค้าที่ค้นหา</BodyText>
                        </div>
                    )}
                </div>

                {/* Footer Tip */}
                <div className="p-8 bg-slate-50 flex items-center justify-center gap-3">
                    <TbInfoCircle className="text-slate-400" size={18} />
                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">เลือกสินค้าเพื่อดูรายละเอียดสต๊อกคงเหลือรายคลัง</BodyText>
                </div>
            </div>
        </div>
    );
};