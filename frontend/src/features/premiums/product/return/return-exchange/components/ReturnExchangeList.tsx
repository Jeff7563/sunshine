/**
 * ส่วนแสดงผล: รายการประวัติการคืนสินค้า (Return Exchange List)
 * ทำหน้าที่แสดงตารางข้อมูลการคืนสินค้าที่เคยบันทึกไว้
 */
import React from 'react';
import {
    TbArrowBackUp, TbDownload, TbFileText, TbEdit, TbX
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
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans">
            <div className="max-w-[1600px] mx-auto space-y-8">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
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

                <DashboardMainTable
                    title="รายการประวัติการรับคืน"
                    subtitle="RECENT PREMIUMS RETURN HISTORY"
                    icon={TbFileText}
                    data={records.filter(r => 
                        (r.returnNo ?? '').toLowerCase().includes(search.toLowerCase()) || 
                        (r.customerName ?? '').toLowerCase().includes(search.toLowerCase())
                    )}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่ใบคืน, ชื่อลูกค้า...",
                    }}
                    columns={[
                        { header: "เลขที่ใบคืน", key: "returnNo", className: "text-primary-600 font-bold", width: "180px" },
                        { header: "วันที่คืน", key: "returnDate", width: "140px" },
                        { header: "ลูกค้า", key: "customerName" },
                        { header: "สาเหตุที่คืน", key: "returnReason" },
                        {
                            header: "จำนวน",
                            render: (item: any) => (item.items || []).reduce((sum: number, it: any) => sum + it.qty, 0).toLocaleString(),
                            align: "right",
                        },
                        {
                            header: "จัดการ",
                            render: (item: any) => (
                                <div className="flex items-center gap-1">
                                    <button onClick={() => onEdit(item)} className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all" title="แก้ไขรายการ">
                                        <TbEdit size={18} />
                                    </button>
                                    <button onClick={() => onDelete(item.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all" title="ลบรายการ">
                                        <TbX size={18} />
                                    </button>
                                </div>
                            ),
                            align: "center",
                            width: "80px",
                        },
                    ]}
                    headerActions={
                        <button className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95" title="Export Excel">
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    isWhiteHeader={true}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default ReturnExchangeList;
