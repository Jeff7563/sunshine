import React from 'react';
import { TbBox, TbBolt, TbTicket, TbTags, TbEdit, TbTrash } from 'react-icons/tb';
<<<<<<< HEAD:frontend/src/features/premiums/gift-spare/product-management/components/ProductTable.tsx
import { Product } from '../types';
=======

interface Product {
    id: number;
    name: string;
    sku: string;
    category: string;
    description: string;
    stock: number;
    retailPrice: number;
    specialPrice: number;
    couponDiscount: number;
    isFlashSale: boolean;
    bundlePromotion: string;
    color: string;
    size: string;
    orderStatus: 'pending' | 'processing' | 'shipped' | 'none';
}
>>>>>>> 17290431f394845f9f24a020e89262576de91300:frontend/src/features/premiums/product-management/components/ProductTable.tsx

interface ProductTableProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (id: number) => void;
}

const ProductTable: React.FC<ProductTableProps> = ({ products, onEdit, onDelete }) => {
    return (
        <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-50">
                        <tr>
                            <th className="px-8 py-6 text-sm font-bold text-gray-500">ข้อมูลสินค้า</th>
                            <th className="px-6 py-6 text-sm font-bold text-gray-500">ราคา & สต๊อก</th>
                            <th className="px-6 py-6 text-sm font-bold text-gray-500">โปรโมชัน</th>
                            <th className="px-6 py-6 text-sm font-bold text-gray-500 text-center">สถานะออเดอร์</th>
                            <th className="px-8 py-6 text-sm font-bold text-gray-500 text-right">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {products.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50/50 transition-all group">
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
                                            <TbBox size={24} />
                                        </div>
                                        <div>
                                            <p className="text-base font-bold text-gray-800">{p.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{p.sku}</span>
                                                <span className="w-1 h-1 rounded-full bg-gray-300" />
                                                <span className="text-xs font-bold text-orange-500">{p.category}</span>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-6">
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold text-gray-800">฿{p.specialPrice.toLocaleString()} <span className="text-xs text-gray-400 line-through ml-1">฿{p.retailPrice.toLocaleString()}</span></p>
                                        <p className={`text-xs font-bold ${p.stock < 50 ? 'text-rose-500' : 'text-emerald-500'}`}>คงเหลือ: {p.stock} ชิ้น</p>
                                    </div>
                                </td>
                                <td className="px-6 py-6">
                                    <div className="flex flex-wrap gap-2">
                                        {p.isFlashSale && <span className="flex items-center gap-1 px-2 py-1 bg-rose-50 text-rose-600 rounded-lg text-[10px] font-bold border border-rose-100"><TbBolt size={12} /> FLASH SALE</span>}
                                        {p.couponDiscount > 0 && <span className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-bold border border-amber-100"><TbTicket size={12} /> คูปอง ฿{p.couponDiscount}</span>}
                                        {p.bundlePromotion !== '-' && <span className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold border border-blue-100"><TbTags size={12} /> {p.bundlePromotion}</span>}
                                    </div>
                                </td>
                                <td className="px-6 py-6 text-center">
                                    {p.orderStatus !== 'none' ? (
                                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${
                                            p.orderStatus === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                            p.orderStatus === 'processing' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                            'bg-emerald-50 text-emerald-600 border-emerald-100'
                                        }`}>
                                            {p.orderStatus === 'pending' ? 'รอดำเนินการ' : 
                                             p.orderStatus === 'processing' ? 'กำลังจัดเตรียม' : 'ส่งแล้ว'}
                                        </span>
                                    ) : (
                                        <span className="text-xs font-bold text-gray-300">ไม่มีออเดอร์</span>
                                    )}
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button 
                                            onClick={() => onEdit(p)}
                                            className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                        >
                                            <TbEdit size={18} />
                                        </button>
                                        <button 
                                            onClick={() => onDelete(p.id)}
                                            className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                        >
                                            <TbTrash size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProductTable;
