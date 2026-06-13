/**
 * คอมโพเนนต์ตัวกรองแบบทั่วไป (General Report Filters)
 * สำหรับใช้งานในรายงานย่อยหรือแม่แบบรายงานพรีเมียมทั่วไป
 */
import React from 'react';
import { TbFilter, TbSearch, TbCalendar, TbBox } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface ReportFiltersProps {
    type: string;
    search: string;
    setSearch: (val: string) => void;
}

const ReportFilters: React.FC<ReportFiltersProps> = ({ type, search, setSearch }) => {
    return (
        <section className="rounded-[32px] border border-gray-50 bg-white/50 p-4 shadow-sm backdrop-blur-sm">
            {type === 'stock-balance' ? (
                <div className="space-y-6 p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-500 ml-1">สาขา</label>
                            <input type="text" placeholder="ระบุรหัสสาขา..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-500 ml-1">กลุ่มสินค้า</label>
                            <input type="text" placeholder="ระบุกลุ่มสินค้า..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-500 ml-1">ข้อมูล ณ เดือน / ปี</label>
                            <div className="flex gap-3">
                                <input type="number" placeholder="MM" className="w-1/3 px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 text-center outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                                <input type="number" placeholder="YYYY" className="w-2/3 px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 text-center outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-500 ml-1">สถานที่เก็บ</label>
                            <input type="text" placeholder="ระบุสถานที่เก็บ..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-500 ml-1">จากรหัสสินค้า</label>
                            <input type="text" placeholder="เริ่มต้นที่รหัส..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-500 ml-1">ถึงรหัสสินค้า</label>
                            <input type="text" placeholder="สิ้นสุดที่รหัส..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-500 ml-1">ผู้จำหน่าย (Vendor)</label>
                            <input type="text" placeholder="ระบุรหัส Vendor..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-500 ml-1">รุ่น / ยี่ห้อ</label>
                            <input type="text" placeholder="ระบุรุ่นหรือยี่ห้อ..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                        </div>
                    </div>
                    <div className="flex flex-wrap items-end justify-between gap-6 pt-6 border-t border-gray-100">
                        <div className="flex gap-10">
                            <div className="space-y-3">
                                <BodyText className="text-sm font-semibold text-gray-400 ml-1">ต้องการรายงานเฉพาะ</BodyText>
                                <div className="flex flex-wrap gap-5">
                                    {['ทั้งหมด', 'Stock > 0', 'Stock < 0', 'Stock = 0'].map(opt => (
                                        <label key={opt} className="flex items-center gap-3 cursor-pointer group">
                                            <input type="radio" name="reportType" className="w-5 h-5 text-primary-600 border-gray-200 focus:ring-primary-500" />
                                            <span className="text-base font-semibold text-gray-500 group-hover:text-gray-900 transition-colors">{opt}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-3 border-l border-gray-100 pl-10">
                                <BodyText className="text-sm font-semibold text-gray-400 ml-1">เรียงลำดับข้อมูลตาม</BodyText>
                                <div className="flex flex-wrap gap-5">
                                    {['รหัสสินค้า', 'กลุ่มสินค้า', 'ที่เก็บสินค้า'].map(opt => (
                                        <label key={opt} className="flex items-center gap-3 cursor-pointer group">
                                            <input type="radio" name="sortBy" className="w-5 h-5 text-primary-600 border-gray-200 focus:ring-primary-500" />
                                            <span className="text-base font-semibold text-gray-500 group-hover:text-gray-900 transition-colors">{opt}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <button className="flex items-center justify-center gap-4 px-12 py-5 bg-[#1e293b] text-white rounded-[24px] text-base font-semibold hover:bg-[#0f172a] transition-all shadow-xl shadow-slate-200 group active:scale-95">
                            <TbFilter size={22} className="group-hover:rotate-12 transition-transform" />
                            ประมวลผลรายงาน
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-wrap lg:flex-nowrap items-center gap-4 p-2">
                    <div className="relative flex-[2]">
                        <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาชื่อรายการ, รหัส หรือผู้ทำรายการ..."
                            className="w-full pl-14 pr-6 py-4.5 rounded-[22px] border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all outline-none text-base font-semibold text-gray-700 shadow-sm"
                        />
                    </div>

                    <div className="flex items-center gap-2 flex-1 min-w-[320px]">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="วว/ดด/ปปปป"
                                className="w-full pl-6 pr-12 py-4.5 rounded-[22px] border border-gray-100 bg-gray-50/50 text-center text-base font-semibold text-gray-700 outline-none"
                            />
                            <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                        </div>
                        <span className="text-gray-300 text-sm font-semibold">TO</span>
                        <div className="relative flex-1">
                            <input
                                type="text"
                                placeholder="วว/ดด/ปปปป"
                                className="w-full pl-6 pr-12 py-4.5 rounded-[22px] border border-gray-100 bg-gray-50/50 text-center text-base font-semibold text-gray-700 outline-none"
                            />
                            <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                        </div>
                    </div>

                    <div className="relative flex-1">
                        <select className="w-full px-8 py-4.5 rounded-[22px] border border-gray-100 bg-gray-50/50 focus:bg-white outline-none text-base font-semibold text-gray-600 appearance-none cursor-pointer shadow-sm">
                            <option value="">ทั้งหมด (คลัง/สาขา)</option>
                            <option value="main">คลังสินค้าหลัก</option>
                            <option value="gift">คลังของแถม</option>
                            <option value="spare">คลังอะไหล่</option>
                        </select>
                        <TbBox className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={20} />
                    </div>

                    <button className="flex items-center justify-center gap-4 px-10 py-4.5 bg-[#1e293b] text-white rounded-[22px] text-base font-semibold hover:bg-[#0f172a] transition-all shadow-xl shadow-slate-200 group active:scale-95">
                        <TbFilter size={22} className="group-hover:rotate-12 transition-transform" />
                        ประมวลผลรายงาน
                    </button>
                </div>
            )}
        </section>
    );
};

export default ReportFilters;
