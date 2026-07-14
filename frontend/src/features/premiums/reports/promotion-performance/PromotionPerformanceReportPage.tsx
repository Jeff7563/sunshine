import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbDownload, TbPackageImport, TbPlayerPlay, TbPrinter } from 'react-icons/tb';
import { Button } from '@/components';
import {
    LookupModal,
    ReportPageShell,
    type LookupColumn,
} from '@/features/premiums/components';
import PromotionPerformanceFilters from './components/PromotionPerformanceFilters';
import PromotionPerformanceOptionsPanel from './components/PromotionPerformanceOptionsPanel';
import PromotionPerformanceReportTable from './components/PromotionPerformanceReportTable';
import type { PromotionPerformanceRecord } from './components/PromotionPerformanceReportTable';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    type PromotionPerformanceFilter,
} from '@/regionAPI/pr/pr_reports_promotion_performance/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const REPORT_DATA: PromotionPerformanceRecord[] = [];

const PromotionPerformanceReportPage = () => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState<PromotionPerformanceFilter>(INITIAL_FILTER);
    const [showResult, setShowResult] = useState(false);
    const [lookup, setLookup] = useState<LookupState>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    const openLookup = (
        title: string,
        columns: LookupColumn[],
        data: Record<string, unknown>[],
        onSelect: (row: Record<string, unknown>) => void,
    ) => {
        setLookup({ open: true, title, columns, data, onSelect });
    };

    const codeNameColumns: LookupColumn[] = [
        { key: 'code', label: 'รหัส' },
        { key: 'name', label: 'ชื่อ' },
    ];

    const handleScreen = () => {
        setShowResult(true);
        setTimeout(() => {
            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
        }, 100);
    };

    return (
        <ReportPageShell
            icon={TbPackageImport}
            title="รายงานผลโปรโมชัน"
            breadcrumbs={[
                { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
                { label: 'รายงาน', onClick: () => navigate('/premiums/reports') },
                { label: 'รายงานผลโปรโมชัน', active: true },
            ]}
            onBack={() => navigate(-1)}
            actions={
                <>
                    <Button
                        variant="outline"
                        icon={TbDownload}
                        onClick={() => window.alert('Export')}
                    >
                        Export Excel
                    </Button>
                    <Button variant="dark" icon={TbPrinter} onClick={() => window.print()}>
                        Print
                    </Button>
                    <Button variant="primary" icon={TbPlayerPlay} onClick={handleScreen}>
                        ประมวลผลหน้าจอ
                    </Button>
                </>
            }
            filters={
                <PromotionPerformanceFilters
                    filters={filters}
                    onChange={setFilters}
                    onLookupBranch={() =>
                        openLookup('เลือกสาขา', codeNameColumns, BRANCH_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                branchCode: String(row.code ?? ''),
                                branchName: String(row.name ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                />
            }
            optionsPanel={<PromotionPerformanceOptionsPanel filters={filters} onChange={setFilters} />}
            results={showResult ? <PromotionPerformanceReportTable data={REPORT_DATA} /> : null}
            scrollRef={scrollRef}
            footer={
                <LookupModal
                    open={lookup.open}
                    title={lookup.title}
                    columns={lookup.columns}
                    data={lookup.data}
                    onSelect={lookup.onSelect}
                    onClose={() => setLookup((l) => ({ ...l, open: false }))}
                    selectOnRowClick
                />
            }
        />
    );
};

export default PromotionPerformanceReportPage;
