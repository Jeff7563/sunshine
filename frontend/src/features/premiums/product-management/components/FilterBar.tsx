import React from 'react';
import { TbSearch, TbFilter, TbPlus } from 'react-icons/tb';

interface FilterBarProps {
    filterCategory: string;
    setFilterCategory: (val: string) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
    filterCategory,
    setFilterCategory,
}) => {
    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="relative min-w-[240px]">
                    <select 
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full px-6 py-3.5 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-700 shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none appearance-none cursor-pointer transition-all"
                    >
                        <option value="All">ทุกหมวดหมู่สินค้า</option>
                        <option value="ของแถม">ของแถม (Premiums)</option>
                        <option value="อะไหล่">อะไหล่ (Spare Parts)</option>
                    </select>
                    <TbFilter className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                </div>
            </div>
        </div>
    );
};

export default FilterBar;
