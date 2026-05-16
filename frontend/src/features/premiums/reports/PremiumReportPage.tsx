/**
 * หน้า "แม่แบบรายงานสินค้าพรีเมียม" (Premium Report Template Page)
 * ทำหน้าที่เป็นโครงสร้างหลัก (Template) สำหรับการแสดงผลรายงานต่างๆ ในระบบพรีเมียม
 */
import { useMemo, useState } from 'react';

// Import Mock Data & Components
import { 
    REPORT_STOCK_BALANCE as MOCK_STOCK_BALANCE, 
    REPORT_NON_MOVING as MOCK_NON_MOVING, 
    REPORT_SALES_AUDIT as MOCK_SALES_AUDIT, 
    REPORT_GENERAL_AUDIT as MOCK_GENERAL_AUDIT 
} from '@/mocks';
import type { AuditRecord } from './types';
import ReportHeader from './components/ReportHeader';
import ReportFilters from './components/ReportFilters';
import ReportTable from './components/ReportTable';

interface ReportPageProps {
    title: string;
    description: string;
    type?: 'general' | 'sales' | 'non-moving' | 'receive' | 'transfer' | 'stock-balance';
}

const PremiumReportPage = ({ title, description, type = 'general' }: ReportPageProps) => {
    const [search, setSearch] = useState('');

    // Mock audit data adjusted based on type
    const reportData: AuditRecord[] = useMemo(() => {
        if (type === 'stock-balance') return MOCK_STOCK_BALANCE;
        if (type === 'non-moving') return MOCK_NON_MOVING;
        if (type === 'sales') return MOCK_SALES_AUDIT;
        return MOCK_GENERAL_AUDIT;
    }, [type]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <ReportHeader title={title} description={description} />
            <ReportFilters type={type} search={search} setSearch={setSearch} />
            <ReportTable type={type} data={reportData} />
        </div>
    );
};

export default PremiumReportPage;
