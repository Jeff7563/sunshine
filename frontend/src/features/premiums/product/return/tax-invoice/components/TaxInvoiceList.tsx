/**
 * ส่วนแสดงผล: รายการใบกำกับภาษี (Tax Invoice List)
 * ทำหน้าที่แสดงตารางข้อมูลใบกำกับภาษีที่เคยบันทึกไว้
 */
import React from 'react';
import {
    TbFileInvoice, TbFileText, TbEdit, TbX, TbDownload
} from 'react-icons/tb';
import {
    PageHeader, DashboardMainTable, ScrollToTop
} from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

interface TaxInvoiceListProps {
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    setView: (view: 'list' | 'entry') => void;
    onEdit: (record: any) => void;
    onDelete: (id: number) => void;
    onBack?: () => void;
}

const TaxInvoiceList: React.FC<TaxInvoiceListProps> = ({
    records, search, setSearch, setView, onEdit, onDelete, onBack
}) => {
    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbFileInvoice}
                        title="ออกใบกำกับภาษี (ตัดสต็อก)"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ออกใบกำกับภาษี', active: true },
                        ]}
                    />
                </div>

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbFileInvoice}
                        title="บันทึก/ออกใบกำกับภาษี (ตัดสต็อก)"
                        description="ออกใบกำกับภาษีใหม่และตัดสต็อกสินค้า"
                        variant="accent"
                        onClick={() => {
                            setView('entry');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                    />
                </div>

                <DashboardMainTable
                    title="รายการใบกำกับภาษี"
                    subtitle="TAX INVOICE HISTORY"
                    icon={TbFileText}
                    data={records.filter(r => 
                        r.docNo.toLowerCase().includes(search.toLowerCase()) || 
                        r.customerName.toLowerCase().includes(search.toLowerCase())
                    )}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่เอกสาร, ชื่อลูกค้า...",
                    }}
                    columns={[
                        { header: "เลขที่เอกสาร", key: "docNo", className: "text-primary-600 font-bold", width: "180px" },
                        { header: "วันที่", key: "date", width: "140px" },
                        { header: "ชื่อลูกค้า", key: "customerName" },
                        { header: "ที่เก็บ", key: "warehouse" },
                        {
                            header: "จำนวนเงิน",
                            render: (item: any) => `฿${Number(item.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
                            align: "right",
                            width: "160px"
                        },
                        {
                            header: "สถานะ",
                            render: (item: any) => (
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${item.status === 'draft' ? 'bg-amber-100 text-amber-700' : 'bg-primary-100 text-primary-700'}`}>
                                    {item.status === 'draft' ? 'ร่าง' : 'ออกแล้ว'}
                                </span>
                            ),
                            align: "center",
                            width: "100px"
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

export default TaxInvoiceList;
