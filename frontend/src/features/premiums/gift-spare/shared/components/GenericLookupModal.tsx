import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์ส่วนกลาง: หน้าต่างค้นหาแบบครอบจักรวาล (Generic Lookup Modal)
 * ใช้สำหรับแสดงรายการข้อมูลให้ผู้ใช้เลือก (เช่น สาขา, พนักงาน, สินค้า) รองรับการค้นหาและเลือกรายการ
 */
import React from 'react';
import { TbSearch, TbX, TbFolder } from 'react-icons/tb';

interface GenericLookupModalProps {
    show: boolean;
    onClose: () => void;
    title: string;
    search: string;
    setSearch: (val: string) => void;
    data: any[];
    columns: { header: string; key: string; width?: string }[];
    onSelect: (item: any) => void;
    searchPlaceholder?: string;
    icon?: React.ElementType;
}

export const GenericLookupModal: React.FC<GenericLookupModalProps> = ({
    show, onClose, title, search, setSearch, data, columns, onSelect, searchPlaceholder = 'ค้นหา...', icon: Icon = TbFolder
}) => {
    if (!show) return null;

    const filteredData = data.filter(item => 
        Object.values(item).some(val => 
            String(val).toLowerCase().includes(search.toLowerCase())
        )
    );

    return (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <SectionTitle as="h3" className="text-lg font-bold text-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 text-primary-500">
                            <Icon size={20} />
                        </div>
                        {title}
                    </SectionTitle>
                    <button type="button" onClick={onClose} aria-label="ปิด" className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-rose-500 transition-all shadow-sm border border-transparent hover:border-rose-100">
                        <TbX size={20} />
                    </button>
                </div>
                <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
                    <div className="relative group">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input 
                            autoFocus
                            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 shadow-inner transition-all" 
                            placeholder={searchPlaceholder} 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        <table className="w-full text-left border-separate border-spacing-y-2">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                    {columns.map((col, idx) => (
                                        <th key={idx} className="px-6 py-2" style={{ width: col.width }}>{col.header}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.map((item, i) => (
                                    <tr 
                                        key={i} 
                                        className="hover:bg-primary-50 cursor-pointer group transition-all"
                                        onClick={() => onSelect(item)}
                                    >
                                        {columns.map((col, idx) => (
                                            <td 
                                                key={idx} 
                                                className={`px-6 py-4 bg-slate-50 group-hover:bg-white border-y border-transparent group-hover:border-primary-200 text-sm font-bold ${idx === 0 ? 'rounded-l-2xl border-l text-primary-600' : 'text-slate-800'} ${idx === columns.length - 1 ? 'rounded-r-2xl border-r' : ''}`}
                                            >
                                                {item[col.key]}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                                {filteredData.length === 0 && (
                                    <tr>
                                        <td colSpan={columns.length} className="px-6 py-8 text-center text-slate-400 text-sm font-bold bg-slate-50 rounded-2xl">
                                            ไม่พบข้อมูลที่ค้นหา
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};
