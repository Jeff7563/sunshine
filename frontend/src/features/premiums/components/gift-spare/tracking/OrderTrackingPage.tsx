/**
 * หน้า "ติดตามใบสั่งซื้อและสถานะจัดส่ง" (Order Tracking Page)
 * ทำหน้าที่เป็นศูนย์กลางการติดตามสถานะใบสั่งซื้อ (PO) และการจัดส่งสินค้าพรีเมียม/อะไหล่ในระบบ
 * คุณสมบัติหลัก:
 * 1. ระบบค้นหาสถานะใบสั่งซื้อ (Search & Track) ผ่านเลขที่ออเดอร์, Tracking Number หรือข้อมูลลูกค้า
 * 2. แสดงสถานะการจัดส่งแบบลำดับเวลา (Timeline View) พร้อมรายละเอียดรายการสินค้าในคำสั่งซื้อ
 * 3. ตรวจสอบรายการสินค้าระหว่างทาง (In-Transit Items) และสถานะการรับเข้าคลังสินค้า
 * 4. ระบบสอบถามข้อมูลขั้นสูง (Inquiry Modal) เพื่อค้นหาประวัติการจัดส่งย้อนหลัง
 * 5. ฟังก์ชันแสดงสถานะแบบ Real-time และการเชื่อมโยงกับระบบคลังสินค้าปลายทาง
 */
import React, { useState } from 'react';
import { TbArrowLeft } from 'react-icons/tb';
import Swal from 'sweetalert2';

// Sub-components
import TrackingSearch from './TrackingSearch';
import TrackingResult from './TrackingResult';
import TrackingInTransit from './TrackingInTransit';
import { OrderInquiryModal, TrackingInquiryModal } from './TrackingModals';

// Constants & Mocks
import { MOCK_ORDERS, MOCK_IN_TRANSIT } from './constants';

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
        
        // Mock API call
        setTimeout(() => {
            const found = MOCK_ORDERS.find(o => 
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
                    confirmButtonColor: '#ea580c'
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
            confirmButtonText: 'ส่งออกข้อมูล'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'ส่งออกข้อมูลเรียบร้อยแล้ว', 'success');
            }
        });
    };

    return (
        <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header Section */}
            <div className="flex items-center justify-between bg-white p-6 border border-gray-200 rounded-[2.5rem] shadow-sm">
                <div className="flex items-center gap-5">
                    <button 
                        onClick={onBack} 
                        className="p-3 hover:bg-orange-50 rounded-2xl text-gray-400 hover:text-orange-600 transition-all border border-transparent hover:border-orange-100"
                    >
                        <TbArrowLeft size={24} />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">ติดตามใบสั่งซื้อ</h2>
                        <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-wider">Purchase Order Tracking System</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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
            <div className="mt-4">
                <div className="flex items-center gap-3 px-4 mb-6">
                    <div className="w-1.5 h-6 bg-orange-600 rounded-full" />
                    <h2 className="text-2xl font-bold text-gray-800 uppercase tracking-tight">รายการสินค้าระหว่างทาง</h2>
                </div>
                <TrackingInTransit 
                    rows={MOCK_IN_TRANSIT}
                    search={inTransitSearch}
                    setSearch={setInTransitSearch}
                    onExport={handleInTransitExport}
                />
            </div>

            {/* Modals */}
            <OrderInquiryModal 
                show={showOrderModal}
                onClose={() => setShowOrderModal(false)}
                search={orderModalSearch}
                setSearch={setOrderModalSearch}
                orders={MOCK_ORDERS}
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
                orders={MOCK_ORDERS}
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
