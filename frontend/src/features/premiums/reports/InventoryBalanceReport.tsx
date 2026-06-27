/**
 * หน้า "รายงานสินค้าคงเหลือ" (Inventory Balance Report Page)
 * ทำหน้าที่แสดงผลและวิเคราะห์ยอดคงเหลือของสินค้าพรีเมียมและอะไหล่ในสต๊อก
 */
import { useState } from 'react';
import { TbTable } from 'react-icons/tb';

// Import ui Data & Components
const INITIAL_INVENTORY_FILTERS = { dateFrom: '', dateTo: '', branch: 'all', category: 'all' };
const INVENTORY_DATA_UI_ONLY: any[] = [];
import InventoryReportHeader from './components/InventoryReportHeader';
import InventoryReportFilters from './components/InventoryReportFilters';
import InventoryReportTable from './components/InventoryReportTable';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

const InventoryBalanceReport = () => {
    // --- State สำหรับเก็บค่าตัวกรอง (Filter States) ---
    const [filters, setFilters] = useState(INITIAL_INVENTORY_FILTERS);
    const [reportOption, setReportOption] = useState('all');
    const [sortOption, setSortOption] = useState('partno');
    const [flags, setFlags] = useState({
        excludeZero: true,
        noConsumables: false,
        noBookValue: false
    });
    const [showResult, setShowResult] = useState(false);

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <InventoryReportHeader onProcess={() => setShowResult(true)} />

                <InventoryReportFilters 
                    filters={filters}
                    setFilters={setFilters}
                    reportOption={reportOption}
                    setReportOption={setReportOption}
                    sortOption={sortOption}
                    setSortOption={setSortOption}
                    flags={flags}
                    setFlags={setFlags}
                />

                {showResult ? (
                    <InventoryReportTable data={INVENTORY_DATA_UI_ONLY} />
                ) : (
                    <div className="mt-8 bg-white rounded-[2.5rem] border border-gray-100 p-16 text-center shadow-sm border-dashed">
                        <div className="max-w-md mx-auto space-y-6">
                            <div className="w-24 h-24 bg-primary-50 rounded-[32px] flex items-center justify-center mx-auto text-primary-200 mb-4 animate-pulse">
                                <TbTable size={48} />
                            </div>
                            <SectionTitle as="h3" className="text-2xl font-bold text-gray-800">พร้อมประมวลผลข้อมูล</SectionTitle>
                            <BodyText className="text-sm text-gray-400 font-medium leading-relaxed">กรุณาตรวจสอบเงื่อนไขข้างต้นให้ถูกต้อง จากนั้นกดปุ่ม "ประมวลผล" เพื่อดูข้อมูลในรูปแบบตาราง</BodyText>
                        </div>
                    </div>
                )}
            </div>
            <ScrollToTop />
        </div>
    );
};

export default InventoryBalanceReport;
