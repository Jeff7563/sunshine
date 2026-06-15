/**
 * หน้า "รายงานความเคลื่อนไหวสินค้า" (Inventory Movement Report Page)
 * ทำหน้าที่แสดงประวัติการรับ-จ่าย (In/Out) และความเคลื่อนไหวของสต๊อกสินค้าพรีเมียมในช่วงเวลาที่กำหนด
 */
import { useState } from 'react';
import { TbTable } from 'react-icons/tb';

// Import ui Data & Components
const INITIAL_MOVEMENT_FILTERS = { dateFrom: '', dateTo: '', branch: 'all', category: 'all' };
const MOVEMENT_DATA_UI_ONLY: any[] = [];
import MovementReportHeader from './components/MovementReportHeader';
import MovementReportFilters from './components/MovementReportFilters';
import MovementReportTable from './components/MovementReportTable';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

const MovementReport = () => {
    // --- State สำหรับเก็บค่าตัวกรองข้อมูล (Filter States) ---
    const [filters, setFilters] = useState(INITIAL_MOVEMENT_FILTERS);
    const [option, setOption] = useState('payable');
    const [onlyMovement, setOnlyMovement] = useState(false);
    const [showResult, setShowResult] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-6 py-6 animate-in fade-in duration-500">
            <MovementReportHeader onProcess={() => setShowResult(true)} />

            <MovementReportFilters 
                filters={filters}
                setFilters={setFilters}
                option={option}
                setOption={setOption}
                onlyMovement={onlyMovement}
                setOnlyMovement={setOnlyMovement}
            />

            {showResult ? (
                <MovementReportTable data={MOVEMENT_DATA_UI_ONLY} />
            ) : (
                <div className="mt-8 bg-white rounded-[40px] border border-gray-100 p-16 text-center shadow-sm border-dashed">
                    <div className="max-w-md mx-auto space-y-6">
                        <div className="w-24 h-24 bg-primary-50 rounded-[32px] flex items-center justify-center mx-auto text-primary-200 mb-4 animate-pulse">
                            <TbTable size={48} />
                        </div>
                        <SectionTitle as="h3" className="text-2xl font-bold text-gray-800">พร้อมประมวลผลข้อมูล</SectionTitle>
                        <BodyText className="text-sm text-gray-400 font-medium leading-relaxed">กรุณาตรวจสอบเงื่อนไขข้างต้นให้ถูกต้อง จากนั้นกดปุ่ม "ประมวลผล" เพื่อดูประวัติการเคลื่อนไหวของสินค้า</BodyText>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MovementReport;