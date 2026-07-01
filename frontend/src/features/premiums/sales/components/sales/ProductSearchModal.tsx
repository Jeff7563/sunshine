import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์หน้าต่างค้นหาสินค้า (Product Search Modal)
 * ทำหน้าที่แสดงหน้าต่างสำหรับค้นหารายการสินค้าและของแถมในระบบ
 */
import React from 'react';
import { TbX, TbSearch, TbFolder } from 'react-icons/tb';
import { Product } from '@/regionAPI/pr/pageHooks/sales/types';

import { BodyText } from '@/features/premiums/components';


interface ProductSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    searchResults: Product[];
    handleSearch: () => void;
    handleCodeChange: (code: string) => void;
}

const ProductSearchModal: React.FC<ProductSearchModalProps> = ({
    isOpen,
    onClose,
    searchQuery,
    setSearchQuery,
    searchResults,
    handleSearch,
    handleCodeChange
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-6xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="p-10 bg-[#1a1a1a] flex justify-between items-center text-white">
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-[#2a2a2a] rounded-2xl flex items-center justify-center text-primary-500 border border-primary-500/20">
                            <TbFolder size={32} />
                        </div>
                        <div>
                            <SectionTitle as="h3" className="text-2xl font-bold tracking-tight text-white">ค้นหารายการสินค้า / ของแถม</SectionTitle>
                            <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mt-1 italic">Inventory & Premium Selection</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
                        <TbX size={28} />
                    </button>
                </div>

                <div className="p-10 bg-white space-y-8">
                    <div className="flex flex-col md:flex-row items-center gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                        <div className="flex-1 relative">
                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="พิมพ์ชื่อสินค้า หรือรหัส..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-2xl text-sm font-normal outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 shadow-sm transition-all"
                            />
                        </div>
                        <button onClick={handleSearch} className="h-12 px-10 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3">
                            <TbSearch size={20} /> ค้นหา
                        </button>
                    </div>

                    <div className="border border-slate-100 rounded-[32px] overflow-hidden shadow-sm max-h-[400px] overflow-y-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 sticky top-0">
                                <tr>
                                    <th className="px-6 py-5">รหัสสินค้า</th>
                                    <th className="px-6 py-5">ชื่อสินค้า</th>
                                    <th className="px-6 py-5 text-right">สต๊อก</th>
                                    <th className="px-6 py-5 text-right">ราคา</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm font-bold text-slate-700">
                                {searchResults.map(product => (
                                    <tr
                                        key={product.code}
                                        onDoubleClick={() => {
                                            handleCodeChange(product.code);
                                            onClose();
                                        }}
                                        className="border-b border-slate-50 hover:bg-primary-50/50 cursor-pointer transition-all group"
                                    >
                                        <td className="px-6 py-5 text-primary-600 font-bold">{product.code}</td>
                                        <td className="px-6 py-5 text-slate-800 font-bold">{product.name}</td>
                                        <td className="px-6 py-5 text-right font-bold text-slate-900">{product.stock}</td>
                                        <td className="px-6 py-5 text-right text-slate-500">{product.price.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductSearchModal;
