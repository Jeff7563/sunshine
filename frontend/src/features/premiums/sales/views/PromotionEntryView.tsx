/**
 * PromotionEntryView - มุมมองบันทึกข้อมูลแคมเปญโปรโมชัน
 */
import { memo } from 'react';
import { TbDiscount } from 'react-icons/tb';
import type { PromotionConfig } from '@/regionAPI/pr/pageHooks/sales/types';
import PromotionForm from '../components/promotion/PromotionForm';
import { StickyFormHeader, StepFormLayout, ScrollToTop } from '@/features/premiums/components';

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
    
    const steps = [
        {
            id: 'info',
            title: 'ข้อมูลโปรโมชั่น',
            subtitle: 'รายละเอียดแคมเปญ',
            isActive: entryTab === 'info',
            onClick: () => onTabChange('info'),
        },
        {
            id: 'products',
            title: 'สินค้าเข้าร่วม',
            subtitle: `${form.products?.length || 0} รายการ`,
            isActive: entryTab === 'products',
            onClick: () => onTabChange('products'),
        },
        {
            id: 'setup',
            title: 'ตั้งค่าราคา',
            subtitle: `${form.vehiclePricings?.length || 0} รายการ`,
            isActive: entryTab === 'setup',
            onClick: () => onTabChange('setup'),
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title={selectedPromo ? 'แก้ไขแคมเปญโปรโมชัน' : 'สร้างแคมเปญโปรโมชันใหม่'}
                        icon={TbDiscount}
                        onBack={onBack}
                        onSave={onSubmit}
                        onInquiry={onInquiry}
                        docNo={selectedPromo ? `PRM-${selectedPromo.id}` : 'NEW-PROMO'}
                        docLabel="รหัสโปรโมชัน"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
            >
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 animate-in fade-in duration-500">
                    <main className="flex-1 p-6 md:p-10 overflow-auto">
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
                    </main>
                </div>
            </StepFormLayout>
            <ScrollToTop />
        </div>
    );
});

PromotionEntryView.displayName = 'PromotionEntryView';

export default PromotionEntryView;
