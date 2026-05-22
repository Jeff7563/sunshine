/**
 * หน้า "ติดตามใบสั่งซื้อและสถานะจัดส่ง" (Order Tracking Page) - V4 Standard
 * ทำหน้าที่เป็นศูนย์กลางการติดตามสถานะใบสั่งซื้อ (PO) และการจัดส่งสินค้าพรีเมียม/อะไหล่
 */
import React, { useState } from 'react';
import { TbTruckDelivery } from 'react-icons/tb';
import Swal from 'sweetalert2';

// Standard Components
import { PageHeader, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

// Sub-components
import TrackingSearch from './TrackingSearch';
import TrackingResult from './TrackingResult';
import TrackingInTransit from './TrackingInTransit';
import { OrderInquiryModal, TrackingInquiryModal } from './TrackingModals';

// Constants & uis
import { ORDERS_UI_ONLY, IN_TRANSIT_UI_ONLY } from './constants';

interface OrderTrackingPageProps {
    onBack: () => void;
}

const OrderTrackingPage = ({ onBack }: OrderTrackingPageProps) => {
    // Main States
    const [searchForm, setSearchForm] = useState({
        orderId: '', email: '', phone: '', customerName: '', trackingNumber: ''
    });
    const [isSearching, setIsSearching] = useState(false);
    const [orderResult, setOrderResult] = useState<any>(null);
    const [inTransitSearch, setInTransitSearch] = useState('');

    // Modal States
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [orderModalSearch, setOrderModalSearch] = useState('');
    const [showTrackingModal, setShowTrackingModal] = useState(false);
    const [trackingModalSearch, setTrackingModalSearch] = useState('');

    // --- Handlers ---
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSearching(true);

        // ui API call
        setTimeout(() => {
            const found = ORDERS_UI_ONLY.find(o =>
                o.orderId === searchForm.orderId ||
                (searchForm.trackingNumber && o.trackingNumber === searchForm.trackingNumber)
            );

            if (found) {
                setOrderResult(found);
            } else {
                setOrderResult(null);
                void Swal.fire({
                    title: 'ไม่พบข้อมูล',
                    text: 'ไม่พบหมายเลขใบสั่งซื้อหรือรหัสติดตามพัสดุที่ระบุ กรุณาตรวจสอบอีกครั้ง',
                    icon: 'warning',
                    confirmButtonColor: '#f97316',
                    customClass: {
                        popup: 'rounded-3xl',
                        confirmButton: 'rounded-xl px-8 py-2.5 font-bold'
                    }
                });
            }
            setIsSearching(false);
        }, 1000);
    };

    const handleInTransitExport = () => {
        void Swal.fire({
            title: 'ส่งออกข้อมูล?',
            text: 'คุณต้องการส่งออกรายการสินค้าระหว่างทางเป็นไฟล์ Excel ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ส่งออกข้อมูล',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-3xl',
                confirmButton: 'rounded-xl px-8 py-2.5 font-bold',
                cancelButton: 'rounded-xl px-8 py-2.5 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'ส่งออกข้อมูลเรียบร้อยแล้ว', 'success');
            }
        });
    };

    return (
        <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* V4 Standard Header Section */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                <PageHeader
                    icon={TbTruckDelivery}
                    title="ติดตามใบสั่งซื้อ"
                    onBack={onBack}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ติดตามสถานะ', active: true }
                    ]}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-2">
                {/* Search Sidebar */}
                <div className="lg:col-span-1">
                    <TrackingSearch
                        searchForm={searchForm}
                        setSearchForm={setSearchForm}
                        onSearch={handleSearch}
                        isSearching={isSearching}
                        onInquiryOrder={() => setShowOrderModal(true)}
                        onInquiryTracking={() => setShowTrackingModal(true)}
                    />
                </div>

                {/* Result Main Area */}
                <div className="lg:col-span-2">
                    <TrackingResult
                        order={orderResult}
                        isSearching={isSearching}
                    />
                </div>
            </div>

            {/* In-Transit Section (Full Width) */}
            <div className="mt-8">
                <div className="flex items-center gap-3 px-6 mb-6">
                    <div className="w-1.5 h-5 bg-orange-600 rounded-full" />
                    <SectionTitle className="text-xl font-semibold text-gray-800 uppercase tracking-tight">รายการสินค้าระหว่างทาง</SectionTitle>
                </div>
                <TrackingInTransit
                    rows={IN_TRANSIT_UI_ONLY}
                    search={inTransitSearch}
                    setSearch={setInTransitSearch}
                    onExport={handleInTransitExport}
                />
            </div>

            {/* Modals Container */}
            <OrderInquiryModal
                show={showOrderModal}
                onClose={() => setShowOrderModal(false)}
                search={orderModalSearch}
                setSearch={setOrderModalSearch}
                orders={ORDERS_UI_ONLY}
                onSelect={(order) => {
                    setSearchForm({
                        ...searchForm,
                        orderId: order.orderId,
                        email: order.email,
                        phone: order.phone,
                        customerName: order.customerName,
                        trackingNumber: order.trackingNumber
                    });
                    setShowOrderModal(false);
                }}
            />

            <TrackingInquiryModal
                show={showTrackingModal}
                onClose={() => setShowTrackingModal(false)}
                search={trackingModalSearch}
                setSearch={setTrackingModalSearch}
                orders={ORDERS_UI_ONLY}
                onSelect={(order) => {
                    setSearchForm({
                        ...searchForm,
                        trackingNumber: order.trackingNumber,
                        orderId: order.orderId
                    });
                    setShowTrackingModal(false);
                }}
            />
        </div>
    );
};

export default OrderTrackingPage;
