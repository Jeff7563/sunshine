import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBox, TbDownload, TbPlayerPlay, TbPrinter } from 'react-icons/tb';
import { Button } from '@/components';
import {
    LookupModal,
    ReportPageShell,
    type LookupColumn,
} from '@/features/premiums/components';
import StockBalanceReportFilters from './components/StockBalanceReportFilters';
import StockBalanceReportOptionsPanel from './components/StockBalanceReportOptionsPanel';
import InventoryReportTable from '../components/InventoryReportTable';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    PRODUCT_GROUP_LOOKUP,
    PRODUCT_LOOKUP,
    VENDOR_LOOKUP,
    BRAND_LOOKUP,
    type StockBalanceReportFilter,
} from '@/regionAPI/pr/pr_reports_stock_balance/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const StockBalanceReportPage = () => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState<StockBalanceReportFilter>(INITIAL_FILTER);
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
            icon={TbBox}
            title="รายงานสินค้าคงเหลือ"
            breadcrumbs={[
                { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
                { label: 'รายงาน', onClick: () => navigate('/premiums/reports') },
                { label: 'รายงานสินค้าคงเหลือ', active: true },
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
                <StockBalanceReportFilters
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
                    onLookupVendor={() =>
                        openLookup('เลือก Vendor', codeNameColumns, VENDOR_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                vendorCode: String(row.code ?? ''),
                                vendorName: String(row.name ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                    onLookupBrand={() =>
                        openLookup('เลือกยี่ห้อสินค้า', codeNameColumns, BRAND_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                brandCode: String(row.code ?? ''),
                                brandName: String(row.name ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                />
            }
            optionsPanel={<StockBalanceReportOptionsPanel filters={filters} onChange={setFilters} />}
            results={showResult ? <InventoryReportTable data={[]} /> : null}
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

export default StockBalanceReportPage;
