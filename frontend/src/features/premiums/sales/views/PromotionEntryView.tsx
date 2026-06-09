/**
 * PromotionEntryView - มุมมองบันทึกข้อมูลแคมเปญโปรโมชัน
 */
import { memo } from 'react';
import type { PromotionConfig } from '../types';
import PromotionForm from '../components/promotion/PromotionForm';

interface PromotionEntryViewProps {
    form: any;
    onFormChange: (value: any) => void;
    entryTab: 'info' | 'products' | 'setup';
    onTabChange: (tab: 'info' | 'products' | 'setup') => void;
    selectedPromo: PromotionConfig | null;
    onBack: () => void;
    onInquiry: () => void;
    onSubmit: () => void;
}

const PromotionEntryView = memo<PromotionEntryViewProps>(({
    form,
    onFormChange,
    entryTab,
    onTabChange,
    selectedPromo,
    onBack,
    onInquiry,
    onSubmit
}) => {
    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
                <PromotionForm
                    form={form}
                    setForm={onFormChange}
                    entryTab={entryTab}
                    setEntryTab={onTabChange}
                    selectedPromo={selectedPromo}
                    onBack={onBack}
                    onInquiry={onInquiry}
                    onSubmit={onSubmit}
                />
            </div>
        </div>
    );
});

PromotionEntryView.displayName = 'PromotionEntryView';

export default PromotionEntryView;
