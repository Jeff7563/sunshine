/**
 * รายการประวัติรับคืน — โครงอิง ReceiveList
 */
import React from 'react';
import { TbArrowBackUp, TbPlus, TbFileText } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, SearchBar } from '@/features/premiums/components';
import type { ReturnRecord } from '../constants';

interface ReturnHistoryProps {
    records: ReturnRecord[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onRowClick: (record: ReturnRecord) => void;
}

const ReturnHistory: React.FC<ReturnHistoryProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onRowClick,
}) => {
    const filtered = records.filter(
        r =>
            r.docNo.toLowerCase().includes(search.toLowerCase()) ||
            r.itemCode.toLowerCase().includes(search.toLowerCase()) ||
            (r.customerName?.toLowerCase().includes(search.toLowerCase()) ?? false)
    );

    return (
        <div className="max-w-[1600px] mx-auto space-y-8">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <PageHeader
                    icon={TbArrowBackUp}
                    title="บันทึกรับคืน / เปลี่ยนสินค้า"
                    onBack={() => window.history.back()}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'คืน/เปลี่ยนสินค้า', active: true },
                    ]}
                />
                <button
                    type="button"
                    onClick={onNew}
                    className="flex items-center justify-center gap-2 px-8 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-black transition-all shadow-sm"
                >
                    <TbPlus size={20} /> สร้างใบรับคืนใหม่
                </button>
            </div>

            <DashboardMainTable
                title="รายการรับคืนและเปลี่ยนสินค้าล่าสุด"
                subtitle="RECENT RETURNS & EXCHANGE RECORDS"
                icon={TbFileText}
                data={filtered}
                columns={[
                    {
                        header: 'เลขที่เอกสาร',
                        key: 'docNo',
                        className: 'text-orange-600 font-bold group-hover:underline',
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
                                className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${
                                    r.status === 'สำเร็จ'
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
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
                    <div className="relative w-full md:w-96">
                        <SearchBar
                            value={search}
                            onChange={setSearch}
                            placeholder="ค้นหาเลขที่เอกสาร, รหัสสินค้า..."
                        />
                    </div>
                }
                onRowClick={onRowClick}
            />
        </div>
    );
};

export default ReturnHistory;
