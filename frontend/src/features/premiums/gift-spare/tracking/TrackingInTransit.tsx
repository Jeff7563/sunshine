/**
 * ส่วนแสดงผล: รายการสินค้าระหว่างทาง (In-Transit Items) - V4 Standard
 * แสดงตารางสินค้าที่อยู่ระหว่างการโอนย้ายหรือขนส่ง
 */
import React from 'react';
import { TbTruckDelivery, TbDownload, TbFileText } from 'react-icons/tb';
import { SearchBar, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface TrackingInTransitProps {
    rows: any[];
    search: string;
    setSearch: (val: string) => void;
    onExport: () => void;
}

const TrackingInTransit: React.FC<TrackingInTransitProps> = ({
    rows, search, setSearch, onExport
}) => {
    const filteredRows = rows.filter(r =>
        r.transfer_code.toLowerCase().includes(search.toLowerCase()) ||
        r.from_name.toLowerCase().includes(search.toLowerCase()) ||
        r.to_name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shadow-inner">
                        <TbTruckDelivery size={32} />
                    </div>
                    <div>
                        <h3 className="text-xl font-black text-gray-800 tracking-tight">รายการสินค้าระหว่างทาง</h3>
                        <BodyText className="text-[10px] font-black text-orange-400 mt-0.5 uppercase tracking-[0.2em]">In-Transit & Transfer Tracking</BodyText>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-4 flex-1 max-w-2xl justify-end">
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="ค้นหาเลขที่โอน, ต้นทาง, ปลายทาง..."
                        width="w-full md:w-96"
                    />
                    <button
                        onClick={onExport}
                        className="px-8 py-3.5 bg-emerald-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 flex items-center gap-2 shrink-0 active:scale-95"
                    >
                        <TbDownload size={20} /> Export Excel
                    </button>
                </div>
            </div>

            <div className="overflow-hidden border border-gray-50 rounded-3xl shadow-inner bg-slate-50/30">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/50 text-gray-400 border-b border-gray-100">
                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">เลขที่โอน / ใบส่งของ</th>
                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">วันที่โอน</th>
                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">ประเภท</th>
                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">ต้นทาง (From)</th>
                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em]">ปลายทาง (To)</th>
                            <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-center">จำนวน</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 bg-white/40">
                        {filteredRows.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-8 py-24 text-center text-gray-300">
                                    <div className="flex flex-col items-center gap-4 opacity-40">
                                        <TbTruckDelivery size={80} />
                                        <BodyText className="text-lg font-black tracking-tight">ไม่พบรายการสินค้าระหว่างทางที่กำลังค้นหา</BodyText>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredRows.map((row, i) => (
                                <tr key={i} className="hover:bg-orange-50/60 transition-all group border-b border-slate-50 last:border-0">
                                    <td className="px-8 py-6 font-black text-orange-600 group-hover:underline cursor-pointer tracking-tight">{row.transfer_code}</td>
                                    <td className="px-8 py-6 text-sm font-bold text-gray-500">{row.transfer_date}</td>
                                    <td className="px-8 py-6">
                                        <span className="px-4 py-1.5 bg-gray-100 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-gray-200">
                                            {row.transfer_type}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-sm font-bold text-gray-700">{row.from_name}</td>
                                    <td className="px-8 py-6 text-sm font-bold text-gray-700">{row.to_name}</td>
                                    <td className="px-8 py-6 text-center">
                                        <span className="text-xl font-black text-slate-800">{row.qty}</span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="mt-10 flex flex-col sm:flex-row justify-between items-center px-4 gap-6">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <BodyText className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        แสดง {filteredRows.length} รายการล่าสุดจากระบบ
                    </BodyText>
                </div>
                <div className="flex gap-3">
                    <button className="p-4 bg-white border border-gray-200 rounded-2xl text-slate-400 hover:text-orange-500 hover:border-orange-200 transition-all shadow-sm active:scale-95">
                        <TbFileText size={24} />
                    </button>
                    <button className="px-8 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-xl shadow-slate-100 active:scale-95">
                        พิมพ์รายงานทั้งหมด
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TrackingInTransit;
