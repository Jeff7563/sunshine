/**
 * ส่วนแสดงผล: รายการประวัติการคืนสินค้า (Return Exchange List)
 * ทำหน้าที่แสดงตารางข้อมูลการคืนสินค้าที่เคยบันทึกไว้
 */
import React from 'react';
import {
    TbArrowBackUp, TbDownload, TbFolder, TbEdit, TbX
} from 'react-icons/tb';
import {
    PageHeader, DashboardMainTable, ScrollToTop
} from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

interface ReturnExchangeListProps {
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    setView: (view: 'list' | 'entry') => void;
    onEdit: (record: any) => void;
    onDelete: (id: number) => void;
    onBack: () => void;
}

const ReturnExchangeList: React.FC<ReturnExchangeListProps> = ({
    records, search, setSearch, setView, onEdit, onDelete, onBack
}) => {
    const [dateFilter, setDateFilter] = React.useState<any>({
        mode: "range",
        from: "",
        to: "",
    });

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                {/* Header Section Standard V4 */}
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbArrowBackUp}
                        title="บันทึกรับคืนสินค้า"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'รับคืนสินค้า', active: true },
                        ]}
                    />
                </div>

                {/* Action Buttons Section */}
                <div className="max-w-md">
                    <FeatureCard
                        icon={TbArrowBackUp}
                        title="บันทึกรับคืน"
                        description="บันทึกรับคืนสินค้าจากลูกค้า หรือเปลี่ยนสินค้า"
                        variant="accent"
                        onClick={() => {
                            setView('entry');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                    />
                </div>

                {/* History Table Standard V4 */}
                <DashboardMainTable
                    title="รายการประวัติการรับคืน"
                    subtitle="RECENT PREMIUMS RETURN HISTORY"
                    icon={TbFolder}
                    data={records.filter(r => 
                        (r.returnNo ?? '').toLowerCase().includes(search.toLowerCase()) || 
                        (r.customerName ?? '').toLowerCase().includes(search.toLowerCase())
                    )}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่ใบคืน, ชื่อลูกค้า...",
                    }}
                    onAsk={() => window.alert("สอบถามข้อมูล")}
                    dateFilter={{
                        value: dateFilter,
                        onChange: (val) => setDateFilter(val),
                        label: "กรองวันที่",
                    }}
                    headerActions={
                        <button className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95" title="Export Excel">
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    columns={[
                        {
                            header: "เลขที่ใบคืน",
                            key: "returnNo",
                            headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
                            className: "text-primary-600 font-bold group-hover:underline",
                            width: "180px",
                        },
                        { 
                            header: "วันที่คืน", 
                            key: "returnDate", 
                            headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
                            width: "140px" 
                        },
                        { 
                            header: "ลูกค้า", 
                            key: "customerName",
                            headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
                        },
                        {
                            header: "ผู้บันทึก",
                            headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
                            render: (item: any) => (
                                <div className="flex flex-col">
                                    <span className="text-slate-700">{item.recordedBy}</span>
                                    <span className="text-[10px] text-slate-400">
                                        {item.recordedAt}
                                    </span>
                                </div>
                            ),
                            width: "180px",
                        },
                        {
                            header: "จำนวน",
                            render: (item: any) => (item.items || []).reduce((sum: number, it: any) => sum + Number(it.qty || 0), 0).toLocaleString(),
                            align: "right",
                            headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
                            className: "font-bold text-slate-900",
                        },
                        { 
                            header: "สาเหตุที่คืน", 
                            headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
                            render: (item: any) => (
                                <span className="px-3 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-100 uppercase">
                                    {item.returnReason || '-'}
                                </span>
                            ),
                            align: "center",
                        },
                        {
                            header: "สถานะ",
                            headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
                            render: (item: any) => (
                                <span
                                    className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${item.status === "เรียบร้อย" ? "bg-primary-50 text-primary-600 border-primary-100" : "bg-primary-50 text-primary-600 border-primary-100"}`}
                                >
                                    {item.status || 'รอดำเนินการ'}
                                </span>
                            ),
                            align: "center",
                        },
                        {
                            header: "จัดการ",
                            headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3",
                            render: (item: any) => (
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(item);
                                        }}
                                        className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                                        title="แก้ไขรายการ"
                                    >
                                        <TbEdit size={18} />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDelete(item.id);
                                        }}
                                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                                        title="ลบรายการ"
                                    >
                                        <TbX size={18} />
                                    </button>
                                </div>
                            ),
                            align: "center",
                            width: "80px",
                        },
                    ]}
                    onRowClick={(record) => onEdit(record)}
                    isWhiteHeader={true}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default ReturnExchangeList;
