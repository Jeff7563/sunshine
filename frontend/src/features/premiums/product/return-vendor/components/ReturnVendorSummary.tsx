/**
 * รายการประวัติส่งคืนผู้จำหน่าย — โครงอิง ReceiveList
 */
import React, { useState } from 'react';
import { TbTruckReturn, TbDownload, TbFileText } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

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
    const [dateFilter, setDateFilter] = useState<any>({
        mode: 'range',
        from: '',
        to: ''
    });

    const filtered = records.filter(
        r =>
            r.docNo.toLowerCase().includes(search.toLowerCase()) ||
            r.vendor.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
            <main className="flex-1 p-8 animate-in fade-in duration-700">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header Section Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <PageHeader
                            icon={TbTruckReturn}
                            title="ส่งคืนสินค้าผู้จำหน่าย"
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'ส่งคืนผู้จำหน่าย', active: true },
                            ]}
                        />
                    </div>

                    {/* Action Buttons Section */}
                    <div className="max-w-md">
                        <FeatureCard
                            icon={TbTruckReturn}
                            title="บันทึกส่งคืนใหม่"
                            description="สร้างรายการส่งคืนพรีเมียมให้ผู้จำหน่ายใหม่"
                            variant="accent"
                            onClick={onNew}
                        />
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable
                        title="รายการส่งคืนผู้จำหน่ายล่าสุด"
                        subtitle="RECENT RETURN TO VENDOR HISTORY"
                        icon={TbFileText}
                        data={filtered}
                        searchConfig={{
                            value: search,
                            onChange: (val) => setSearch(val),
                            placeholder: "ค้นหาเลขที่ใบส่งคืน, ผู้จำหน่าย..."
                        }}
                        onAsk={() => window.alert('สอบถามข้อมูล')}
                        dateFilter={{
                            value: dateFilter,
                            onChange: (val) => setDateFilter(val),
                            label: 'กรองวันที่'
                        }}
                        headerActions={
                            <button
                                type="button"
                                className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                            >
                                <TbDownload size={18} /> Export
                            </button>
                        }
                        columns={[
                            {
                                header: 'เลขที่ใบส่งคืน',
                                key: 'docNo',
                                className: 'text-primary-600 font-bold group-hover:underline',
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
                                    <span className="px-4 py-1 rounded-full text-[10px] font-bold uppercase border bg-primary-50 text-primary-600 border-primary-100">
                                        {item.status}
                                    </span>
                                ),
                                align: 'center',
                                width: '120px',
                            },
                        ]}
                        onRowClick={r => onEdit(r)}
                    />
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};
