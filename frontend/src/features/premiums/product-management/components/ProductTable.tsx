import React from 'react';
import { TbBox, TbEdit, TbTrash, TbPackage, TbDownload, TbPlus } from 'react-icons/tb';
import { Product } from '../types';
import { BodyText } from '@/components/data-display/Typography';
import { DashboardMainTable } from '@/components/data-display';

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
            searchConfig={{
                value: search,
                onChange: (val) => setSearch(val),
                placeholder: 'ค้นหาชื่อสินค้า, SKU...'
            }}
            preSearchActions={
                <div className="flex items-center bg-white/10 rounded-xl p-1 border border-white/5">
                    <button
                        onClick={() => setFilterCategory('All')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterCategory === 'All' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                    >
                        ทั้งหมด
                    </button>
                    <button
                        onClick={() => setFilterCategory('ของแถม')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterCategory === 'ของแถม' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                    >
                        ของแถม
                    </button>
                    <button
                        onClick={() => setFilterCategory('อะไหล่')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterCategory === 'อะไหล่' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                    >
                        อะไหล่
                    </button>
                </div>
            }
            headerActions={
                <div className="flex items-center gap-3">
                    <button 
                        onClick={onAddNew}
                        className="flex items-center justify-center gap-2 bg-white text-gray-950 px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary-500 hover:text-primary-text transition-all active:scale-95 shadow-sm"
                    >
                        <TbPlus size={16} /> เพิ่มสินค้า
                    </button>
                    <button 
                        onClick={() => window.alert('Exporting data...')}
                        className="flex items-center justify-center gap-2 bg-white/10 text-white border border-white/10 px-4 py-2 rounded-xl text-xs font-bold hover:bg-white/20 transition-all active:scale-95 shadow-sm"
                    >
                        <TbDownload size={16} /> Export
                    </button>
                </div>
            }
            columns={[
                {
                    header: 'ข้อมูลสินค้า',
                    render: (p: Product) => (
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100 shadow-sm">
                                <TbBox size={20} />
                            </div>
                            <div>
                                <BodyText className="text-sm font-medium text-gray-800 tracking-tight">{p.name}</BodyText>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{p.sku}</span>
                                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                                    <span className="text-[10px] font-bold text-primary-500">{p.category}</span>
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
                                <BodyText className="text-sm font-medium text-gray-900">฿{p.salesPrice.toLocaleString()}</BodyText>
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
                            <BodyText className={`text-sm font-medium ${p.stock < 50 ? 'text-rose-500' : 'text-slate-600'}`}>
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
                                className="p-2.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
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
