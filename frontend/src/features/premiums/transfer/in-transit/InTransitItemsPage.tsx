/**
 * หน้า "รายการสินค้าระหว่างทาง" (In-Transit Items Page)
 * ทำหน้าที่จัดการและติดตามสถานะสินค้าพรีเมียมหรืออะไหล่ที่อยู่ระหว่างการโอนย้าย/จัดส่ง
 * คุณสมบัติหลัก:
 * 1. ตรวจสอบรายการสินค้าที่ส่งออกจากต้นทางแล้วแต่ยังไม่ถึงปลายทาง (In-Transit)
 * 2. ระบบยืนยันการรับสินค้าเข้าสต๊อก (Receive Confirmation) ผ่าน Modal
 * 3. ค้นหาและกรองรายการตามเลขที่ใบโอน หรือข้อมูลตัวถัง/สินค้า
 * 4. แสดงภาพรวมสถิติจำนวนรายการที่ค้างรับ
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbTruckDelivery, TbSearch, TbFileText, TbDownload, TbCalendar } from 'react-icons/tb';
import { 
    StickyFormHeader, 
    ScrollToTop, 
    SectionTitle, 
    BodyText, 
    StepFormLayout, 
    DashboardMainTable,
    SearchBar,
    FeatureCard,
    SummaryCard
} from '@/features/premiums/components';

interface InTransitRow {
    transfer_code: string;
    transfer_date: string;
    transfer_type: string;
    from_name: string;
    to_name: string;
    approver: string;
    qty: number;
}

const InTransitItemsPage = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');

    // ui data
    const rows: InTransitRow[] = [
        {
            transfer_code: 'TR-2604001',
            transfer_date: '2026-04-20',
            transfer_type: 'คลัง -> คลัง',
            from_name: 'คลังหลัก',
            to_name: 'สาขาย่อย A',
            approver: 'Admin',
            qty: 5
        }
    ];

    const filteredRows = rows.filter(r => 
        r.transfer_code.toLowerCase().includes(search.toLowerCase()) ||
        r.from_name.toLowerCase().includes(search.toLowerCase()) ||
        r.to_name.toLowerCase().includes(search.toLowerCase())
    );

    const steps = [
        {
            id: 'in-transit',
            title: 'สินค้าระหว่างทาง',
            subtitle: `${filteredRows.length} รายการ`,
            isActive: true,
            onClick: () => undefined,
        },
    ];

    const tools = (
        <>
            <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
                <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center text-lg">
                        <TbTruckDelivery />
                    </div>
                    <div className="min-w-0">
                        <BodyText className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">Inventory Status</BodyText>
                        <BodyText className="mt-2 text-sm font-semibold text-slate-900">สินค้าระหว่างทาง</BodyText>
                        <BodyText className="mt-2 text-xs text-zinc-500 leading-relaxed">ตรวจสอบรายการที่ส่งออกจากต้นทางแล้วแต่ยังไม่ถึงปลายทาง</BodyText>
                    </div>
                </div>
            </div>

            <div className="space-y-3">
                <FeatureCard
                    variant="accent"
                    icon={TbDownload}
                    title="Export Data"
                    description="ดาวน์โหลดรายการเป็นไฟล์ Excel"
                    onClick={() => {}}
                />
                <FeatureCard
                    variant="default"
                    icon={TbFileText}
                    title="พิมพ์ใบสรุปรายการ"
                    description="สร้างไฟล์ PDF สรุปรายการค้างรับ"
                    onClick={() => {}}
                />
            </div>
        </>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="รายการสินค้าระหว่างทาง"
                        icon={TbTruckDelivery}
                        onBack={() => navigate('/premiums')}
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="space-y-8 animate-in fade-in duration-700">
                    {/* Summary Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <SummaryCard
                            icon={TbFileText}
                            label="จำนวนใบโอนระหว่างทาง"
                            value={rows.length}
                            unit="ใบ"
                            color="orange"
                            isActive={true}
                        />
                        <SummaryCard
                            icon={TbTruckDelivery}
                            label="จำนวนสินค้าทั้งหมด"
                            value={rows.reduce((acc, curr) => acc + curr.qty, 0)}
                            unit="รายการ"
                            color="blue"
                            isActive={false}
                        />
                    </div>

                    {/* Main Table */}
                    <div className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm overflow-hidden">
                        <DashboardMainTable<InTransitRow>
                            title="รายการสินค้าระหว่างทาง"
                            subtitle="IN-TRANSIT INVENTORY LIST"
                            icon={TbTruckDelivery}
                            data={filteredRows}
                            headerActions={
                                <>
                                    <SearchBar
                                        value={search}
                                        onChange={setSearch}
                                        placeholder="ค้นหาเลขที่โอน, ต้นทาง, ปลายทาง..."
                                        width="w-80"
                                    />
                                    <button 
                                        onClick={() => {}} 
                                        className="h-10 px-6 rounded-xl bg-slate-800 text-white flex items-center justify-center gap-2 font-bold text-xs hover:bg-slate-900 transition-all shadow-sm active:scale-95"
                                    >
                                        <TbFileText size={16} /> Export PDF
                                    </button>
                                </>
                            }
                            columns={[
                                {
                                    header: 'เลขที่โอน / ใบส่งของ',
                                    key: 'transfer_code',
                                    render: (item) => (
                                        <div className="flex flex-col">
                                            <span className="text-primary-600 font-bold tracking-tight group-hover:underline">{item.transfer_code}</span>
                                            <div className="flex items-center gap-2 text-gray-400 text-xs mt-0.5">
                                                <TbCalendar size={14} />
                                                <span>{item.transfer_date}</span>
                                            </div>
                                        </div>
                                    ),
                                    width: '200px'
                                },
                                {
                                    header: 'ประเภทการโอน',
                                    key: 'transfer_type',
                                    render: (item) => (
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-gray-200">
                                            {item.transfer_type}
                                        </span>
                                    ),
                                    width: '150px'
                                },
                                {
                                    header: 'ต้นทาง (From)',
                                    key: 'from_name',
                                    render: (item) => <span className="font-bold text-slate-700">{item.from_name}</span>
                                },
                                {
                                    header: 'ปลายทาง (To)',
                                    key: 'to_name',
                                    render: (item) => <span className="font-bold text-slate-700">{item.to_name}</span>
                                },
                                {
                                    header: 'ผู้อนุมัติ',
                                    key: 'approver',
                                    render: (item) => <span className="text-gray-500 font-medium">{item.approver}</span>,
                                    width: '120px'
                                },
                                {
                                    header: 'จำนวน',
                                    key: 'qty',
                                    render: (item) => (
                                        <div className="inline-block px-4 py-2 bg-primary-50 rounded-xl text-primary-600 font-black">{item.qty}</div>
                                    ),
                                    align: 'center',
                                    width: '100px'
                                }
                            ]}
                        />
                    </div>
                </div>
            </StepFormLayout>
            <ScrollToTop />
        </div>
    );
};

export default InTransitItemsPage;
