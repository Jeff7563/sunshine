import React from 'react';
import { TbTruckDelivery, TbClock, TbCheck, TbSearch } from 'react-icons/tb';
import { PremiumsPageHeader as PageHeader, SearchBar } from '@/features/premiums/components';

const InTransitItemsPage = () => {
    return (
        <div className="space-y-6">
            <PageHeader 
                icon={TbTruckDelivery} 
                title="รายการสินค้าระหว่างทาง" 
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'สินค้าระหว่างทาง', active: true }
                ]} 
            />

            <div className="bg-white rounded-[2rem] border border-slate-100 p-8 shadow-sm">
                <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
                    <div className="w-full md:w-96">
                        <SearchBar 
                            value=""
                            onChange={() => {}}
                            placeholder="ค้นหาเลขที่ใบโอน หรือสินค้า..."
                        />
                    </div>
                    <div className="flex items-center gap-4 text-sm font-bold text-gray-400">
                        <span className="flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-600 rounded-lg border border-amber-100">
                            <TbClock size={16} /> กำลังขนส่ง: 5 รายการ
                        </span>
                    </div>
                </div>

                <div className="mt-8 border border-gray-100 rounded-2xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-[11px] font-black uppercase tracking-widest border-b border-gray-100">
                                <th className="px-8 py-4">วันที่ / เลขที่ใบโอน</th>
                                <th className="px-8 py-4">ต้นทาง {'->'} ปลายทาง</th>
                                <th className="px-8 py-4">สินค้า</th>
                                <th className="px-8 py-4 text-center">สถานะ</th>
                                <th className="px-8 py-4 text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-sm">
                            {[1, 2].map((i) => (
                                <tr key={i} className="hover:bg-slate-50/50 transition-all group">
                                    <td className="px-8 py-6">
                                        <div className="font-bold text-gray-800">TR-2604000{i}</div>
                                        <div className="text-xs text-gray-400">28/04/2026</div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-600">คลังหลัก</span>
                                            <TbTruckDelivery className="text-amber-500" />
                                            <span className="font-semibold text-blue-600">คลังหน้าร้าน</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="font-semibold text-gray-700">หมวกกันน็อกเต็มใบ x 5</div>
                                        <div className="text-xs text-gray-400">SKU: HEL-99-BL</div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold border border-amber-100">ระหว่างขนส่ง</span>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <button className="px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-bold hover:bg-primary-700 transition-all flex items-center gap-2 mx-auto">
                                            <TbCheck size={14} /> ยืนยันการรับ
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InTransitItemsPage;
