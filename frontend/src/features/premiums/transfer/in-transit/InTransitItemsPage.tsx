/**
 * หน้า "รายการสินค้าระหว่างทาง" (In-Transit Items Page)
 * โครงหน้า list อิง WarehouseTransferPage
 */
import { useState } from 'react';
import {
    TbTruckDelivery,
    TbFileText,
    TbDownload,
    TbCalendar,
    TbBox,
    TbCheck,
    TbArrowsLeftRight,
    TbX,
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import {
    ScrollToTop,
    DashboardMainTable,
    FeatureCard,
    SummaryCard,
    PremiumsPageHeader,
} from '@/features/premiums/components';

interface InTransitRow {
    id?: string | number;
    transfer_code: string;
    transfer_date: string;
    transfer_type: string;
    from_name: string;
    to_name: string;
    approver: string;
    qty: number;
}

const InTransitItemsPage = () => {
    const [search, setSearch] = useState('');
    const [showExportPreview, setShowExportPreview] = useState(false);
    const [exportType, setExportType] = useState<'excel' | 'pdf'>('excel');

    const handleConfirmExport = () => {
        setShowExportPreview(false);
        void Swal.fire('สำเร็จ', `ส่งออกไฟล์ ${exportType.toUpperCase()} เรียบร้อยแล้ว`, 'success');
    };

    const rows: InTransitRow[] = [];

    const filteredRows = rows.filter(
        r =>
            r.transfer_code.toLowerCase().includes(search.toLowerCase()) ||
            r.from_name.toLowerCase().includes(search.toLowerCase()) ||
            r.to_name.toLowerCase().includes(search.toLowerCase()),
    );

    const totalQty = rows.reduce((acc, curr) => acc + curr.qty, 0);

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PremiumsPageHeader
                        icon={TbTruckDelivery}
                        title="รายการสินค้าระหว่างทาง"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'สินค้าระหว่างทาง', active: true },
                        ]}
                        noIconBorder={true}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <div className="md:col-span-1">
                        <FeatureCard
                            variant="accent"
                            icon={TbDownload}
                            title="Export รายการ"
                            description="ดาวน์โหลดรายการสินค้าระหว่างทางเป็น Excel"
                            onClick={() => {
                                setExportType('excel');
                                setShowExportPreview(true);
                            }}
                        />
                    </div>

                    <div className="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                        <SummaryCard
                            icon={TbArrowsLeftRight}
                            label="ใบโอนระหว่างทาง"
                            value={rows.length}
                            unit="ใบ"
                            color="orange"
                            isActive={true}
                        />
                        <SummaryCard
                            icon={TbTruckDelivery}
                            label="สินค้าระหว่างทาง"
                            value={totalQty}
                            unit="รายการ"
                            color="blue"
                        />
                        <SummaryCard icon={TbCheck} label="โอนย้ายสำเร็จ" value={0} unit="รายการ" color="emerald" />
                        <SummaryCard icon={TbBox} label="สินค้ารอรับเข้า" value={0} unit="รายการ" color="purple" />
                    </div>
                </div>

                <DashboardMainTable<InTransitRow>
                    title="รายการสินค้าระหว่างทาง"
                    subtitle="IN-TRANSIT INVENTORY LIST"
                    icon={TbTruckDelivery}
                    data={filteredRows}
                    isWhiteHeader={true}
                    emptyMessage="ไม่พบรายการสินค้าระหว่างทาง"
                    searchConfig={{
                        value: search,
                        onChange: setSearch,
                        placeholder: 'ค้นหาเลขที่โอน, ต้นทาง, ปลายทาง...',
                    }}
                    headerActions={
                        <button
                            type="button"
                            onClick={() => {
                                setExportType('pdf');
                                setShowExportPreview(true);
                            }}
                            className="h-10 px-4 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
                        >
                            <TbFileText size={16} />
                            <span>Export PDF</span>
                        </button>
                    }
                    columns={[
                        {
                            header: 'เลขที่โอน / ใบส่งของ',
                            key: 'transfer_code',
                            render: item => (
                                <div className="flex flex-col">
                                    <span className="text-primary-600 font-bold tracking-tight">
                                        {item.transfer_code}
                                    </span>
                                    <div className="flex items-center gap-2 text-gray-400 text-xs mt-0.5">
                                        <TbCalendar size={14} />
                                        <span>{item.transfer_date}</span>
                                    </div>
                                </div>
                            ),
                            width: '200px',
                        },
                        {
                            header: 'ประเภทการโอน',
                            key: 'transfer_type',
                            render: item => (
                                <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold uppercase tracking-wider border border-slate-200">
                                    {item.transfer_type}
                                </span>
                            ),
                            width: '150px',
                        },
                        {
                            header: 'ต้นทาง (From)',
                            key: 'from_name',
                            render: item => (
                                <span className="font-bold text-slate-700">{item.from_name}</span>
                            ),
                        },
                        {
                            header: 'ปลายทาง (To)',
                            key: 'to_name',
                            render: item => (
                                <span className="font-bold text-slate-700">{item.to_name}</span>
                            ),
                        },
                        {
                            header: 'ผู้อนุมัติ',
                            key: 'approver',
                            render: item => (
                                <span className="text-gray-500 font-medium">{item.approver}</span>
                            ),
                            width: '120px',
                        },
                        {
                            header: 'จำนวน',
                            key: 'qty',
                            render: item => (
                                <div className="inline-block px-4 py-2 bg-primary-50 rounded-xl text-primary-600 font-black">
                                    {item.qty}
                                </div>
                            ),
                            align: 'center',
                            width: '100px',
                        },
                    ]}
                />
            </div>
            
            {showExportPreview && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowExportPreview(false)} />
                    <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                                    <TbDownload size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">พรีวิวข้อมูลก่อนส่งออก ({exportType.toUpperCase()})</h3>
                                    <p className="text-xs text-gray-500">ตรวจสอบความถูกต้องของรายการสินค้าระหว่างทางทั้งหมด {filteredRows.length} รายการ</p>
                                </div>
                            </div>
                            <button onClick={() => setShowExportPreview(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-lg hover:bg-gray-50">
                                <TbX size={24} />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-auto p-6">
                            {filteredRows.length > 0 ? (
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 sticky top-0">
                                        <tr>
                                            <th className="px-4 py-3 font-bold rounded-l-lg">เลขที่โอน</th>
                                            <th className="px-4 py-3 font-bold">ประเภท</th>
                                            <th className="px-4 py-3 font-bold">ต้นทาง</th>
                                            <th className="px-4 py-3 font-bold">ปลายทาง</th>
                                            <th className="px-4 py-3 font-bold text-center rounded-r-lg">จำนวน</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredRows.map((row, idx) => (
                                            <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                                                <td className="px-4 py-3 font-medium text-gray-900">{row.transfer_code}</td>
                                                <td className="px-4 py-3 text-gray-600">{row.transfer_type}</td>
                                                <td className="px-4 py-3 text-gray-600">{row.from_name}</td>
                                                <td className="px-4 py-3 text-gray-600">{row.to_name}</td>
                                                <td className="px-4 py-3 text-center font-bold text-primary-600">{row.qty}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="text-center py-10 text-gray-500">
                                    ไม่มีรายการที่จะส่งออก
                                </div>
                            )}
                        </div>
                        
                        <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50 rounded-b-2xl">
                            <button
                                type="button"
                                onClick={() => setShowExportPreview(false)}
                                className="px-5 py-2.5 rounded-xl font-bold text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                            >
                                ยกเลิก
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmExport}
                                disabled={filteredRows.length === 0}
                                className="px-5 py-2.5 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-700 transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <TbCheck size={18} />
                                ยืนยันการส่งออก
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            <ScrollToTop />
        </div>
    );
};

export default InTransitItemsPage;
