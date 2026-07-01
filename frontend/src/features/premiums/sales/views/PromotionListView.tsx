/**
 * PromotionListView - มุมมองรายชื่อแคมเปญโปรโมชัน
 */
import { memo } from 'react';
import type { PromotionConfig } from '@/regionAPI/pr/pageHooks/sales/types';
import PromotionHistory from '../components/promotion/PromotionHistory';

interface PromotionListViewProps {
    promotions: PromotionConfig[];
    search: string;
    onSearchChange: (value: string) => void;
    onNew: () => void;
    onHistory: () => void;
    onSelect: (promo: PromotionConfig) => void;
    getStatus: (start: string, end: string) => { label: string; color: string };
}

const PromotionListView = memo<PromotionListViewProps>(({
    promotions,
    search,
    onSearchChange,
    onNew,
    onHistory,
    onSelect,
    getStatus
}) => {
    return (
        <PromotionHistory
            promotions={promotions}
            search={search}
            setSearch={onSearchChange}
            onNew={onNew}
            onHistory={onHistory}
            onSelect={onSelect}
            getStatus={getStatus}
        />
    );
});

PromotionListView.displayName = 'PromotionListView';

export default PromotionListView;
