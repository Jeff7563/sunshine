import React from 'react';
import { TbBox, TbEdit, TbPackage, TbDownload, TbX } from 'react-icons/tb';
import { Product } from '@/regionAPI/pr/pageHooks/product-management/types';
import { BodyText } from '@/components/data-display/Typography';
import { DashboardMainTable } from '@/features/premiums/components';

interface ProductTableProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (id: number) => void;
    search: string;
    setSearch: (val: string) => void;
    filterCategory: string;
    setFilterCategory: (val: string) => void;
    onExport: () => void;
}

const ProductTable: React.FC<ProductTableProps> = ({
    products,
    onEdit,
    onDelete,
    search,
    setSearch,
    filterCategory,
    setFilterCategory,
    onExport,
}) => (
    <DashboardMainTable
        title="รายการข้อมูลสินค้าทั้งหมด"
        subtitle={`จำนวนทั้งหมด ${products.length} รายการ`}
        icon={TbPackage}
        data={products}
        isWhiteHeader={true}
        emptyMessage="ยังไม่มีข้อมูลสินค้า กรุณาเพิ่มรายการใหม่"
        searchConfig={{
            value: search,
            onChange: setSearch,
            placeholder: 'ค้นหาชื่อสินค้า, SKU...',
        }}
        onAsk={() => window.alert('สอบถามข้อมูล')}
        preSearchActions={
            <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
                {(['All', 'ของแถม', 'อะไหล่'] as const).map(cat => (
                    <button
                        key={cat}
                        type="button"
                        onClick={() => setFilterCategory(cat === 'All' ? 'All' : cat)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            filterCategory === (cat === 'All' ? 'All' : cat)
                                ? 'bg-primary-600 text-white shadow-sm'
                                : 'text-slate-500 hover:bg-white hover:text-slate-700'
                        }`}
                    >
                        {cat === 'All' ? 'ทั้งหมด' : cat}
                    </button>
                ))}
            </div>
        }
        headerActions={
            <button
                type="button"
                onClick={onExport}
                className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm"
            >
                <TbDownload size={18} /> Export
            </button>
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
                            <BodyText className="text-sm font-medium text-gray-800 tracking-tight">
                                {p.name}
                            </BodyText>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                    {p.sku}
                                </span>
                                <span className="w-1 h-1 rounded-full bg-gray-300" />
                                <span className="text-[10px] font-bold text-primary-500">{p.category}</span>
                            </div>
                        </div>
                    </div>
                ),
                width: '350px',
            },
            {
                header: 'ราคาปลีก / ราคาขาย',
                render: (p: Product) => (
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-1.5 py-0.5 rounded leading-none">
                                Sales
                            </span>
                            <BodyText className="text-sm font-medium text-gray-900">
                                ฿{p.salesPrice.toLocaleString()}
                            </BodyText>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                            <span className="uppercase tracking-widest">Retail</span>
                            <span>฿{p.retailPrice.toLocaleString()}</span>
                        </div>
                    </div>
                ),
                width: '200px',
            },
            {
                header: 'ภาษี (VAT)',
                render: (p: Product) => (
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold border border-blue-100 shadow-sm">
                        {p.vatRate}%
                    </span>
                ),
                align: 'center',
                width: '100px',
            },
            {
                header: 'คงเหลือในสต็อก',
                render: (p: Product) => (
                    <div className="flex flex-col items-center">
                        <BodyText
                            className={`text-sm font-medium ${p.stock < 50 ? 'text-rose-500' : 'text-slate-600'}`}
                        >
                            {p.stock.toLocaleString()}
                        </BodyText>
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                            Units
                        </span>
                    </div>
                ),
                align: 'center',
                width: '150px',
            },
            {
                header: 'จัดการ',
                render: (p: Product) => (
                    <div className="flex items-center justify-center gap-1">
                        <button
                            type="button"
                            onClick={e => {
                                e.stopPropagation();
                                onEdit(p);
                            }}
                            className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                            aria-label={`แก้ไข ${p.name}`}
                        >
                            <TbEdit size={18} />
                        </button>
                        <button
                            type="button"
                            onClick={e => {
                                e.stopPropagation();
                                onDelete(p.id);
                            }}
                            className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                            aria-label={`ลบ ${p.name}`}
                        >
                            <TbX size={18} />
                        </button>
                    </div>
                ),
                align: 'center',
                width: '90px',
            },
        ]}
        onRowClick={p => onEdit(p)}
        footer={null}
    />
);

export default ProductTable;
