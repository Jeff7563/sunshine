/**
 * หน้า "รายงานการรับสินค้า" (Goods Receiving Report Page)
 * ทำหน้าที่ตรวจสอบและสรุปรายการรับเข้าสินค้าพรีเมียมและอะไหล่จากผู้จัดจำหน่าย (Vendors)
 */
import { useState } from 'react';
import { TbTable } from 'react-icons/tb';

// Import ui Data & Components
const INITIAL_RECEIVING_FILTERS = { dateFrom: '', dateTo: '', branch: 'all', supplier: 'all' };
const RECEIVING_DATA_UI_ONLY: any[] = [];
import ReceivingReportHeader from './components/ReceivingReportHeader';
import ReceivingReportFilters from './components/ReceivingReportFilters';
import ReceivingReportTable from './components/ReceivingReportTable';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

const ReceivingReport = () => {
    // --- State สำหรับเก็บค่าตัวกรองข้อมูล (Filter States) ---
    const [filters, setFilters] = useState(INITIAL_RECEIVING_FILTERS);
    const [showResult, setShowResult] = useState(false);

    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                <ReceivingReportHeader onProcess={() => setShowResult(true)} />

                <ReceivingReportFilters 
                    filters={filters}
                    setFilters={setFilters}
                />

                {showResult ? (
                    <ReceivingReportTable data={RECEIVING_DATA_UI_ONLY} />
                ) : (
                    <div className="mt-8 bg-white rounded-[2.5rem] border border-gray-100 p-16 text-center shadow-sm border-dashed">
                        <div className="max-w-md mx-auto space-y-6">
                            <div className="w-24 h-24 bg-primary-50 rounded-[32px] flex items-center justify-center mx-auto text-primary-200 mb-4 animate-pulse">
                                <TbTable size={48} />
                            </div>
                            <SectionTitle as="h3" className="text-2xl font-bold text-gray-800">พร้อมประมวลผลรายงาน</SectionTitle>
                            <BodyText className="text-sm text-gray-400 font-medium leading-relaxed">กรุณาระบุเงื่อนไขวันที่และพารามิเตอร์ที่ต้องการตรวจสอบ จากนั้นกดปุ่ม "ประมวลผล" เพื่อเรียกดูข้อมูลในรูปแบบตาราง</BodyText>
                        </div>
                    </div>
                )}
            </div>
            <ScrollToTop />
        </div>
    );
};

export default ReceivingReport;