/**
 * หน้า "ติดตามใบสั่งซื้อและสถานะจัดส่ง" (Order Tracking Page)
 * Layout อิงหน้ารับสินค้า + LookupModal จาก components + ตาราง DashboardMainTable
 */
import React, { useState } from 'react';
import { TbTruckDelivery, TbFileText, TbSearch } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { LookupModal, StickyFormHeader } from '@/features/premiums/components';
import { StepFormLayout } from '@/components';

import TrackingSearch from './TrackingSearch';
import TrackingResult from './TrackingResult';
import TrackingInTransit from './TrackingInTransit';
import { ORDERS_UI_ONLY, IN_TRANSIT_UI_ONLY } from '@/regionAPI/pr/pageHooks/gift-spare_tracking/constants';

const EMPTY_SEARCH = {
    orderId: '',
    email: '',
    phone: '',
    customerName: '',
    trackingNumber: '',
};

interface OrderTrackingPageProps {
    onBack: () => void;
}

const ORDER_LOOKUP_COLUMNS = [
    { key: 'orderId', label: 'รหัสใบสั่งซื้อ' },
    { key: 'orderDate', label: 'วันที่สั่งซื้อ' },
    { key: 'customerName', label: 'ชื่อลูกค้า' },
    { key: 'statusLabel', label: 'สถานะ' },
];

const TRACKING_LOOKUP_COLUMNS = [
    { key: 'trackingNumber', label: 'รหัสติดตามพัสดุ' },
    { key: 'orderId', label: 'เลขที่ PO' },
    { key: 'customerName', label: 'ชื่อลูกค้า' },
];

const OrderTrackingPage = ({ onBack }: OrderTrackingPageProps) => {
    const [activeTab, setActiveTab] = useState<'track' | 'inTransit'>('track');
    const [searchForm, setSearchForm] = useState(EMPTY_SEARCH);
    const [orderResult, setOrderResult] = useState<any>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [inTransitSearch, setInTransitSearch] = useState('');

    const [showOrderModal, setShowOrderModal] = useState(false);
    const [showTrackingModal, setShowTrackingModal] = useState(false);

    const runSearch = (form = searchForm) => {
        if (!form.orderId.trim() && !form.trackingNumber.trim()) {
            void Swal.fire({
                title: 'กรอกข้อมูลไม่ครบ',
                text: 'กรุณาระบุหมายเลขคำสั่งซื้อหรือรหัสติดตามพัสดุ',
                icon: 'warning',
                confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            });
            return;
        }

        setOrderResult(null);
        setIsSearching(true);

        setTimeout(() => {
            const found = ORDERS_UI_ONLY.find(
                o =>
                    (form.orderId && o.orderId === form.orderId) ||
                    (form.trackingNumber && o.trackingNumber === form.trackingNumber)
            );

            if (found) {
                setOrderResult(found);
            } else {
                void Swal.fire({
                    title: 'ไม่พบข้อมูล',
                    text: 'ไม่พบหมายเลขใบสั่งซื้อหรือรหัสติดตามพัสดุที่ระบุ กรุณาตรวจสอบอีกครั้ง',
                    icon: 'warning',
                    confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
                });
            }
            setIsSearching(false);
        }, 800);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        runSearch();
    };

    const handleReset = () => {
        setSearchForm(EMPTY_SEARCH);
        setOrderResult(null);
        setIsSearching(false);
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
        }).then(result => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'ส่งออกข้อมูลเรียบร้อยแล้ว', 'success');
            }
        });
    };

    const applyOrder = (order: (typeof ORDERS_UI_ONLY)[0]) => {
        const next = {
            orderId: order.orderId,
            email: order.email,
            phone: order.phone,
            customerName: order.customerName,
            trackingNumber: order.trackingNumber,
        };
        setSearchForm(next);
        setShowOrderModal(false);
        setActiveTab('track');
        runSearch(next);
    };

    const stepItems = [
        { id: 'track', title: 'ติดตามใบสั่งซื้อ', subtitle: 'ค้นหาด้วยรหัส', isActive: activeTab === 'track', onClick: () => setActiveTab('track') },
        { id: 'inTransit', title: 'รายการระหว่างทาง', subtitle: 'ดูสินค้าที่กำลังจัดส่ง', isActive: activeTab === 'inTransit', onClick: () => setActiveTab('inTransit') }
    ];

    return (
        <div className="font-sans">
            <StepFormLayout
                header={
            <StickyFormHeader
                title="ติดตามใบสั่งซื้อ"
                icon={TbTruckDelivery}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ติดตามสถานะ', active: true },
                ]}
                onBack={onBack}
                onExit={onBack}
                onInquiry={() => setShowOrderModal(true)}
                onNew={handleReset}
                onSave={() => runSearch()}
                saveLabel="ตรวจสอบสถานะ"
                docNo={orderResult?.orderId || searchForm.orderId || '--'}
                docLabel="เลขที่อ้างอิง"
                recorderName="SP137"
                recordDate={new Date().toLocaleDateString('th-TH')}
                newButtonClassName="px-4 py-2 bg-primary-500 hover:bg-black text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                saveButtonClassName="px-5 py-2 bg-primary-500 hover:bg-black text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                topOffset="top-[64px]"
            />
        }
        steps={stepItems}
        tools={null}
    >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
            <div className="p-6">
                {activeTab === 'track' ? (
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        <div className="lg:col-span-4">
                            <TrackingSearch
                                searchForm={searchForm}
                                setSearchForm={setSearchForm}
                                onSearch={handleSearch}
                                isSearching={isSearching}
                                onInquiryOrder={() => setShowOrderModal(true)}
                                onInquiryTracking={() => setShowTrackingModal(true)}
                            />
                        </div>
                        <div className="lg:col-span-8">
                            <TrackingResult order={orderResult} isSearching={isSearching} />
                        </div>
                    </div>
                ) : (
                    <TrackingInTransit
                        rows={IN_TRANSIT_UI_ONLY}
                        search={inTransitSearch}
                        setSearch={setInTransitSearch}
                        onExport={handleInTransitExport}
                    />
                )}
            </div>
        </div>
    </StepFormLayout>

            <LookupModal
                open={showOrderModal}
                title="ค้นหาใบสั่งซื้อ (Purchase Orders)"
                columns={ORDER_LOOKUP_COLUMNS}
                data={ORDERS_UI_ONLY}
                onSelect={applyOrder}
                onClose={() => setShowOrderModal(false)}
                selectOnRowClick
            />

            <LookupModal
                open={showTrackingModal}
                title="ค้นหารหัสติดตามพัสดุ (Tracking Number)"
                columns={TRACKING_LOOKUP_COLUMNS}
                data={ORDERS_UI_ONLY}
                onSelect={order => {
                    const next = {
                        ...searchForm,
                        trackingNumber: order.trackingNumber,
                        orderId: order.orderId,
                    };
                    setSearchForm(next);
                    setShowTrackingModal(false);
                    setActiveTab('track');
                    runSearch(next);
                }}
                onClose={() => setShowTrackingModal(false)}
                selectOnRowClick
            />
        </div>
    );
};

export default OrderTrackingPage;
