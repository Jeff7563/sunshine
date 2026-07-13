import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbDownload, TbHistory, TbPlayerPlay, TbPrinter } from 'react-icons/tb';
import { Button } from '@/components';
import {
    LookupModal,
    ReportPageShell,
    type LookupColumn,
} from '@/features/premiums/components';
import MovementReportFilters from './components/MovementReportFilters';
import MovementReportOptionsPanel from './components/MovementReportOptionsPanel';
import MovementReportTable from '../components/MovementReportTable';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    PRODUCT_LOOKUP,
    PRODUCT_GROUP_LOOKUP,
    type MovementReportFilter,
} from '@/regionAPI/pr/pr_reports_movement/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const MovementReportPage = () => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState<MovementReportFilter>(INITIAL_FILTER);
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
            icon={TbHistory}
            title="รายงานสต็อกการ์ด แบบค่าเฉลี่ย"
            breadcrumbs={[
                { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
                { label: 'รายงาน', onClick: () => navigate('/premiums/reports') },
                { label: 'รายงานสต็อกการ์ด แบบค่าเฉลี่ย', active: true },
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
                <MovementReportFilters
                    filters={filters}
                    onChange={setFilters}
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
                    onLookupFromProduct={() =>
                        openLookup(
                            'เลือกรหัสสินค้า',
                            codeNameColumns,
                            PRODUCT_LOOKUP,
                            (row) => {
                                setFilters((prev) => ({
                                    ...prev,
                                    fromProductCode: String(row.code ?? ''),
                                }));
                                setLookup((l) => ({ ...l, open: false }));
                            },
                        )
                    }
                />
            }
            optionsPanel={<MovementReportOptionsPanel filters={filters} onChange={setFilters} />}
            results={showResult ? <MovementReportTable data={[]} /> : null}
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

export default MovementReportPage;
