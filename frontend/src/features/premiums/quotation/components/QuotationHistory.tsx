/**
 * รายการประวัติใบเสนอราคา — ดึงแบบจาก ReturnVendorSummary
 */
import React, { useState } from 'react';
import { TbFileDescription, TbDownload, TbPlus, TbFileText } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

interface QuotationHistoryProps {
    onNew: () => void;
    onEdit: (record: any) => void;
    records: any[];
}

export default function QuotationHistory({ records, onNew, onEdit }: QuotationHistoryProps) {
    const [search, setSearch] = useState('');
    const [dateFilter, setDateFilter] = useState<any>({
        mode: 'range',
        from: '',
        to: ''
    });

    const filtered = records.filter(
        r =>
            r.docNo.toLowerCase().includes(search.toLowerCase()) ||
            r.customerName.toLowerCase().includes(search.toLowerCase()) ||
            r.customerCode.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
            <main className="flex-1 p-8 animate-in fade-in duration-700">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header Section Standard V4 */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <PageHeader
                            icon={TbFileDescription}
                            title="บันทึกใบเสนอราคา"
                            onBack={() => window.history.back()}
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'บันทึกใบเสนอราคา', active: true },
                            ]}
                        />
                    </div>

                    {/* Action Buttons Section */}
                    <div className="max-w-md">
                        <FeatureCard
                            icon={TbPlus}
                            title="สร้างใบเสนอราคาใหม่"
                            description="สร้างรายการใบเสนอราคาพรีเมียมใหม่ให้ลูกค้า"
                            variant="accent"
                            onClick={onNew}
                        />
                    </div>

                    {/* History Table Standard V4 */}
                    <DashboardMainTable
                        title="รายการใบเสนอราคาล่าสุด"
                        subtitle="RECENT QUOTATION HISTORY"
                        icon={TbFileText}
                        data={filtered}
                        searchConfig={{
                            value: search,
                            onChange: (val) => setSearch(val),
                            placeholder: "ค้นหาเลขที่ใบเสนอ, รหัสลูกค้า, ชื่อบริษัท..."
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
                                header: 'เลขที่ใบเสนอ',
                                key: 'docNo',
                                className: 'text-primary-600 font-bold group-hover:underline',
                                width: '180px',
                            },
                            { header: 'วันที่เสนอ', key: 'quoteDate', width: '140px' },
                            { header: 'รหัสลูกค้า', key: 'customerCode', width: '120px' },
                            { header: 'ชื่อบริษัท', key: 'customerName' },
                            {
                                header: 'ยอดเงินรวม',
                                render: (item: { totalPrice: number }) => (
                                    <span className="font-bold text-slate-900">฿{item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                ),
                                align: 'right',
                                width: '160px',
                            },
                            {
                                header: 'สถานะ',
                                render: () => (
                                    <span className="px-4 py-1 rounded-full text-[10px] font-bold uppercase border bg-emerald-50 text-emerald-600 border-emerald-100">
                                        บันทึกแล้ว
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
}
