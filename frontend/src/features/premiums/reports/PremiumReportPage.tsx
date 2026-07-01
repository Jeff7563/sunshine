/**
 * หน้า "แม่แบบรายงานสินค้าพรีเมียม" (Premium Report Template Page)
 * ทำหน้าที่เป็นโครงสร้างหลัก (Template) สำหรับการแสดงผลรายงานต่างๆ ในระบบพรีเมียม
 */
import { useMemo, useState } from 'react';

// Import ui Data & Components
import type { AuditRecord } from '@/regionAPI/pr/pageHooks/reports/types';
const REPORT_DATA_UI_ONLY: AuditRecord[] = [];
import ReportHeader from './components/ReportHeader';
import ReportFilters from './components/ReportFilters';
import ReportTable from './components/ReportTable';
import { ScrollToTop } from '@/features/premiums/components';

interface ReportPageProps {
    title: string;
    description: string;
    type?: 'general' | 'sales' | 'non-moving' | 'receive' | 'transfer' | 'stock-balance';
}

const PremiumReportPage = ({ title, description, type = 'general' }: ReportPageProps) => {
    const [search, setSearch] = useState('');

    const reportData: AuditRecord[] = useMemo(() => {
        return REPORT_DATA_UI_ONLY;
    }, [type]);

    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                <ReportHeader title={title} description={description} />
                <ReportFilters type={type} search={search} setSearch={setSearch} />
                <ReportTable type={type} data={reportData} />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default PremiumReportPage;
