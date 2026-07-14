import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbDownload, TbPlayerPlay, TbPrinter, TbReceipt } from 'react-icons/tb';
import { Button } from '@/components';
import { ReportPageShell } from '@/features/premiums/components';
import GiveawayTradeReportFilters from './components/GiveawayTradeReportFilters';
import GiveawayTradeReportOptionsPanel from './components/GiveawayTradeReportOptionsPanel';
import ReportTable from '../components/ReportTable';
import { INITIAL_FILTER, type GiveawayTradeReportFilter } from '@/regionAPI/pr/pr_reports_giveaway_trade/constants';

const GiveawayTradeReportPage = () => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState<GiveawayTradeReportFilter>(INITIAL_FILTER);
    const [showResult, setShowResult] = useState(false);

    const handleScreen = () => {
        setShowResult(true);
        setTimeout(() => {
            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
        }, 100);
    };

    return (
        <ReportPageShell
            icon={TbReceipt}
            title="รายงานการค้าของแถม"
            breadcrumbs={[
                { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
                { label: 'รายงาน', onClick: () => navigate('/premiums/reports') },
                { label: 'รายงานการค้าของแถม', active: true },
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
            filters={<GiveawayTradeReportFilters filters={filters} onChange={setFilters} />}
            optionsPanel={<GiveawayTradeReportOptionsPanel />}
            results={showResult ? <ReportTable type="general" data={[]} /> : null}
            scrollRef={scrollRef}
        />
    );
};

export default GiveawayTradeReportPage;
