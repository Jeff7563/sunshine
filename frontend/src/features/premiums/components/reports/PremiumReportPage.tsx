/**
 * คอมโพเนนต์พื้นฐานสำหรับหน้าจอรายงาน (Generic Report Template)
 * ทำหน้าที่เป็นโครงสร้างมาตรฐานสำหรับรายงานทุกตัวในระบบ Premiums รองรับการกรองข้อมูล ค้นหา และการส่งออกข้อมูล
 */
import { useState } from 'react';
import { TbFileAnalytics, TbDownload, TbSearch, TbFilter } from 'react-icons/tb';

interface ReportPageProps {
    title: string;
    description: string;
}

const PremiumReportPage = ({ title, description }: ReportPageProps) => {
    const [search, setSearch] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                            <TbFileAnalytics size={24} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-800">{title}</h2>
                            <p className="mt-1 text-sm text-gray-500">{description}</p>
                        </div>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-100">
                        <TbDownload size={18} />
                        ส่งออกข้อมูล (Excel)
                    </button>
                </div>
            </section>

            {/* Filter Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหา..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all outline-none"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500"
                        />
                        <span className="text-gray-400">ถึง</span>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500"
                        />
                    </div>
                    <select className="px-4 py-2.5 rounded-xl border border-gray-200 outline-none focus:border-primary-500">
                        <option value="">ทั้งหมด (ประเภท)</option>
                        <option value="gift">ของแถม</option>
                        <option value="spare">อะไหล่</option>
                    </select>
                    <button className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-all">
                        <TbFilter size={18} />
                        กรองข้อมูล
                    </button>
                </div>
            </section>

            {/* Table Section */}
            <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 font-bold">วันที่</th>
                                <th className="px-6 py-4 font-bold">รายการ</th>
                                <th className="px-6 py-4 font-bold">รหัสสินค้า</th>
                                <th className="px-6 py-4 font-bold text-right">จำนวน</th>
                                <th className="px-6 py-4 font-bold">คลัง/สาขา</th>
                                <th className="px-6 py-4 font-bold">หมายเหตุ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            <tr className="hover:bg-gray-50/50 transition-colors">
                                <td colSpan={6} className="px-6 py-20 text-center text-gray-400 italic">
                                    ไม่พบข้อมูลในช่วงเวลาที่เลือก
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default PremiumReportPage;
