/**
 * รายการประวัติรับคืน — โครงอิง ReceiveList
 */
import React, { useState } from 'react';
import { TbArrowBackUp, TbFileText, TbFileInvoice, TbSearch, TbDownload } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';
import { useNavigate } from 'react-router-dom';
import type { ReturnRecord } from '../constants';

interface ReturnHistoryProps {
    mode?: 'entry' | 'approve';
    records: ReturnRecord[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onRowClick: (record: ReturnRecord) => void;
}

const ReturnHistory: React.FC<ReturnHistoryProps> = ({
    mode = 'entry',
    records,
    search,
    setSearch,
    onNew,
    onRowClick,
}) => {
    const [dateFilter, setDateFilter] = useState<any>({
        mode: 'range',
        from: '',
        to: ''
    });

    const isApproveMode = mode === 'approve';
    const navigate = useNavigate();

    const filtered = records.filter(
        r =>
            r.docNo.toLowerCase().includes(search.toLowerCase()) ||
            r.itemCode.toLowerCase().includes(search.toLowerCase()) ||
            (r.customerName?.toLowerCase().includes(search.toLowerCase()) ?? false)
    );

    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                {/* Header Section Standard V4 */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbArrowBackUp}
                        title={isApproveMode ? "อนุมัติใบกำกับภาษี ค่าอื่นๆ" : "บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)"}
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: isApproveMode ? 'อนุมัติใบกำกับ' : 'ใบกำกับภาษีค่าอื่นๆ', active: true },
                        ]}
                    />
                </div>

                {/* Action Buttons Section */}
                {!isApproveMode && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                        <FeatureCard
                            icon={TbArrowBackUp}
                            title="บันทึก/ออกใบกำกับภาษี (ไม่ตัดสต็อก)"
                            description="สร้างใบกำกับภาษีค่าบริการหรือค่าอื่นๆ ใหม่"
                            variant="cta"
                            onClick={onNew}
                        />

                        <FeatureCard
                            icon={TbFileInvoice}
                            title="บันทึก/ออกใบกำกับภาษี (ตัดสต็อก)"
                            description="ไปที่หน้าออกใบกำกับภาษีหน้าร้าน (ตัดสต็อก)"
                            variant="accent"
                            onClick={() => navigate('/premiums/tax-invoice-stock-cut')}
                        />
                    </div>
                )}

                {/* History Table Standard V4 */}
                <DashboardMainTable
                    title={isApproveMode ? "รายการรออนุมัติใบกำกับภาษีล่าสุด" : "รายการใบกำกับภาษีค่าอื่นๆล่าสุด"}
                    subtitle="RECENT TAX INVOICES (OTHER CHARGES)"
                    icon={TbFileText}
                    data={filtered}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่เอกสาร, รหัสสินค้า..."
                    }}
                    dateFilter={{
                        value: dateFilter,
                        onChange: setDateFilter,
                        label: 'กรองวันที่'
                    }}
                    columns={[
                        {
                            header: 'เลขที่เอกสาร',
                            key: 'docNo',
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '180px',
                        },
                        {
                            header: 'วันที่และเวลา',
                            render: (r: ReturnRecord) => (
                                <div className="flex flex-col">
                                    <span className="font-bold text-slate-700">{r.date}</span>
                                    <span className="text-[10px] text-slate-400 font-bold">{r.time}</span>
                                </div>
                            ),
                            width: '140px',
                        },
                        {
                            header: 'รหัส / รายการสินค้า',
                            render: (r: ReturnRecord) => (
                                <div>
                                    <div className="font-bold text-slate-800 text-sm">{r.itemCode}</div>
                                    <div className="text-xs text-slate-400 font-semibold">{r.itemName}</div>
                                </div>
                            ),
                        },
                        {
                            header: 'ใบกำกับ',
                            render: (r: ReturnRecord) => (
                                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold border border-blue-100">
                                    {r.invoiceNo}
                                </span>
                            ),
                            align: 'center',
                            width: '140px',
                        },
                        {
                            header: 'มูลค่ารวม',
                            render: (r: ReturnRecord) => (
                                <span className="font-bold text-slate-900">฿{r.amount.toLocaleString()}</span>
                            ),
                            align: 'right',
                            width: '120px',
                        },
                        {
                            header: 'สถานะ',
                            render: (r: ReturnRecord) => (
                                <span
                                    className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${
                                        r.status === 'สำเร็จ'
                                            ? 'bg-primary-50 text-primary-600 border-primary-100'
                                            : 'bg-amber-50 text-amber-600 border-amber-100'
                                    }`}
                                >
                                    {r.status}
                                </span>
                            ),
                            align: 'center',
                            width: '120px',
                        },
                    ]}
                    headerActions={
                        <button className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95" title="Export Excel">
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    isWhiteHeader={true}
                    onRowClick={onRowClick}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default ReturnHistory;
