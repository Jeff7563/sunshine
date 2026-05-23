/**
 * รายการประวัติส่งคืนผู้จำหน่าย — โครงอิง ReceiveList
 */
import React from 'react';
import { TbPlus, TbTruckReturn, TbDownload, TbFileText } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar } from '@/features/premiums/components';

interface ReturnVendorSummaryProps {
    onNew: () => void;
    onEdit: (record: unknown) => void;
    records: Array<{
        id: number;
        docNo: string;
        date: string;
        vendor: string;
        total: number;
        status: string;
    }>;
    search: string;
    setSearch: (val: string) => void;
}

export const ReturnVendorSummary: React.FC<ReturnVendorSummaryProps> = ({
    onNew,
    onEdit,
    records,
    search,
    setSearch,
}) => {
    const filtered = records.filter(
        r =>
            r.docNo.toLowerCase().includes(search.toLowerCase()) ||
            r.vendor.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
            <main className="flex-1 p-8">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader
                            icon={TbTruckReturn}
                            title="ส่งคืนสินค้าผู้จำหน่าย"
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'ส่งคืนผู้จำหน่าย', active: true },
                            ]}
                        />
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button
                                type="button"
                                onClick={onNew}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-black transition-all shadow-sm"
                            >
                                <TbPlus size={20} /> บันทึกส่งคืนใหม่
                            </button>
                            <button
                                type="button"
                                className="flex items-center justify-center gap-2 px-8 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm"
                            >
                                <TbDownload size={20} /> Export
                            </button>
                        </div>
                    </div>

                    <DashboardMainTable
                        title="รายการส่งคืนผู้จำหน่ายล่าสุด"
                        subtitle="RECENT RETURN TO VENDOR HISTORY"
                        icon={TbFileText}
                        data={filtered}
                        columns={[
                            {
                                header: 'เลขที่ใบส่งคืน',
                                key: 'docNo',
                                className: 'text-orange-600 font-bold group-hover:underline',
                                width: '180px',
                            },
                            { header: 'วันที่ส่งคืน', key: 'date', width: '140px' },
                            { header: 'ชื่อผู้จำหน่าย', key: 'vendor' },
                            {
                                header: 'ยอดเงินรวม',
                                render: (item: { total: number }) => (
                                    <span className="font-bold text-slate-900">฿{item.total.toLocaleString()}</span>
                                ),
                                align: 'right',
                                width: '140px',
                            },
                            {
                                header: 'สถานะ',
                                render: (item: { status: string }) => (
                                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase border border-emerald-100">
                                        {item.status}
                                    </span>
                                ),
                                align: 'center',
                                width: '120px',
                            },
                        ]}
                        headerActions={
                            <div className="relative w-full md:w-96">
                                <SearchBar
                                    value={search}
                                    onChange={setSearch}
                                    placeholder="ค้นหาเลขที่ใบส่งคืน, ผู้จำหน่าย..."
                                />
                            </div>
                        }
                        onRowClick={r => onEdit(r)}
                    />
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};
