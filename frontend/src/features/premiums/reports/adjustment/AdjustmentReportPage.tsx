import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbAdjustments, TbDownload, TbPlayerPlay, TbPrinter } from 'react-icons/tb';
import { Button } from '@/components';
import {
    LookupModal,
    ReportPageShell,
    type LookupColumn,
} from '@/features/premiums/components';
import AdjustmentReportFilters from './components/AdjustmentReportFilters';
import AdjustmentReportOptionsPanel from './components/AdjustmentReportOptionsPanel';
import ReportTable from '../components/ReportTable';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    PRODUCT_GROUP_LOOKUP,
    type AdjustmentReportFilter,
} from '@/regionAPI/pr/pr_reports_adjustment/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const AdjustmentReportPage = () => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState<AdjustmentReportFilter>(INITIAL_FILTER);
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
            icon={TbAdjustments}
            title="รายงานการปรับปรุงยอดสินค้า"
            breadcrumbs={[
                { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
                { label: 'รายงาน', onClick: () => navigate('/premiums/reports') },
                { label: 'รายงานการปรับปรุงยอดสินค้า', active: true },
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
                <AdjustmentReportFilters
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
                    onLookupProductGroup={() =>
                        openLookup(
                            'เลือกกลุ่มสินค้า',
                            codeNameColumns,
                            PRODUCT_GROUP_LOOKUP,
                            (row) => {
                                setFilters((prev) => ({
                                    ...prev,
                                    productGroupCode: String(row.code ?? ''),
                                    productGroupName: String(row.name ?? ''),
                                }));
                                setLookup((l) => ({ ...l, open: false }));
                            },
                        )
                    }
                />
            }
            optionsPanel={<AdjustmentReportOptionsPanel filters={filters} onChange={setFilters} />}
            results={showResult ? <ReportTable type="general" data={[]} /> : null}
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

export default AdjustmentReportPage;
