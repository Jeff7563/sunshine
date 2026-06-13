/**
 * คอมโพเนนต์ประวัติสินค้าหลัก (Product Master History)
 * ทำหน้าที่แสดงรายการข้อมูลสินค้าหลัก (Master Data) ทั้งหมดในระบบ
 */
import React from 'react';
import { TbBox, TbDownload, TbPlus, TbEdit, TbTrash } from 'react-icons/tb';
import { DashboardMainTable, SearchBar, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import { ProductMaster } from '../types';

interface ProductMasterHistoryProps {
    products: ProductMaster[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (item: ProductMaster) => void;
}

const ProductMasterHistory: React.FC<ProductMasterHistoryProps> = ({
    products,
    search,
    setSearch,
    onNew,
    onEdit
}) => {
    return (
        <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-orange-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-orange-200">
                        <TbBox size={32} />
                    </div>
                    <div>
                        <PageTitle className="text-2xl font-semibold text-slate-800 tracking-tight">แฟ้มสินค้าหลัก</PageTitle>
                        <BodyText className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest italic">Central Product Master Repository</BodyText>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-semibold text-sm hover:bg-slate-50 transition-all shadow-sm">
                        <TbDownload size={20} /> Export Excel
                    </button>
                    <button
                        onClick={onNew}
                        className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-semibold text-sm hover:bg-orange-600 transition-all shadow-xl active:scale-95"
                    >
                        <TbPlus size={20} /> เพิ่มสินค้าใหม่
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <DashboardMainTable
                    title="รายการแฟ้มสินค้าหลัก"
                    icon={TbBox}
                    data={products.filter(p => p.nameTh.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase()))}
                    headerActions={
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            <div className="relative group w-full md:w-[350px]">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors" size={18} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหารหัสสินค้า หรือ ชื่อสินค้า..."
                                    className="text-sm font-semibold w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-800 bg-gray-900 text-white focus:bg-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none shadow-sm transition-all"
                                />
                            </div>

                            <div className="flex items-center bg-gray-900 rounded-xl p-1.5 border border-gray-800 shadow-inner shrink-0">
                                <button className="p-2 hover:bg-gray-800 hover:shadow-sm rounded-lg text-gray-400 hover:text-emerald-500 transition-all active:scale-90" title="Export Excel">
                                    <TbDownload size={20} />
                                </button>
                            </div>
                        </div>
                    }
                />
            </div>
        </div>
    );
};

export default ProductMasterHistory;
