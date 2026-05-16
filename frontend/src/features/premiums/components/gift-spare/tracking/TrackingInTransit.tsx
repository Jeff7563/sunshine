/**
 * ส่วนแสดงผล: รายการสินค้าระหว่างทาง (In-Transit Items)
 * แสดงตารางสินค้าที่อยู่ระหว่างการโอนย้ายหรือขนส่ง
 */
import React from 'react';
import { TbTruckDelivery, TbDownload, TbSearch, TbFileText } from 'react-icons/tb';

interface TrackingInTransitProps {
    rows: any[];
    search: string;
    setSearch: (val: string) => void;
    onExport: () => void;
}

const TrackingInTransit: React.FC<TrackingInTransitProps> = ({
    rows, search, setSearch, onExport
}) => {
    return (
        <div className="bg-white border border-gray-200 rounded-[32px] p-8 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600">
                        <TbTruckDelivery size={28} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-gray-800">รายการสินค้าระหว่างทาง</h3>
                        <p className="text-sm font-semibold text-gray-400 mt-0.5 tracking-wide">In-Transit & Transfer Tracking</p>
                    </div>
                </div>
                
                <div className="flex flex-col md:flex-row items-center gap-4 flex-1 max-w-2xl justify-end">
                    <div className="relative flex-1 group w-full">
                        <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาเลขที่โอน, ต้นทาง, ปลายทาง..."
                            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 transition-all"
                        />
                    </div>
                    <button 
                        onClick={onExport}
                        className="px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 flex items-center gap-2 shrink-0 active:scale-95"
                    >
                        <TbDownload size={18} /> Export Excel
                    </button>
                </div>
            </div>

            <div className="overflow-hidden border border-gray-100 rounded-2xl shadow-inner bg-white">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 border-b border-gray-100">
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">เลขที่โอน / ใบส่งของ</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">วันที่โอน</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">ประเภท</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">ต้นทาง (From)</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest">ปลายทาง (To)</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-center">จำนวน</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {rows.filter(r => 
                            r.transfer_code.toLowerCase().includes(search.toLowerCase()) || 
                            r.from_name.toLowerCase().includes(search.toLowerCase()) ||
                            r.to_name.toLowerCase().includes(search.toLowerCase())
                        ).length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-20 text-center text-gray-300">
                                    <div className="flex flex-col items-center gap-4 opacity-40">
                                        <TbTruckDelivery size={64} />
                                        <p className="text-base font-bold">ไม่พบรายการสินค้าระหว่างทางที่กำลังค้นหา</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            rows.filter(r => 
                                r.transfer_code.toLowerCase().includes(search.toLowerCase()) || 
                                r.from_name.toLowerCase().includes(search.toLowerCase()) ||
                                r.to_name.toLowerCase().includes(search.toLowerCase())
                            ).map((row, i) => (
                                <tr key={i} className="hover:bg-orange-50/40 transition-all group border-b border-slate-50 last:border-0">
                                    <td className="px-6 py-5 font-black text-orange-600 group-hover:underline">{row.transfer_code}</td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-500">{row.transfer_date}</td>
                                    <td className="px-6 py-5">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                            {row.transfer_type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-700">{row.from_name}</td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-700">{row.to_name}</td>
                                    <td className="px-6 py-5 text-center">
                                        <span className="text-lg font-black text-slate-800">{row.qty}</span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            
            <div className="mt-8 flex justify-between items-center px-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    แสดง {rows.length} รายการล่าสุด
                </p>
                <div className="flex gap-2">
                    <button className="p-3 bg-white border border-gray-200 rounded-xl text-slate-400 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm">
                        <TbFileText size={20} />
                    </button>
                    <button className="px-6 py-3 bg-[#0f172a] text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg active:scale-95">
                        พิมพ์รายงานทั้งหมด
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TrackingInTransit;
