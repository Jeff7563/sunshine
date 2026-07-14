import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbDownload, TbMoodEmpty, TbPlayerPlay, TbPrinter } from 'react-icons/tb';
import { Button } from '@/components';
import {
    LookupModal,
    ReportPageShell,
    type LookupColumn,
} from '@/features/premiums/components';
import NonMovingReportFilters from './components/NonMovingReportFilters';
import NonMovingReportOptionsPanel from './components/NonMovingReportOptionsPanel';
import ReportTable from '../components/ReportTable';
import { INITIAL_FILTER, PRODUCT_GROUP_LOOKUP, type NonMovingReportFilter } from '@/regionAPI/pr/pr_reports_non_moving/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const NonMovingReportPage = () => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState<NonMovingReportFilter>(INITIAL_FILTER);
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
            icon={TbMoodEmpty}
            title="รายงานสินค้าที่ไม่เคลื่อนไหว (Dead Stock)"
            breadcrumbs={[
                { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
                { label: 'รายงาน', onClick: () => navigate('/premiums/reports') },
                { label: 'รายงานสินค้าที่ไม่เคลื่อนไหว', active: true },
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
                <NonMovingReportFilters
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
                />
            }
            optionsPanel={<NonMovingReportOptionsPanel filters={filters} onChange={setFilters} />}
            results={showResult ? <ReportTable type="non-moving" data={[]} /> : null}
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

export default NonMovingReportPage;
