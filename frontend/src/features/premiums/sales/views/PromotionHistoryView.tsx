/**
 * PromotionHistoryView - มุมมองประวัติการใช้งานแคมเปญโปรโมชัน
 */
import { memo } from 'react';
import type { PromotionConfig } from '@/regionAPI/pr/pageHooks/sales/types';
import PromotionUsageHistory from '../components/promotion/PromotionUsageHistory';

interface PromotionHistoryViewProps {
    saleRecords: any[];
    promotions: PromotionConfig[];
    onBack: () => void;
}

const PromotionHistoryView = memo<PromotionHistoryViewProps>(({
    saleRecords,
    promotions,
    onBack
}) => {
    return (
        <PromotionUsageHistory
            saleRecords={saleRecords}
            promotions={promotions}
            onBack={onBack}
        />
    );
});

PromotionHistoryView.displayName = 'PromotionHistoryView';

export default PromotionHistoryView;
