/**
 * หน้า "โปรโมชันการขาย" (Sales Promotion Page)
 * ทำหน้าที่จัดการแคมเปญโปรโมชัน ติดตามสิทธิประโยชน์ และวิเคราะห์ผลลัพธ์การใช้งานโปรโมชันในระบบ Sunshine
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import { ScrollToTop } from '@/components';

import { useSalesPromotionPage } from '@/regionAPI/pr/pr_promotion/hooks/useSalesPromotionPage';
import type { PrPromotionUpsertPayload } from '@/regionAPI/pr/pr_promotion/types';

// Import types & Views
import type { PromotionConfig } from '@/regionAPI/pr/pr_sales/types';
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
    const {
        promotionRecords,
        refetchPromotions,
        createPromotion,
        updatePromotion,
    } = useSalesPromotionPage();

    const promotions = useMemo<PromotionConfig[]>(
        () => promotionRecords.map((record) => ({
            id: record.id,
            name: record.name,
            type: record.type,
            discountPercent: record.discount_percent,
            minPurchase: record.min_purchase,
            startDate: record.start_date,
            endDate: record.end_date,
            products: record.products ?? [],
            branch: record.branch,
            branches: record.branches,
            branchCondition: record.branch_condition ?? 'all',
            isAllBranches: record.is_all_branches,
            customerGroup: record.customer_group,
            customerGroups: record.customer_groups,
            groupCondition: record.group_condition ?? 'all',
            isAllCustomerGroups: record.is_all_customer_groups,
            vehicleBrands: record.vehicle_brands,
            motorcycleTypes: record.motorcycle_types,
            paymentTypes: record.payment_types,
            salesCommissionPercent: record.sales_commission_percent,
        })),
        [promotionRecords],
    );

    const [saleRecords] = useState(SALE_RECORDS_UI_ONLY);
    const [selectedPromo, setSelectedPromo] = useState<PromotionConfig | null>(null);
    const [form, setForm] = useState(INITIAL_PROMOTION_FORM as any);

    const toPrPromotionPayload = (promotion: PromotionConfig): PrPromotionUpsertPayload => ({
        name: promotion.name,
        type: promotion.type,
        discount_percent: promotion.discountPercent,
        min_purchase: promotion.minPurchase,
        start_date: promotion.startDate,
        end_date: promotion.endDate,
        products: promotion.products,
        branch: promotion.branch,
        branches: promotion.branches,
        branch_condition: promotion.branchCondition,
        is_all_branches: promotion.isAllBranches,
        customer_group: promotion.customerGroup,
        customer_groups: promotion.customerGroups,
        group_condition: promotion.groupCondition,
        is_all_customer_groups: promotion.isAllCustomerGroups,
        vehicle_brands: promotion.vehicleBrands,
        motorcycle_types: promotion.motorcycleTypes,
        payment_types: promotion.paymentTypes,
        sales_commission_percent: promotion.salesCommissionPercent,
    });

    const submitPromotion = async () => {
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
        }).then(async (res) => {
            if (!res.isConfirmed) return;

            try {
                if (selectedPromo?.id) {
                    await updatePromotion(Number(selectedPromo.id), toPrPromotionPayload(form));
                    void Swal.fire('สำเร็จ', 'อัปเดตแคมเปญเรียบร้อยแล้ว', 'success');
                } else {
                    await createPromotion(toPrPromotionPayload(form));
                    void Swal.fire('สำเร็จ', 'บันทึกแคมเปญใหม่เรียบร้อยแล้ว', 'success');
                }
                await refetchPromotions();
                setSelectedPromo(null);
                setForm(INITIAL_PROMOTION_FORM as any);
                setView('list');
            } catch (err) {
                console.error('Failed to save promotion', err);
                void Swal.fire('ผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง', 'error');
            }
        });
    };

    const getStatus = (start: string, end: string) => {
        const s = new Date(start);
        const e = new Date(end);
        const n = new Date();
        if (n < s) return { label: 'เร็วๆ นี้', color: 'bg-blue-50 text-blue-600 border-blue-100' };
        if (n > e) return { label: 'หมดอายุ', color: 'bg-slate-50 text-slate-400 border-slate-100' };
        return { label: 'ใช้งานอยู่', color: 'bg-primary-50 text-primary-600 border-primary-100' };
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
                    onNew={() => {
                        setForm(INITIAL_PROMOTION_FORM as any);
                        setSelectedPromo(null);
                        setEntryTab('info');
                    }}
                    onInquiry={() => setShowInquiryModal(true)}
                    onSubmit={submitPromotion}
                />            )}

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
