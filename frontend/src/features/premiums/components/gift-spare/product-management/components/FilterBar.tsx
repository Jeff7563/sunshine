import React from 'react';
import { TbSearch, TbFilter, TbPlus } from 'react-icons/tb';

interface FilterBarProps {
    search: string;
    setSearch: (val: string) => void;
    filterCategory: string;
    setFilterCategory: (val: string) => void;
    onAddNew: () => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
    search,
    setSearch,
    filterCategory,
    setFilterCategory,
    onAddNew
}) => {
    return (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
            <div className="xl:col-span-2 relative group">
                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={20} />
                <input 
                    type="text" 
                    placeholder="ค้นหาตามชื่อสินค้า, SKU, หมวดหมู่..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-[24px] text-sm font-semibold text-gray-700 shadow-sm focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all"
                />
            </div>
            <div className="relative">
                <select 
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full px-6 py-4 bg-white border border-gray-100 rounded-[24px] text-sm font-semibold text-gray-700 shadow-sm focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none appearance-none cursor-pointer"
                >
                    <option value="All">ทุกหมวดหมู่</option>
                    <option value="ของแถม">ของแถม</option>
                    <option value="อะไหล่">อะไหล่</option>
                </select>
                <TbFilter className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
            </div>
            <button 
                onClick={onAddNew}
                className="flex items-center justify-center gap-2 bg-[#0f172a] text-white px-6 py-4 rounded-[24px] text-sm font-bold hover:bg-[#1e293b] transition-all active:scale-95 shadow-xl shadow-slate-200"
            >
                <TbPlus size={20} /> เพิ่มสินค้าใหม่
            </button>
        </div>
    );
};

export default FilterBar;
