import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    TbFileInvoice, 
    TbReceipt, 
    TbCheck, 
    TbActivity, 
    TbEdit,
    TbCheckupList,
    TbTrash
} from 'react-icons/tb';
import { MdOutlineBookmarkAdd } from 'react-icons/md';
import { DashboardMainTable, SummaryCard, FeatureCard, SectionTitle } from '@/components/data-display';
import { PageTitle } from '@/components/data-display/Typography';

const MOCK_DATA = [
    {
        id: 1,
        docNo: 'SF-2026-0001',
        date: '20/05/2569',
        customerName: 'สมชาย ใจดี',
        productCode: 'MC-HONDA-W125',
        netPrice: 50500,
        balance: 40500,
        status: 'รอดำเนินการ',
    }
];

// Helper for status badge
const getStatusBadge = (status: string) => {
    switch (status) {
        case 'เสร็จสิ้น':
        case 'completed':
            return <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />เสร็จสิ้น</span>;
        case 'รอดำเนินการ':
        case 'pending':
        default:
            return <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-600"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />รอดำเนินการ</span>;
    }
}

const MonthlyIncomeDashboard = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    return (
        <div className="space-y-6 p-8 font-sans">
            <section className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
                        <TbFileInvoice size={22} />
                    </div>
                    <div>
                        <PageTitle>การจัดการบันทึกสรุปรายได้ประจำเดือน</PageTitle>
                    </div>
                </div>

                <SectionTitle className="pt-2 px-1">รายการบันทึกด่วน</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    <FeatureCard
                        icon={MdOutlineBookmarkAdd}
                        title="บันทึกสรุปรายได้ประจำเดือนใหม่"
                        description="สร้างใบสรุปรายได้ใหม่ กรอกข้อมูลลูกค้า รายละเอียดอุปกรณ์ และเงื่อนไขการเงินต่างๆ"
                        variant="accent"
                        onClick={() => navigate('/sales/mrr/form')}
                    />
                </div>
            </section>

            {/* Stats */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <SummaryCard
                    icon={TbReceipt}
                    label="Total Bookings"
                    value={1}
                    unit="รายการ"
                    color="gray"
                />
                <SummaryCard
                    icon={TbFileInvoice}
                    label="มูลค่ารวม"
                    value={'0'}
                    unit="บาท"
                    color="blue"
                />
                <SummaryCard
                    icon={TbCheck}
                    label="COMPLETED / เสร็จสิ้น"
                    value={0}
                    unit="รายการ"
                    color="emerald"
                />
                <SummaryCard
                    icon={TbActivity}
                    label="PROCESSING / รอดำเนินการ"
                    value={1}
                    unit="รายการ"
                    color="amber"
                />
            </section>

            {/* Data Table */}
            <DashboardMainTable
                title="รายการบันทึกสรุปรายได้ประจำเดือน"
                icon={TbFileInvoice}
                onAsk={() => console.log('สอบถาม')}
                dateFilter={{
                    value: { mode: 'all' },
                    onChange: () => {},
                    label: 'กรองวันทำสัญญา'
                }}
                searchConfig={{
                    value: searchTerm,
                    onChange: setSearchTerm,
                    placeholder: 'ค้นหาเลขที่เอกสาร, ชื่อลูกค้า...'
                }}
                data={MOCK_DATA}
                columns={[
                    {
                        header: 'เลขที่เอกสาร',
                        key: 'docNo',
                        width: '12%',
                        render: (item) => (
                            <span className="text-sm font-bold text-orange-600 tracking-tight whitespace-nowrap">
                                {item.docNo}
                            </span>
                        ),
                    },
                    {
                        header: 'วันทำสัญญา',
                        key: 'date',
                        width: '10%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                                {item.date}
                            </span>
                        ),
                    },
                    {
                        header: 'ชื่อลูกค้า',
                        key: 'customerName',
                        width: '15%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950">
                                {item.customerName}
                            </span>
                        ),
                    },
                    {
                        header: 'รหัสสินค้า',
                        key: 'productCode',
                        width: '15%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950 text-xs font-mono">
                                {item.productCode}
                            </span>
                        ),
                    },
                    {
                        header: 'ราคาสุทธิ',
                        key: 'netPrice',
                        align: 'right',
                        width: '10%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                                ฿{item.netPrice.toLocaleString()}
                            </span>
                        ),
                    },
                    {
                        header: 'ยอดคงเหลือ',
                        key: 'balance',
                        align: 'right',
                        width: '10%',
                        render: (item) => (
                            <span className="text-sm font-semibold text-gray-950 tabular-nums whitespace-nowrap">
                                ฿{item.balance.toLocaleString()}
                            </span>
                        ),
                    },
                    {
                        header: 'สถานะ',
                        key: 'status',
                        align: 'center',
                        width: '10%',
                        render: (item) => getStatusBadge(item.status),
                    },
                    {
                        header: 'เครื่องมือ',
                        key: 'tools',
                        align: 'right',
                        width: '10%',
                        render: () => (
                            <div className="flex justify-end gap-2">
                                <button className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all group/btn">
                                    <TbEdit className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                                </button>
                                <button className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-emerald-600 hover:border-emerald-500 hover:bg-emerald-50 hover:shadow-lg transition-all group/btn">
                                    <TbCheckupList className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                                </button>
                                <button className="w-10 h-10 rounded-xl flex items-center justify-center bg-white border-2 border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 hover:shadow-lg transition-all group/btn">
                                    <TbTrash className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                                </button>
                            </div>
                        ),
                    },
                ]}
                pagination={{
                    currentPage,
                    totalItems: MOCK_DATA.length,
                    pageSize,
                    onPageChange: setCurrentPage,
                    onPageSizeChange: setPageSize,
                }}
            />
        </div>
    );
};

export default MonthlyIncomeDashboard;
