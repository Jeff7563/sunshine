/**
 * ส่วนแสดงผลรายการสรุป (Summary View) สำหรับการจ่ายค้างของแถม
 * ประกอบด้วย Header, ข้อมูลสถิติ และ ตารางประวัติการจ่ายค้าง
 */
import React from 'react';
import { TbTruckDelivery, TbHistory, TbClipboardCheck, TbUser, TbFileText, TbCalendar } from 'react-icons/tb';
import {
    PageHeader,
    DashboardMainTable,
    ScrollToTop,
    SummaryCard
} from '@/features/premiums/components';

interface BacklogSummaryProps {
    onEdit: (record: any) => void; // ฟังก์ชันเมื่อกดเลือกรายการมาแก้ไข
    records: any[];              // ข้อมูลรายการทั้งหมด
    search: string;               // ข้อความที่ค้นหา
    setSearch: (val: string) => void; // ฟังก์ชันอัปเดตการค้นหา
    onCreate?: () => void;        // (optional) เปิดฟอร์มบันทึกใหม่ / บันทึกจ่ายค้าง
    onNew?: () => void;           // legacy prop name used by parent page
}

export const BacklogSummary: React.FC<BacklogSummaryProps> = ({
    onEdit,
    records,
    search,
    setSearch
    , onCreate, onNew
}) => {
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">

                {/* ส่วนหัวหน้าจอ (Header) พร้อมปุ่มสร้างใหม่ */}
                <div className="px-8">
                    <PageHeader
                        icon={TbTruckDelivery}
                        title="บันทึกจ่ายค้างของแถม"
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'จ่ายค้างของแถม', active: true }
                        ]}
                    />
                    <div className="mt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        {/* Left: Orange Action Card (like screenshot) */}
                        <div
                            role="button"
                            onClick={() => {
                                if (onCreate) return onCreate();
                                if (onNew) return onNew();
                                return window.alert('บันทึกจ่ายค้างของแถม');
                            }}
                            className="flex items-center gap-4 px-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl text-sm font-semibold hover:scale-[1.02] transition-transform shadow-xl cursor-pointer"
                        >
                            <div className="p-3 bg-white/20 rounded-lg flex items-center justify-center">
                                <TbTruckDelivery size={20} className="text-white" />
                            </div>
                            <div className="flex flex-col text-left">
                                <span className="text-sm font-semibold">บันทึกจ่ายค้างของแถม</span>
                                <span className="text-xs text-orange-100/90">บันทึกรายการจ่ายค้างจากผู้จำหน่าย</span>
                            </div>
                        </div>

                        {/* Right: existing simple action button kept for compatibility */}
                        <div className="ml-auto">
                            <button
                                onClick={() => {
                                    if (onCreate) return onCreate();
                                    if (onNew) return onNew();
                                    return window.alert('บันทึกจ่ายค้างของแถม');
                                }}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-white text-orange-600 rounded-lg text-sm font-semibold hover:shadow-md transition-shadow"
                            >
                                <TbTruckDelivery size={16} /> บันทึก
                            </button>
                        </div>
                    </div>
                </div>

                {/* ส่วนสรุปสถิติ (Summary Cards) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <SummaryCard
                        icon={TbHistory}
                        label="ค้างจ่ายสะสม"
                        value="42"
                        unit="รายการ"
                        color="orange"
                    />
                    <SummaryCard
                        icon={TbClipboardCheck}
                        label="จ่ายแล้ววันนี้"
                        value="5"
                        unit="รายการ"
                        color="emerald"
                    />
                    <SummaryCard
                        icon={TbUser}
                        label="ลูกค้าที่รอของ"
                        value="18"
                        unit="คน"
                        color="blue"
                    />
                </div>

                {/* ตารางแสดงรายการประวัติ (History Table) */}
                <DashboardMainTable
                    title="รายการใบจ่ายค้างล่าสุด"
                    subtitle="RECENT BACKLOG DISTRIBUTION HISTORY"
                    icon={TbFileText}
                    data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.customer.toLowerCase().includes(search.toLowerCase()))}
                    searchConfig={{
                        value: search,
                        onChange: (val: string) => setSearch(val),
                        placeholder: 'ค้นหาเลขที่เอกสาร, ชื่อลูกค้า...'
                    }}
                    headerActions={
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => {
                                    if (onCreate) return onCreate();
                                    if (onNew) return onNew();
                                    return window.alert('บันทึกจ่ายค้างของแถม');
                                }}
                                className="inline-flex items-center gap-2 px-3 py-2 bg-white text-orange-600 rounded-full text-sm font-semibold shadow-sm hover:shadow-md transition-shadow"
                            >
                                <span className="p-2 rounded-full bg-orange-50 flex items-center justify-center">
                                    <TbTruckDelivery size={14} className="text-orange-600" />
                                </span>
                                บันทึก
                            </button>

                            <button
                                onClick={() => window.alert('Export backlog')}
                                className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm"
                            >
                                Export
                            </button>
                        </div>
                    }
                    columns={[
                        {
                            header: 'เลขที่เอกสาร',
                            render: (item: any) => (
                                <div className="flex flex-col">
                                    <span className="text-orange-600 font-bold tracking-tight group-hover:underline">{item.docNo}</span>
                                    <div className="flex items-center gap-2 text-slate-400 text-[10px] mt-0.5">
                                        <TbCalendar size={12} />
                                        <span>{item.date}</span>
                                    </div>
                                </div>
                            ),
                            width: '180px'
                        },
                        {
                            header: 'ข้อมูลลูกค้า / เลขตัวถัง',
                            render: (item: any) => (
                                <div className="flex flex-col">
                                    <span className="text-slate-800 font-bold">{item.customer}</span>
                                    <span className="text-blue-500 text-xs font-bold tracking-tighter mt-0.5 uppercase">{item.chassis}</span>
                                </div>
                            )
                        },
                        {
                            header: 'จำนวนรายการ',
                            render: (item: any) => `${item.itemsCount} รายการ`,
                            align: 'right',
                            className: 'font-bold text-slate-900'
                        },
                        {
                            header: 'สถานะ',
                            render: (item: any) => (
                                <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-wider border border-emerald-100 shadow-sm">
                                    {item.status}
                                </span>
                            ),
                            align: 'center'
                        }
                    ]}
                    onRowClick={(r: any) => onEdit(r)}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};
