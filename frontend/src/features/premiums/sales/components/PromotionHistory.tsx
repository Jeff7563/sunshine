/**
 * คอมโพเนนต์ประวัติแคมเปญ (Promotion History)
 * ทำหน้าที่แสดงรายการแคมเปญโปรโมชันทั้งหมดที่มีในระบบพร้อมสถานะการใช้งาน
 */
import React from 'react';
import { TbTarget, TbHistory, TbPlus, TbSearch } from 'react-icons/tb';
import { PromotionConfig } from '../mockPromotionData';

interface PromotionHistoryProps {
    promotions: PromotionConfig[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onHistory: () => void;
    onSelect: (item: PromotionConfig) => void;
    getStatus: (start: string, end: string) => { label: string; color: string };
}

const PromotionHistory: React.FC<PromotionHistoryProps> = ({
    promotions,
    search,
    setSearch,
    onNew,
    onHistory,
    onSelect,
    getStatus
}) => {
    return (
        <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-8 py-8 animate-in fade-in duration-500 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                    <div className="p-4 bg-orange-600 text-white rounded-lg shadow-xl shadow-orange-600/10">
                        <TbTarget size={32} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 tracking-normal">Promotion Hub</h1>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mt-0.5">จัดการแคมเปญโปรโมชันและส่วนลด</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={onHistory}
                        className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-600 rounded font-bold hover:bg-gray-50 transition-all active:scale-95"
                    >
                        <TbHistory size={20} /> ประวัติการใช้สิทธิ์
                    </button>
                    <button 
                        onClick={onNew}
                        className="flex items-center gap-2 px-8 py-3 bg-orange-600 text-white rounded font-bold shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 tracking-wide"
                    >
                        <TbPlus size={20} /> สร้างแคมเปญใหม่
                    </button>
                </div>
            </div>

            <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <div className="w-1 h-5 bg-orange-500 rounded-full" /> แคมเปญทั้งหมด
                    </h3>
                    <div className="relative w-80">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาชื่อแคมเปญ..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">ชื่อแคมเปญ</th>
                                <th className="px-6 py-4 text-center">ประเภท</th>
                                <th className="px-6 py-4 text-center">เริ่ม - สิ้นสุด</th>
                                <th className="px-6 py-4 text-center">สาขา/กลุ่มเป้าหมาย</th>
                                <th className="px-6 py-4 text-right">สิทธิประโยชน์</th>
                                <th className="px-6 py-4 text-center">สถานะ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {promotions.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map((p) => {
                                const status = getStatus(p.startDate, p.endDate);
                                return (
                                    <tr key={p.id} className="hover:bg-orange-50/20 transition-colors group cursor-pointer" onClick={() => onSelect(p)}>
                                        <td className="px-6 py-4 font-semibold text-orange-600 group-hover:underline tracking-wide">{p.name}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold border uppercase tracking-widest ${p.type === 'discount' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                                {p.type === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-center font-medium tracking-wide">{p.startDate} - {p.endDate}</td>
                                        <td className="px-6 py-4 text-center">
                                            <p className="text-xs font-semibold text-gray-700 tracking-wide">{p.branch}</p>
                                            <p className="text-[10px] text-gray-400 tracking-wide">{p.customerGroup}</p>
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-gray-800 tracking-wide">
                                            {p.type === 'discount' ? `${p.discountPercent}% OFF` : 'Free Gift'}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-[11px] font-bold border tracking-widest ${status.color}`}>
                                                {status.label}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default PromotionHistory;
