/**
 * หน้า "โปรโมชันการขาย" (Sales Promotion Page)
 * ทำหน้าที่จัดการแคมเปญโปรโมชัน ติดตามสิทธิประโยชน์ และวิเคราะห์ผลลัพธ์การใช้งานโปรโมชันในระบบ Sunshine
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { ScrollToTop } from '@/components';

// Import types & Views
import type { PromotionConfig } from './types';
import PromotionListView from './views/PromotionListView';
import PromotionEntryView from './views/PromotionEntryView';
import PromotionHistoryView from './views/PromotionHistoryView';
import PromotionInquiryModal from './components/promotion/PromotionInquiryModal';

// Constants
const INITIAL_PROMOTION_FORM = {
    name: '',
    type: 'discount',
    discountPercent: 0,
    minPurchase: 0,
    salesCommissionPercent: 0,
    startDate: '',
    endDate: '',
    products: [],
    branches: [],
    branchCondition: 'all',
    customerGroups: [],
    groupCondition: 'all',
    vehicleBrands: [],
    motorcycleTypes: [],
    paymentTypes: [],
    vehiclePricings: []
};
const PROMOTIONS_UI_ONLY: PromotionConfig[] = [];
const SALE_RECORDS_UI_ONLY: any[] = [];
const INQUIRY_PRODUCTS_UI_ONLY: any[] = [];

const SalesPromotionPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry' | 'history'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'products' | 'setup'>('info');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquiryType, setInquiryType] = useState<'promotion' | 'product'>('promotion');

    // Data State
    const [promotions, setPromotions] = useState<PromotionConfig[]>(PROMOTIONS_UI_ONLY);
    const [saleRecords] = useState(SALE_RECORDS_UI_ONLY);
    const [selectedPromo, setSelectedPromo] = useState<PromotionConfig | null>(null);
    const [form, setForm] = useState(INITIAL_PROMOTION_FORM as any);

    const submitPromotion = () => {
        if (!form.name || form.products.length === 0) {
            void Swal.fire({
                title: 'ข้อมูลไม่ครบ',
                text: 'กรุณาระบุชื่อแคมเปญและสินค้าที่เข้าร่วม',
                icon: 'warning',
                confirmButtonColor: '#ea580c',
                customClass: { popup: 'rounded-[2rem]' }
            });
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการบันทึกแคมเปญ?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก',
            customClass: { popup: 'rounded-[2rem]' }
        }).then((res) => {
            if (res.isConfirmed) {
                setPromotions((prev) => [{ id: Date.now(), ...form } as PromotionConfig, ...prev]);
                void Swal.fire('สำเร็จ', 'บันทึกแคมเปญใหม่เรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const getStatus = (start: string, end: string) => {
        const s = new Date(start);
        const e = new Date(end);
        const n = new Date();
        if (n < s) return { label: 'เร็วๆ นี้', color: 'bg-blue-50 text-blue-600 border-blue-100' };
        if (n > e) return { label: 'หมดอายุ', color: 'bg-slate-50 text-slate-400 border-slate-100' };
        return { label: 'ใช้งานอยู่', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' };
    };

    return (
        <div className="bg-slate-50 min-h-screen font-sans">
            {view === 'list' && (
                <PromotionListView
                    promotions={promotions}
                    search={search}
                    onSearchChange={setSearch}
                    onNew={() => {
                        setForm(INITIAL_PROMOTION_FORM as any);
                        setSelectedPromo(null);
                        setView('entry');
                    }}
                    onHistory={() => setView('history')}
                    onSelect={(p) => {
                        setSelectedPromo(p);
                        setForm({
                            ...INITIAL_PROMOTION_FORM as any,
                            ...p
                        });
                        setView('entry');
                    }}
                    getStatus={getStatus}
                />
            )}

            {view === 'history' && (
                <PromotionHistoryView
                    saleRecords={saleRecords}
                    promotions={promotions}
                    onBack={() => setView('list')}
                />
            )}

            {view === 'entry' && (
                <PromotionEntryView
                    form={form}
                    onFormChange={setForm}
                    entryTab={entryTab}
                    onTabChange={setEntryTab}
                    selectedPromo={selectedPromo}
                    onBack={() => setView('list')}
                    onInquiry={() => setShowInquiryModal(true)}
                    onSubmit={submitPromotion}
                />
            )}

            <PromotionInquiryModal
                show={showInquiryModal}
                onClose={() => setShowInquiryModal(false)}
                inquiryType={inquiryType}
                setInquiryType={setInquiryType}
                inquirySearch={inquirySearch}
                setInquirySearch={setInquirySearch}
                promotions={promotions}
                uiProducts={INQUIRY_PRODUCTS_UI_ONLY}
                getStatus={getStatus}
                onSelectPromotion={(p) => {
                    setSelectedPromo(p);
                    setForm({ ...INITIAL_PROMOTION_FORM as any, ...p });
                    setView('entry');
                    setShowInquiryModal(false);
                }}
                onSelectProduct={(p) => {
                    if (entryTab === 'products') setForm({ ...form, products: [...form.products, p.code] });
                    setShowInquiryModal(false);
                }}
            />

            <ScrollToTop />
        </div>
    );
};

export default SalesPromotionPage;
