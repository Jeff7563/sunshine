import React from 'react';
import { TbBox, TbEdit, TbTrash, TbPackage, TbDownload, TbPlus } from 'react-icons/tb';
import { Product } from '../types';
import { BodyText, DashboardMainTable } from '@/features/premiums/components';

interface ProductTableProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (id: number) => void;
    search: string;
    setSearch: (val: string) => void;
    filterCategory: string;
    setFilterCategory: (val: string) => void;
    onAddNew: () => void;
}

const ProductTable: React.FC<ProductTableProps> = ({ 
    products, 
    onEdit, 
    onDelete, 
    search, 
    setSearch,
    filterCategory,
    setFilterCategory,
    onAddNew
}) => {
    return (
        <DashboardMainTable
            title="รายการข้อมูลสินค้าทั้งหมด"
            subtitle="INVENTORY & PRICING MASTER LIST"
            icon={TbPackage}
            data={products}
            headerActions={
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <div className="flex items-center bg-gray-900 rounded-xl p-1 border border-gray-800 shadow-inner">
                        <button
                            onClick={() => setFilterCategory('All')}
                            className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filterCategory === 'All' ? 'bg-orange-600 text-white shadow-sm' : 'text-gray-500 hover:text-white'}`}
                        >
                            ทั้งหมด
                        </button>
                        <button
                            onClick={() => setFilterCategory('ของแถม')}
                            className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filterCategory === 'ของแถม' ? 'bg-orange-600 text-white shadow-sm' : 'text-gray-500 hover:text-white'}`}
                        >
                            ของแถม
                        </button>
                        <button
                            onClick={() => setFilterCategory('อะไหล่')}
                            className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filterCategory === 'อะไหล่' ? 'bg-orange-600 text-white shadow-sm' : 'text-gray-500 hover:text-white'}`}
                        >
                            อะไหล่
                        </button>
                    </div>

                    <div className="relative group w-full md:w-64">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors" size={18} />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหารหัส, ชื่อสินค้า..."
                            className="text-sm font-semibold w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-800 bg-gray-900 text-white focus:bg-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none shadow-sm transition-all"
                        />
                    </div>

                    <div className="flex items-center bg-gray-900 rounded-xl p-1.5 border border-gray-800 shadow-inner shrink-0">
                        <button 
                            onClick={onAddNew} 
                            className="p-2 hover:bg-gray-800 hover:shadow-sm rounded-lg text-gray-400 hover:text-orange-500 transition-all active:scale-90" 
                            title="เพิ่มสินค้าใหม่"
                        >
                            <TbPlus size={20} />
                        </button>
                        <div className="w-px h-4 bg-gray-800 mx-1.5" />
                        <button 
                            onClick={() => {}} 
                            className="p-2 hover:bg-gray-800 hover:shadow-sm rounded-lg text-gray-400 hover:text-emerald-500 transition-all active:scale-90" 
                            title="Export Excel"
                        >
                            <TbDownload size={20} />
                        </button>
                    </div>
                </div>
            }
            columns={[
                {
                    header: 'ข้อมูลสินค้า',
                    render: (p: Product) => (
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100 shadow-sm">
                                <TbBox size={20} />
                            </div>
                            <div>
                                <BodyText className="text-sm font-bold text-gray-800 tracking-tight">{p.name}</BodyText>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{p.sku}</span>
                                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                                    <span className="text-[10px] font-bold text-orange-500">{p.category}</span>
                                </div>
                            </div>
                        </div>
                    ),
                    width: '350px'
                },
                {
                    header: 'ราคาปลีก / ราคาขาย',
                    render: (p: Product) => (
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-1.5 py-0.5 rounded leading-none">Sales</span>
                                <BodyText className="text-sm font-black text-gray-900">฿{p.salesPrice.toLocaleString()}</BodyText>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                                <span className="uppercase tracking-widest">Retail</span>
                                <span>฿{p.retailPrice.toLocaleString()}</span>
                            </div>
                        </div>
                    ),
                    width: '200px'
                },
                {
                    header: 'ภาษี (VAT)',
                    render: (p: Product) => (
                        <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold border border-blue-100 shadow-sm">
                            {p.vatRate}%
                        </span>
                    ),
                    align: 'center',
                    width: '100px'
                },
                {
                    header: 'คงเหลือในสต็อก',
                    render: (p: Product) => (
                        <div className="flex flex-col items-center">
                            <BodyText className={`text-sm font-bold ${p.stock < 50 ? 'text-rose-500' : 'text-slate-600'}`}>
                                {p.stock.toLocaleString()}
                            </BodyText>
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">Units</span>
                        </div>
                    ),
                    align: 'center',
                    width: '150px'
                },
                {
                    header: 'จัดการ',
                    render: (p: Product) => (
                        <div className="flex items-center justify-end gap-1">
                            <button 
                                onClick={(e) => { e.stopPropagation(); onEdit(p); }}
                                className="p-2.5 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all"
                                title="แก้ไข"
                            >
                                <TbEdit size={18} />
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); onDelete(p.id); }}
                                className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                title="ลบ"
                            >
                                <TbTrash size={18} />
                            </button>
                        </div>
                    ),
                    align: 'right'
                }
            ]}
            onRowClick={(p) => onEdit(p)}
        />
    );
};

export default ProductTable;
