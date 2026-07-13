/**
 * PromotionEntryView - มุมมองบันทึกข้อมูลแคมเปญโปรโมชัน
 * แท็บหัวข้อด้านบนแบบ stock/receive (LineTabs ในการ์ดฟอร์ม)
 */
import { memo } from 'react';
import { TbDiscount } from 'react-icons/tb';
import type { PromotionConfig } from '@/regionAPI/pr/pr_sales/types';
import PromotionForm from '../components/promotion/PromotionForm';
import { StickyFormHeader, StepFormLayout, ScrollToTop } from '@/features/premiums/components';
import { LineTabs } from '@/components/navigation';

interface PromotionEntryViewProps {
    form: any;
    onFormChange: (value: any) => void;
    entryTab: 'info' | 'products' | 'setup';
    onTabChange: (tab: 'info' | 'products' | 'setup') => void;
    selectedPromo: PromotionConfig | null;
    onBack: () => void;
    onNew: () => void;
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
    onNew,
    onInquiry,
    onSubmit
}) => {
    const tabs = [
        {
            id: 'info',
            label: 'ข้อมูลโปรโมชั่น',
        },
        {
            id: 'products',
            label: 'สินค้าเข้าร่วม',
            badge: form.products?.length > 0 ? form.products.length : undefined,
        },
        {
            id: 'setup',
            label: 'ตั้งค่าราคา',
            badge: form.vehiclePricings?.length > 0 ? form.vehiclePricings.length : undefined,
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title={selectedPromo ? 'แก้ไขแคมเปญโปรโมชัน' : 'สร้างแคมเปญโปรโมชันใหม่'}
                        icon={TbDiscount}
                        onBack={onBack}
                        onCancel={onBack}
                        onSave={onSubmit}
                        onInquiry={onInquiry}
                        onNew={onNew}
                        newLabel="เพิ่มรายการใหม่"
                        saveLabel="บันทึกข้อมูล"
                        isNew={!selectedPromo}
                        docNo={selectedPromo ? `PRM-${selectedPromo.id}` : 'NEW-PROMO'}
                        docLabel="รหัสโปรโมชัน"
                        topOffset="top-[64px]"
                    />
                }
            >
                <div className="relative flex min-w-0 flex-1 flex-col rounded-xl border border-zinc-200 bg-white shadow-sm animate-in fade-in duration-500">
                    <div className="flex items-center justify-between rounded-t-xl border-b border-zinc-100 bg-white px-6">
                        <div className="flex-1">
                            <LineTabs
                                tabs={tabs}
                                activeTab={entryTab}
                                onChange={(id) => onTabChange(id as 'info' | 'products' | 'setup')}
                                className="!static !z-10 !border-none !px-0 !pt-0"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto p-6 md:p-10">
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
            </StepFormLayout>
            <ScrollToTop />
        </div>
    );
});

PromotionEntryView.displayName = 'PromotionEntryView';

export default PromotionEntryView;
