import React from 'react';
import { TbTruckReturn, TbPlus, TbDownload, TbFileText, TbEdit, TbX, TbSearch } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, SummaryCard } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

interface CreditNoteListProps {
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (record: any) => void;
}

const CreditNoteList: React.FC<CreditNoteListProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onEdit
}) => {
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbTruckReturn}
                        title="บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ใบลดหนี้', active: true },
                        ]}
                    />
                </div>

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbTruckReturn}
                        title="บันทึกรับของคืนใหม่"
                        description="สร้างใบลดหนี้และบันทึกรับคืนสินค้า"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                {/* Summary Cards */}
                <div className="w-full max-w-full space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <SummaryCard label="ใบลดหนี้ทั้งหมด" value={records.length.toString()} unit="รายการ" icon={TbFileText} color="blue" />
                        <SummaryCard label="ยอดคืนรวม" value="฿0" unit="บาท" icon={TbTruckReturn} color="orange" />
                        <SummaryCard label="รอดำเนินการ" value="0" unit="รายการ" icon={TbFileText} color="amber" />
                        <SummaryCard label="อนุมัติแล้ว" value="0" unit="รายการ" icon={TbFileText} color="emerald" />
                    </div>

                    <DashboardMainTable
                        containerClassName="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm w-full overflow-hidden"
                        title="รายการใบลดหนี้ล่าสุด"
                        subtitle="RECENT CREDIT NOTE HISTORY"
                        icon={TbFileText}
                        data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.customerName?.toLowerCase().includes(search.toLowerCase()))}
                        searchConfig={{
                            value: search,
                            onChange: setSearch,
                            placeholder: "ค้นหาเลขที่ใบลดหนี้, ชื่อลูกค้า..."
                        }}
                        headerActions={
                            <button className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95" title="Export Excel">
                                <TbDownload size={18} /> Export
                            </button>
                        }
                        isWhiteHeader={true}
                        columns={[
                        { header: 'เลขที่ใบลดหนี้', key: 'docNo', className: 'text-primary-600 font-bold', width: '180px' },
                        { header: 'วันที่', key: 'returnDate', width: '140px' },
                        { header: 'ชื่อลูกค้า', key: 'customerName' },
                        { header: 'สาเหตุ', key: 'reason' },
                        {
                            header: 'จัดการ',
                            render: (item: any) => (
                                <div className="flex items-center gap-1">
                                    <button onClick={() => onEdit(item)} className="p-2 text-slate-300 hover:text-primary-500 rounded-lg transition-all" title="แก้ไขรายการ">
                                        <TbEdit size={18} />
                                    </button>
                                </div>
                            ),
                            align: 'center',
                            width: '80px',
                        },
                    ]}
                    onRowClick={onEdit}
                />
                </div>
            </div>
            <ScrollToTop />
        </div>
    );
};

export default CreditNoteList;
